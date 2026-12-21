// Fog Campus: local VPK staging and native Steam co-op menu for Windows.
// Compile with .NET Framework csc and the per-release BuildInfo definition.
// This program never changes firewall rules, Steam settings or autoexec.cfg.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using Microsoft.Win32;

internal static class FogCoop {
    internal const string Map = "bnu01_storm";
    internal const string Mission = "bnustormfight";
    internal const string Campaign = "雾锁京师 · 雾夜突围";
    static readonly string Home = Path.GetDirectoryName(typeof(FogCoop).Assembly.Location);
    static readonly string Pack = Path.Combine(Home, "bnu_battle.vpk");
    internal static void Need(bool ok,string message) {
        if(!ok) throw new InvalidOperationException(message);
    }
    static void Say(string value) { Console.WriteLine(value); }
    internal static string Digest(string path) {
        using(var sha=SHA256.Create())
        using(var src=File.OpenRead(path)) {
            return BitConverter.ToString(sha.ComputeHash(src)).Replace("-","").ToLowerInvariant();
        }
    }
    static bool Plain(string path) {
        return (File.GetAttributes(path)&FileAttributes.ReparsePoint)==0;
    }
    static bool GameDir(string dir) {
        return !String.IsNullOrWhiteSpace(dir) &&
            File.Exists(Path.Combine(dir,"left4dead2.exe")) &&
            File.Exists(Path.Combine(dir,"left4dead2","gameinfo.txt")) &&
            Directory.Exists(Path.Combine(dir,"left4dead2","addons"));
    }
    internal static IEnumerable<string> Libraries(string root) {
        if(String.IsNullOrWhiteSpace(root)) yield break;
        yield return root;
        var vdf=Path.Combine(root,"steamapps","libraryfolders.vdf");
        if(!File.Exists(vdf)) yield break;
        foreach(var line in File.ReadLines(vdf)) {
            Match m=Regex.Match(line,"^\\s*\"(?:path|[0-9]+)\"\\s*\"([A-Za-z]:[\\\\/][^\"]*)\"\\s*$");
            if(m.Success) yield return m.Groups[1].Value.Replace(@"\\",@"\");
        }
    }
    static string SteamLocation(string key,string value) {
        try{return Registry.GetValue(key,value,null) as string;}
        catch(System.Security.SecurityException){return null;}
        catch(UnauthorizedAccessException){return null;}
        catch(IOException){return null;}
    }
    static string Locate(bool readOnly) {
        string root=Environment.GetEnvironmentVariable("L4D2_ROOT");
        if(GameDir(root))return Path.GetFullPath(root);
        var candidates=new[] {
            SteamLocation(@"HKEY_CURRENT_USER\Software\Valve\Steam","SteamPath"),
            SteamLocation(@"HKEY_LOCAL_MACHINE\SOFTWARE\WOW6432Node\Valve\Steam","InstallPath"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),"Steam"),
            @"D:\steam"
        };
        foreach(var dir in candidates.Where(p=>!String.IsNullOrWhiteSpace(p)).Distinct(StringComparer.OrdinalIgnoreCase)) {
            foreach(var lib in Libraries(dir)) {
                var local=Path.Combine(lib,"steamapps","common","Left 4 Dead 2");
                if(GameDir(local))return Path.GetFullPath(local);
            }
        }
        if(!readOnly) {
            Say("未自动找到游戏。可在 Steam 的游戏属性中选「已安装文件 → 浏览」，粘贴包含 left4dead2.exe 的本地文件夹。");
            string input=(Console.ReadLine()??"").Trim().Trim('"');
            if(Regex.IsMatch(input,@"^[a-zA-Z]:[\\/]")&&GameDir(input))return Path.GetFullPath(input);
        }
        throw new InvalidOperationException("找不到游戏，请确认已安装求生之路 2，或将 L4D2_ROOT 指向游戏文件夹。");
    }
    // Only examine the directory of installed VPKs for map/mission name clashes.
    internal static bool Related(string path) {
        using(var src=File.OpenRead(path))
        using(var read=new BinaryReader(src)) {
            if(src.Length<12||read.ReadUInt32()!=0x55AA1234)return false;
            uint v=read.ReadUInt32(),length=read.ReadUInt32();
            if(v!=1&&v!=2)return false;
            if(v==2)src.Position=28;
            if(length>8388608||src.Length<src.Position+length)return false;
            string dir=Encoding.ASCII.GetString(read.ReadBytes((int)length)).ToLowerInvariant();
            return dir.Contains("\0maps\0"+Map+"\0")||dir.Contains("\0"+Map+"\0")||
                   dir.Contains("\0"+Mission+"\0")||dir.Contains("\0bnu01_dusk\0")||
                   dir.Contains("\0materials/bnustorm\0");
        }
    }
    internal static bool CheckInstalled(string game,string expected) {
        foreach(var ext in new[]{".bsp",".nav"})
            Need(!File.Exists(Path.Combine(game,"maps",Map+ext)),"maps 内已有同名地图文件，请先停用旧版。没有修改原文件。");
        bool installed=false;
        var addons=Path.Combine(game,"addons");
        foreach(string dir in new[]{addons,Path.Combine(addons,"workshop")}) {
            if(!Directory.Exists(dir))continue;
            foreach(var file in Directory.EnumerateFiles(dir,"*.vpk")) {
                if(!Related(file))continue;
                var name=Path.GetFileName(file);
                Need(!installed && Digest(file)==expected,"检测到其他校园地图 "+name+"。请先停用旧包或重复包。");
                var list=Path.Combine(game,"addonlist.txt");
                if(File.Exists(list)) {
                    string term="\"(?:workshop[\\\\/]+)?"+Regex.Escape(name)+"\"\\s*\"0\"";
                    Need(!Regex.IsMatch(File.ReadAllText(list),term,RegexOptions.IgnoreCase),
                         "同版地图已安装但被关闭。请在游戏「附加内容」里启用该地图，再退出游戏重试。");
                }
                installed=true;
            }
        }
        return installed;
    }
    internal static bool IsPrivate(IPAddress ip) {
        if(ip.AddressFamily!=AddressFamily.InterNetwork)return false;
        byte[] b=ip.GetAddressBytes();
        return b[0]==10||(b[0]==172&&b[1]>=16&&b[1]<=31)||(b[0]==192&&b[1]==168);
    }
    internal static IPEndPoint Address(string input) {
        var m=Regex.Match(input.Trim(),@"^((?:[0-9]{1,3}\.){3}[0-9]{1,3})(?::([0-9]{1,5}))?$");
        IPAddress ip;
        if(!m.Success || !IPAddress.TryParse(m.Groups[1].Value,out ip) ||
           ip.ToString()!=m.Groups[1].Value || !IsPrivate(ip))
            throw new InvalidOperationException("只接受房主的私有 IPv4 地址，可附端口。异地请使用 Steam 好友大厅。");
        int port=m.Groups[2].Success?Int32.Parse(m.Groups[2].Value,CultureInfo.InvariantCulture):27015;
        Need(port>=1024&&port<=65535,"端口无效，请复制房主启动窗口显示的完整地址。");
        return new IPEndPoint(ip,port);
    }
    static List<IPAddress> Adapters() {
        return NetworkInterface.GetAllNetworkInterfaces().Where(n=>n.OperationalStatus==OperationalStatus.Up &&
          n.NetworkInterfaceType!=NetworkInterfaceType.Loopback && n.NetworkInterfaceType!=NetworkInterfaceType.Tunnel)
          .SelectMany(n=>n.GetIPProperties().UnicastAddresses)
          .Select(ip=>ip.Address).Where(IsPrivate).Distinct().ToList();
    }
    static IPEndPoint ChooseHost() {
        var ips=Adapters();
        Need(ips.Count>0,"没有可用的局域网 IPv4，请改用 Steam 好友大厅。");
        int chosen=1;
        if(ips.Count>1) {
            for(int i=0;i<ips.Count;i++)Say((i+1)+"　"+ips[i]);
            Console.Write("选择连接到同一路由器的网卡编号　");
            Need(Int32.TryParse(Console.ReadLine(),out chosen)&&chosen>=1&&chosen<=ips.Count,"网卡编号无效。");
        }
        IPAddress local=ips[chosen-1];
        var used=IPGlobalProperties.GetIPGlobalProperties().GetActiveUdpListeners();
        for(int port=27015;port<27030;port++)
            if(!used.Any(p=>p.Port==port))return new IPEndPoint(local,port);
        throw new InvalidOperationException("常用的局域网端口正在使用，建议用 Steam 好友大厅。");
    }
    internal static string Options(string mode,IPEndPoint endpoint) {
        string common="-steam -novid -condebug -novconfig";
        if(mode=="friends")return common;
        Need(endpoint!=null&&IsPrivate(endpoint.Address),"没有选择可信局域网。");
        if(mode=="host")return common+" -nomaster -ip "+endpoint.Address+" -port "+endpoint.Port+" +sv_lan 1";
        Need(mode=="join","没有选择联机方式。");
        return common+" -nomaster";
    }
    internal static string ActionFor(string mode,IPEndPoint endpoint) {
        if(mode=="friends")return "";
        Need(endpoint!=null&&IsPrivate(endpoint.Address),"仅限可信内网。");
        if(mode=="host")return "+sv_lan 1 +sv_allow_lobby_connect_only 0 +z_difficulty Normal +map "+Map+" coop";
        Need(mode=="join","没有选择联机方式。");
        return "+connect "+endpoint;
    }

    static int[] Clients() {
        var result=new List<int>();
        foreach(Process p in Process.GetProcessesByName("left4dead2"))
            using(p) { result.Add(p.Id); }
        return result.ToArray();
    }
    static bool Owned(Process game) {
        int[] known=Clients();
        return known.Length==1 && !game.HasExited && known[0]==game.Id;
    }
    internal static string Advice(string text) {
        if(Regex.IsMatch(text,"map differs from the server|missing map|map load failed|CRC error|consistency for file|map version differs|does not match the server",RegexOptions.IgnoreCase))
            return "发现地图加载或版本错误。四个人先退出游戏，核对版本编号，停用其他校园包后重试。";
        // The normal help for sv_lan mentions 'non-class C addresses'. Only
        // explicit rejections qualify, never the console's variable description.
        if(Regex.IsMatch(text,@"LAN servers are restricted to local clients|only join this server from a lobby|lobby reservation (?:failed|rejected|denied|expired)|failed to reserve (?:a )?server",RegexOptions.IgnoreCase))
            return "房间有网络或大厅限制。请确认所有人选同一方式。校园公共网络建议全部选 1，再接受好友邀请。";
        if(Regex.IsMatch(text,"Connection failed after [0-9]+ retries|Connection timed out|Server connection timed out",RegexOptions.IgnoreCase))
            return "连接超时。请换另一位队友当房主。局域网直连还要检查地址、端口和路由器的客户端隔离。";
        if(Regex.IsMatch(text,"no steam logon|steam validation rejected",RegexOptions.IgnoreCase))
            return "Steam 认证失败。各自确认 Steam 在线并拥有游戏，再重新进入同一个好友大厅。";
        return "";
    }
    static string ReadAppend(string log, ref long cursor) {
        // No connection details, identifiers or console logs are exported.
        try {
            using(var f=new FileStream(log,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete)) {
                if(cursor>f.Length)cursor=0;
                f.Position=cursor;
                var b=new byte[65536];
                int n=f.Read(b,0,b.Length); cursor+=n;
                return Encoding.UTF8.GetString(b,0,n);
            }
        }catch(IOException){return "";}
    }
    static void WaitAndReport(Process p,string mode,IPEndPoint endpoint,string root,long pos) {
        var started=Stopwatch.StartNew();
        bool sent=false,ready=false,loaded=false,help=false;
        var reported=new HashSet<string>();
        string log=Path.Combine(root,"left4dead2","console.log"), pending="";
        int people=-1;
        while(!p.WaitForExit(850)) {
            string more=ReadAppend(log,ref pos);
            string text=pending+more;
            int end=text.LastIndexOf('\n')+1;
            pending=text.Substring(end);
            if(pending.Length>1024)pending=pending.Substring(pending.Length-1024);
            text=text.Substring(0,end);
            if(!ready && (text.Contains("Mission "+Mission+" ver ")||text.Contains("Unknown command \"chet_debug_idle\"")))ready=true;
            if(!loaded && text.Contains("BNU_COMBAT ready")){
                loaded=true;Say("房主已进入地图。其他人应接替电脑队友。");
                if(mode=="host")Say("请让同一局域网里的队友选择 3，输入　"+endpoint);
            }
            string advice=Advice(text);
            if(advice.Length>0 && reported.Add(advice))Say(advice);
            foreach(Match m in Regex.Matches(text,@"(?m)^BNU_COMBAT (?:ready|roster=\d+|tick=\d+) humans=(\d+) bots=(\d+)")) {
                int count=Int32.Parse(m.Groups[1].Value);
                if(count==people)continue;
                people=count;
                Say("房主当前存活队伍　真人 "+people+"　电脑 "+m.Groups[2].Value);
                if(people==4)Say("本局已确认四名真人同时在场。");
            }
            if(mode=="friends")continue;
            if(!sent && started.Elapsed.TotalSeconds>7 && (ready||started.Elapsed.TotalSeconds>32)){
                sent=true;
                if(Owned(p)){
                    var info=new ProcessStartInfo(Path.Combine(root,"left4dead2.exe"),"-hijack "+ActionFor(mode,endpoint));
                    info.WorkingDirectory=root;info.UseShellExecute=false;info.CreateNoWindow=true;
                    using(var helper=Process.Start(info)){helper.WaitForExit(12000);}
                } else Say("游戏进程有变化，没有发送进图指令。");
            }
            if(!help && started.Elapsed.TotalSeconds>90 && !loaded) {
                help=true;
                if(mode=="join")Say("若未进图，检查房主地址、端口和局域网隔离，或一起改用 Steam 好友大厅。");
                else Say("若仍停在菜单，请查看游戏提示。也可以全员退出后选择 Steam 好友大厅。");
            }
        }
    }
    internal static string Mount(string root,string source,string expected,string game,string name) {
        string cache=Path.Combine(root,"FogCampus_Staging");
        Directory.CreateDirectory(cache);
        Need(Plain(cache)&&Plain(Path.Combine(game,"addons")),"游戏目录含重定向，请改用手动安装方式。");
        string spare=Path.Combine(cache,expected+".cache");
        if(!File.Exists(spare)){
            string part=Path.Combine(cache,name+".part");
            File.Copy(source,part,false);
            Need(Digest(part)==expected,"临时地图校验失败。");
            File.Move(part,spare);
        }
        Need(Plain(spare)&&Digest(spare)==expected,"地图缓存校验失败。请使用原版地图文件。");
        string path=Path.Combine(game,"addons",name+".vpk");
        File.Move(spare,path);
        return path;
    }
    internal static void Unmount(string root,string trial,string expected) {
        if(trial==null||!File.Exists(trial))return;
        string target=Path.Combine(root,"FogCampus_Staging",expected+".cache");
        if(Clients().Length==0 && Plain(trial) && Digest(trial)==expected && !File.Exists(target)){
            File.Move(trial,target);
            Say("本次地图已从附加内容目录收回。");
        }else Say("地图正在使用或已变化，原样保留。下次会再次检查。");
    }
    static void HelpFriends() {
        Say("所有人先进入游戏主菜单，等四个人的地图编号一致再组队。");
        Say("房主　战役 → 与好友一起玩游戏 → 创建新战役大厅。");
        Say("在附加战役中选「"+Campaign+"」，设置「仅限于好友的游戏」和「本地服务器」。");
        Say("邀请三人，等大厅显示四个人名后再开始。");
        Say("队友　留在主菜单，接受同一位房主的 Steam 邀请。不要各自开图。");
        Say("只有房主的本地服务器可能在此显示队伍状态，队友请以游戏界面为准。");
    }
    static int Run(string[] args) {
        Need(args.Length==0||(args.Length==1&&args[0]=="--check"),"请直接双击四人联机启动器。");
        bool check=args.Length==1;
        string hash=BuildInfo.Hash;
        Say("雾锁京师　·　四人战役　　版本 3　　地图编号 "+hash.Substring(0,12));
        Need(File.Exists(Pack)&&Plain(Pack)&&Digest(Pack)==hash&&Related(Pack),
             "地图包不在同一文件夹或版本不匹配。请把整份压缩包解压到同一个文件夹。");
        string root=Locate(check);
        string game=Path.Combine(root,"left4dead2");
        if(!check)Need(Clients().Length==0,"请先正常退出正在运行的游戏。");
        bool same=CheckInstalled(game,hash);
        Say("本机游戏与地图校验通过。"+(same?"已有同版地图，会直接使用。":""));
        if(check)return 0;
        Need(Process.GetProcessesByName("steam").Length>0,"请先启动 Steam 并登录后重试。");
        Say("");
        Say("  1　Steam 好友大厅　　四个人都选 1，推荐");
        Say("  2　局域网房主　　　　仅限可信的同一内网");
        Say("  3　局域网队友　　　　输入房主窗口给出的地址");
        Say("  0　退出");
        Console.Write("选择序号，直接回车选择 1　");
        string selection=Console.ReadLine();
        if(selection==null||selection.Trim()=="0")return 0;
        selection=selection.Trim();
        string mode=selection==""||selection=="1"?"friends":selection=="2"?"host":selection=="3"?"join":"";
        Need(mode.Length>0,"请使用 1、2 或 3。");
        IPEndPoint endpoint=null;
        if(mode=="friends")HelpFriends();
        else if(mode=="host") {
            Say("局域网直连允许同网段玩家加入，不是好友专属。校园公共网络请用 1。");
            endpoint=ChooseHost();
            Say("正在尝试创建局域网房间。进图后再让队友连接。");
        } else {
            Console.Write("输入房主的私有 IPv4 和端口　");
            endpoint=Address(Console.ReadLine()??"");
            Need(!Adapters().Contains(endpoint.Address),"这是自己的地址。请改为房主窗口给出的地址。");
        }
        string staged=null;
        Process client=null;
        try {
            Need(Clients().Length==0,"已经有游戏在运行。");
            if(!same)staged=Mount(root,Pack,hash,game,"bnufight_"+Guid.NewGuid().ToString("N").Substring(0,16));
            Say("请保留此窗口，游戏退出时会收回本次临时挂载的地图。");
            Need(Clients().Length==0,"发现新启动的游戏，已停止重复启动。");
            string log=Path.Combine(game,"console.log");
            long pos=File.Exists(log)?new FileInfo(log).Length:0;
            var start=new ProcessStartInfo(Path.Combine(root,"left4dead2.exe"),Options(mode,endpoint));
            start.WorkingDirectory=root;start.UseShellExecute=false;
            start.RedirectStandardOutput=true;start.RedirectStandardError=true;
            client=Process.Start(start);
            client.BeginOutputReadLine();client.BeginErrorReadLine();
            WaitAndReport(client,mode,endpoint,root,pos);
            if(client.ExitCode!=0)throw new InvalidOperationException("游戏意外退出，请检查 Steam 及游戏附加内容。");
            return 0;
        } finally {
            if(client!=null) {
                client.WaitForExit();
                client.Dispose();
                Thread.Sleep(1800);
            }
            Unmount(root,staged,hash);
        }
    }
    public static int Main(string[] args) {
        Console.OutputEncoding=new UTF8Encoding(false);
        try {
            using(var mutex=new Mutex(false,@"Local\FogCampusCoopLaunch")) {
                bool locked;
                try {locked=mutex.WaitOne(0);}catch(AbandonedMutexException){locked=true;}
                Need(locked,"联机助手已在运行，请勿重复打开。");
                try {return Run(args);}finally{mutex.ReleaseMutex();}
            }
        }catch(Exception e) {
            Say("联机启动已停止　"+e.Message);
            if(args.Length==0&&!Console.IsInputRedirected){Say("按回车关闭。");Console.ReadLine();}
            return 1;
        }
    }
}
