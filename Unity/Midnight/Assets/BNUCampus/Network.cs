using System;
using System.IO;
using System.Collections.Generic;
using UnityEngine;
using static Bnu.Campus;
#if !UNITY_WEBGL || UNITY_EDITOR
using System.Net;
using System.Net.Sockets;
#endif

namespace Bnu
{
#if !UNITY_WEBGL || UNITY_EDITOR
    // Trusted LAN only. Length-prefixed frames, bounded buffers; the host only accepts controls.
    sealed class Link : IDisposable {
        public readonly Socket socket;
        const int Max=65536;
        readonly byte[] data=new byte[Max+4];
        int fill,offset;
        byte[] sending;
        public Runner player;
        public float last;
        public Link(Socket s){socket=s;s.NoDelay=true;s.Blocking=false;last=Time.realtimeSinceStartup;}
        public void Dispose(){socket.Dispose();}
        public void Send(Action<BinaryWriter> write){
            Flush();if(sending!=null)return;
            using(var stream=new MemoryStream()){
                using(var writer=new BinaryWriter(stream)){
                    writer.Write(0);write(writer);
                    if(stream.Length>Max)throw new InvalidDataException();
                    stream.Position=0;writer.Write((int)stream.Length-4);
                    sending=stream.ToArray();offset=0;
                }
            }
            Flush();
        }
        void Flush(){
            if(sending==null||!socket.Poll(0,SelectMode.SelectWrite))return;
            int count=socket.Send(sending,offset,sending.Length-offset,SocketFlags.None,out var err);
            if(err==SocketError.WouldBlock)return;
            if(count<=0)throw new IOException();
            offset+=count;if(offset>=sending.Length)sending=null;
        }
        public void Read(Action<BinaryReader> fn){
            Flush();
            if(Time.realtimeSinceStartup-last>18)throw new IOException("连接超时");
            for(int i=0;i<4&&socket.Poll(0,SelectMode.SelectRead);i++){
                int n=socket.Receive(data,fill,data.Length-fill,SocketFlags.None);
                if(n<=0)throw new IOException("已断开");
                fill+=n;last=Time.realtimeSinceStartup;
                while(fill>=4){
                    int len=BitConverter.ToInt32(data,0);
                    if(len<1||len>Max)throw new InvalidDataException();
                    if(fill<len+4)break;
                    using(var r=new BinaryReader(new MemoryStream(data,4,len,false)))fn(r);
                    fill-=len+4;Buffer.BlockCopy(data,4+len,data,0,fill);
                }
            }
        }
    }
#endif

    public sealed partial class CampusGame {
        const int Port=27461,Version=2178;
        const byte MsgCreateRoom=1,MsgJoinRoom=2,MsgControls=3,MsgRoomJoined=16,MsgSnapshot=17,MsgRoomError=18;

#if !UNITY_WEBGL || UNITY_EDITOR
        TcpListener listener;
        TcpClient connecting;
        System.Threading.Tasks.Task connection;
        Link client;
        readonly List<Link> peers=new List<Link>();
        bool IsLanHost=>listener!=null;
        bool IsLanClient=>client!=null;
        bool LanJoining=>connecting!=null;
#else
        bool IsLanHost=>direct&&owner&&ready;
        bool IsLanClient=>direct&&!owner&&ready;
        bool LanJoining=>direct&&menu;
#endif

        enum OnlinePhase { None, Connecting, Handshaking, Joined }
        OnlineSocket online;
        OnlinePhase onlinePhase;
        int pendingOnlineTeams;
        string serverUrl="ws://127.0.0.1:8080/ws",roomCodeInput="",activeRoomCode="";
        float onlineSince,onlineLastRx;
        int netTab; // 0 = Online Room, 1 = LAN TCP

        float connectingSince,syncIn,controlIn;
        int teamCount=4,queued;
        bool OnlineConnected=>online!=null && onlinePhase==OnlinePhase.Joined;
        bool Shareable=>Connected&&!string.IsNullOrEmpty(activeRoomCode);
        bool IsRemoteClient=>IsLanClient || OnlineConnected;
        bool Connected=>IsLanHost || IsLanClient || online!=null;
        bool joining=>LanJoining || onlinePhase==OnlinePhase.Connecting || onlinePhase==OnlinePhase.Handshaking;
        string address="127.0.0.1",status="",hostAddress="";
        bool ipFocus;
        bool GUIFocusFree()=>!ipFocus;

        void Disconnect(){
#if !UNITY_WEBGL || UNITY_EDITOR
            connecting?.Close();connecting=null;connection=null;
            client?.Dispose();client=null;
            foreach(var l in peers)l.Dispose();peers.Clear();
            listener?.Stop();listener=null;
#else
            EndDirect();
#endif
            online?.Dispose();online=null;onlinePhase=OnlinePhase.None;
            if(!string.IsNullOrEmpty(activeRoomCode)){
                activeRoomCode="";
                OnlineSocket.SyncBrowserRoomUrl("");
            }
            queued=0;
        }
        void BackToMenu(string why){
            Disconnect();Restart();menu=true;page=0;selected=0;status=why;Release();
        }
        public void CreateOnlineRoom(int teams){
            Disconnect();
            pendingOnlineTeams=teams==3?3:4;
            StartOnlineConnect("正在连接联机服务器并建房…");
        }
        public void JoinOnlineRoom(string code){
            string clean=(code??"").Trim().ToUpperInvariant();
            if(!Uri.TryCreate(serverUrl.Trim(),UriKind.Absolute,out var endpoint)||(endpoint.Scheme!="ws"&&endpoint.Scheme!="wss")){status="请输入服务器地址";return;}
            if(clean.Length<4||clean.Length>12){status="请输入 4–12 位房间号";return;}
            Disconnect();
            roomCodeInput=clean;
            pendingOnlineTeams=0;
            StartOnlineConnect("正在加入房间 "+clean+"…");
        }
        void StartOnlineConnect(string msg){
            online=new OnlineSocket();
            onlinePhase=OnlinePhase.Connecting;
            onlineSince=onlineLastRx=Time.realtimeSinceStartup;
            status=msg;
            online.Connect((serverUrl??"").Trim());
        }
        public void CopyCurrentShareUrl(){
            if(string.IsNullOrEmpty(activeRoomCode))return;
            string url=OnlineSocket.BuildShareUrl(activeRoomCode,serverUrl);
            OnlineSocket.CopyText(url);
            if(me!=null)me.Tell("已复制邀请链接  /  "+activeRoomCode,5);
            status="已复制邀请链接："+url;
        }
        void SendOnlineFrame(Action<BinaryWriter> write){
            if(online==null)return;
            using(var ms=new MemoryStream())
            using(var w=new BinaryWriter(ms)){
                write(w);
                var buf=ms.ToArray();
                if(!online.Send(buf,buf.Length))throw new IOException("发送失败");
            }
        }
        void PumpOnline(){
            if(online==null)return;
            var st=online.State;
            if(st==SocketState.Error){
                BackToMenu(string.IsNullOrEmpty(online.LastError)?"公网联机失败":online.LastError);
                return;
            }
            if(onlinePhase==OnlinePhase.Connecting){
                if(Time.realtimeSinceStartup-onlineSince>10){BackToMenu("连接服务器超时");return;}
                if(st==SocketState.Closed){BackToMenu("无法连接到联机服务器");return;}
                if(st!=SocketState.Open)return;
                onlinePhase=OnlinePhase.Handshaking;
                onlineSince=onlineLastRx=Time.realtimeSinceStartup;
                if(pendingOnlineTeams>0){
                    status="正在创建房间…";
                    SendOnlineFrame(w=>{w.Write(MsgCreateRoom);w.Write(Version);w.Write((byte)pendingOnlineTeams);});
                }else{
                    status="正在进入房间 "+roomCodeInput+"…";
                    SendOnlineFrame(w=>{w.Write(MsgJoinRoom);w.Write(Version);w.Write(roomCodeInput);});
                }
                return;
            }
            if(st==SocketState.Closed){
                BackToMenu(string.IsNullOrEmpty(online.LastError)?"与服务器断开连接":online.LastError);
                return;
            }
            if(onlinePhase==OnlinePhase.Handshaking && Time.realtimeSinceStartup-onlineSince>10){
                BackToMenu("服务器响应超时");return;
            }
            if(onlinePhase==OnlinePhase.Joined && Time.realtimeSinceStartup-onlineLastRx>18){
                BackToMenu("房间连接超时");return;
            }
            while(online!=null && online.TryDequeue(out var frame)){
                onlineLastRx=Time.realtimeSinceStartup;
                using(var r=new BinaryReader(new MemoryStream(frame,false))){
                    byte kind=r.ReadByte();
                    if(kind==MsgRoomJoined){
                        activeRoomCode=r.ReadString();
                        teamCount=r.ReadByte();
                        onlinePhase=OnlinePhase.Joined;
                        Restart();menu=true;
                        OnlineSocket.SyncBrowserRoomUrl(activeRoomCode);
                        status="房间 "+activeRoomCode+" 已就绪，等待同步…";
                    }else if(kind==MsgSnapshot){
                        ReadSnapshot(r);
                    }else if(kind==MsgRoomError){
                        string err=r.ReadString();
                        BackToMenu(string.IsNullOrEmpty(err)?"加入房间失败":err);
                        return;
                    }else throw new InvalidDataException("未知消息类型");
                }
            }
        }

#if !UNITY_WEBGL || UNITY_EDITOR
        void Host(int teams,IPAddress listen=null){
            try{
                Disconnect();
                teamCount=teams;listener=new TcpListener(listen??IPAddress.Any,Port);
                listener.Start(18);Restart();
                hostAddress="127.0.0.1";
                foreach(var a in Dns.GetHostAddresses(Dns.GetHostName()))
                    if(a.AddressFamily==AddressFamily.InterNetwork&&!IPAddress.IsLoopback(a)){hostAddress=a.ToString();break;}
                Lock();
            }catch(Exception){BackToMenu("建房失败，请检查端口 27461");}
        }
        void Join(){
            if(!IPAddress.TryParse(address,out var ip)||ip.AddressFamily!=AddressFamily.InterNetwork){
                status="请输入房主的 IPv4 地址";return;
            }
            Disconnect();
            connecting=new TcpClient();connectingSince=Time.realtimeSinceStartup;
            connection=connecting.ConnectAsync(ip,Port);status="正在连接…";
        }
        void Leave(int i){
            var l=peers[i];RemovePlayer(l.player);l.Dispose();peers.RemoveAt(i);
        }
#endif
        void RemovePlayer(Runner p){
            p.Park(Map);
            foreach(int id in p.cards)Drop(p.pos,Item.Card,id);
            foreach(var other in players)other.cards.Remove(p.id);
            for(int k=loot.Count-1;k>=0;k--)if(loot[k].kind==Item.Card&&loot[k].value==p.id)RemoveLoot(k);
            players.Remove(p);
        }
        static float Bounded(BinaryReader r,float limit){
            float n=r.ReadSingle();
            if(float.IsNaN(n)||Mathf.Abs(n)>limit)throw new InvalidDataException();
            return n;
        }
        static void ReceiveKeys(Runner p,BinaryReader r){
            if(r.ReadInt32()!=Version)throw new InvalidDataException();
            var cmd=new Command{buttons=r.ReadInt32(),x=Bounded(r,1),z=Bounded(r,1),yaw=Bounded(r,360),pitch=Bounded(r,85)};
            cmd.buttons|=p.input.buttons&(Command.Use|Command.Next|Command.One|Command.Two|Command.Three|Command.Four|Command.Cast|Command.Drink|Command.Ride|Command.Jump|Command.SkillBio|Command.SkillEdu|Command.SkillEng|Command.SkillAI|Command.SkillAstro);
            p.input=cmd;
        }
        void WriteSnapshot(BinaryWriter w,Runner self){
            w.Write(Version);w.Write(Match.Seed);w.Write(teamCount);w.Write(self.id);
            w.Write(Match.Seconds);w.Write(time);w.Write(Wave);w.Write(nextWave);
            w.Write(players.Count);
            foreach(var p in players){
                w.Write(p.id);V(w,p.pos);w.Write(p.jumpY);w.Write(p.yaw);w.Write((int)p.round.State);w.Write(p.health);w.Write(p.serial);
            }
            foreach(var bike in Map.bikes){V(w,bike.pos);w.Write(bike.yaw);w.Write((sbyte)bike.rider);}
            var a=self;var m=a.round;
            w.Write(m.Room);w.Write((int)m.Subject);w.Write(m.Remaining);w.Write(m.Length);w.Write(m.Reason??"");
            w.Write(m.Admin);w.Write(m.Tokens);for(int j=0;j<6;j++)w.Write(m.Level[j]);
            for(int j=0;j<4;j++)w.Write(m.Papers.Contains(j));
            w.Write(a.energy);w.Write(a.math);w.Write(a.forecast);w.Write(a.observe);w.Write(a.study);w.Write(a.flash);
            w.Write(a.toast);w.Write(a.timeLeft);w.Write(a.prompt);w.Write(a.hitTimer);w.Write(a.attackAnim);
            w.Write((int)a.weapon);w.Write(a.ammo);w.Write(a.pen);w.Write(a.bookOwned);w.Write(a.cup);
            w.Write(a.coffee);w.Write(a.stained);w.Write(a.rescuable);w.Write(a.cash);w.Write(a.cards.Count);
            w.Write(a.bioCd);w.Write(a.eduCd);w.Write(a.engCd);w.Write(a.aiCd);w.Write(a.aiScan);w.Write(a.astroCd);
            w.Write(a.critterKind);w.Write(a.critterMag);w.Write(a.critterReload);w.Write(a.aiming);
            w.Write(crowd.Count);
            foreach(var npc in crowd){
                w.Write(npc.id);V(w,npc.pos);w.Write(npc.body.transform.eulerAngles.y);
                w.Write(npc.size);w.Write(npc.frozenUntil);w.Write(npc.rooted);
                byte kindByte=(byte)(npc.wild?(6+Mathf.Clamp(npc.critterKind,0,3)):npc.monster?5:npc.student?4:npc.warden?3:(int)npc.rank);
                if((npc.monster||npc.wild)&&npc.attackTimer>0f)kindByte|=128;
                w.Write(kindByte);
            }
            w.Write(loot.Count);foreach(var l in loot){w.Write(l.id);w.Write((byte)l.kind);w.Write(l.value);V(w,l.pos);}
            w.Write(birds.Count);foreach(var b in birds){w.Write(b.id);V(w,b.target);w.Write(b.age);}
        }

        void Pump(){
            try{
                if(online!=null){PumpOnline();return;}
#if UNITY_WEBGL && !UNITY_EDITOR
                if(direct){PumpDirect();return;}
#endif
#if !UNITY_WEBGL || UNITY_EDITOR
                if(connecting!=null){
                    if(Time.realtimeSinceStartup-connectingSince>8)throw new IOException();
                    if(!connection.IsCompleted)return;
                    connection.GetAwaiter().GetResult();
                    client=new Link(connecting.Client);connecting=null;
                    Restart();menu=true;status="等待房主同步…";
                }
                if(client!=null){client.Read(ReadSnapshot);return;}
                if(listener==null)return;
                if(listener.Pending()){
                    var s=listener.AcceptSocket();
                    int cap=teamCount==4?12:18;
                    if(players.Count>=cap||Match.Minute>=Round.Close)s.Dispose();
                    else{
                        int id=1;
                        while(players.Exists(p=>p.id==id))id++;
                        var p=new Runner(id,Match.Seed,teamCount,Match);
                        players.Add(p);peers.Add(new Link(s){player=p});
                        Notice("P"+(id+1)+" 加入第 "+(p.team+1)+" 队");
                    }
                }
                for(int i=peers.Count-1;i>=0;i--){
                    var link=peers[i];
                    try{
                        link.Read(r=>ReceiveKeys(link.player,r));
                        if(Time.realtimeSinceStartup-link.last>.4f)link.player.input=default;
                    }catch(Exception){Leave(i);}
                }
#endif
            }catch(Exception){BackToMenu("连接失败、房间已满或房主退出");}
        }

        void SendControls(float dt){
            queued|=me.input.buttons;
            if((controlIn-=dt)>0)return;
            controlIn=.025f;
            try{
#if UNITY_WEBGL && !UNITY_EDITOR
                if(direct){SendDirect(upstream,null);return;}
#endif
                if(online!=null){
                    SendOnlineFrame(w=>{
                        w.Write(MsgControls);
                        w.Write(Version);w.Write(queued);queued=0;
                        w.Write(me.input.x);w.Write(me.input.z);w.Write(me.yaw);w.Write(me.pitch);
                    });
                    return;
                }
#if !UNITY_WEBGL || UNITY_EDITOR
                client.Send(w=>{
                    w.Write(Version);w.Write(queued);queued=0;
                    w.Write(me.input.x);w.Write(me.input.z);w.Write(me.yaw);w.Write(me.pitch);
                });
#endif
            }catch(Exception){BackToMenu("连接已断开");}
        }

        void Broadcast(float dt){
#if UNITY_WEBGL && !UNITY_EDITOR
            if(direct&&owner&&ready&&(syncIn-=dt)<=0){
                syncIn=.05f;foreach(var pair in guests)SendDirect(pair.Key,pair.Value);
            }
#endif
#if !UNITY_WEBGL || UNITY_EDITOR
            if(listener==null||(syncIn-=dt)>0)return;
            syncIn=.05f;
            for(int i=peers.Count-1;i>=0;i--){
                var l=peers[i];
                try{l.Send(w=>WriteSnapshot(w,l.player));}catch(Exception){Leave(i);}
            }
#endif
        }

        static void V(BinaryWriter w,Vector3 p){w.Write(p.x);w.Write(p.z);}
        static Vector3 V(BinaryReader r)=>P(r.ReadSingle(),r.ReadSingle());
        static int Count(BinaryReader r,int limit){
            int n=r.ReadInt32();if(n<0||n>limit)throw new InvalidDataException();return n;
        }
        readonly Dictionary<int,Walker> replicas=new Dictionary<int,Walker>();
        int stamp;
        void ReadSnapshot(BinaryReader r){
            if(r.ReadInt32()!=Version)throw new InvalidDataException();
            int seed=r.ReadInt32();teamCount=r.ReadInt32();int mine=r.ReadInt32();
            if(teamCount!=3&&teamCount!=4)throw new InvalidDataException();
            double seconds=r.ReadDouble();time=r.ReadSingle();Wave=r.ReadInt32();nextWave=r.ReadDouble();
            if(menu){
                foreach(var localNpc in crowd)Destroy(localNpc.body);crowd.Clear();replicas.Clear();
                while(loot.Count>0)RemoveLoot(0);
                while(birds.Count>0)RemoveBird(0);
                players.Clear();menu=false;Lock();
            }
            stamp++;
            for(int i=Count(r,18);i>0;i--){
                int id=Count(r,17);var p=players.Find(q=>q.id==id);
                if(p==null){p=new Runner(id,seed,teamCount);players.Add(p);}
                p.frame=stamp;p.pos=V(r);p.jumpY=r.ReadSingle();float angle=r.ReadSingle();
                if(id==mine){if(me!=p)p.yaw=angle;me=p;}else p.yaw=angle;
                p.round.Restore(seconds,(Mode)Count(r,6),0,0,0,0);p.health=r.ReadSingle();p.serial=r.ReadInt32();
            }
            players.RemoveAll(p=>p.frame!=stamp);
            foreach(var player in players)player.ride=-1;
            for(int j=0;j<Map.bikes.Length;j++){
                var bike=Map.bikes[j];bike.pos=V(r);bike.yaw=r.ReadSingle();bike.rider=r.ReadSByte();
                if(bike.rider>=0){var rider=players.Find(candidate=>candidate.id==bike.rider);if(rider!=null)rider.ride=j;}
            }
            var m=Match;
            m.Restore(seconds,m.State,r.ReadInt32(),(Course)Count(r,5),r.ReadSingle(),r.ReadSingle());m.Reason=r.ReadString();
            m.Admin=r.ReadBoolean();m.Tokens=r.ReadInt32();
            for(int i=0;i<6;i++)m.Level[i]=r.ReadInt32();
            m.Papers.Clear();for(int i=0;i<4;i++)if(r.ReadBoolean())m.Papers.Add(i);
            me.energy=r.ReadSingle();me.math=r.ReadSingle();me.forecast=r.ReadSingle();me.observe=r.ReadSingle();me.study=r.ReadSingle();me.flash=r.ReadSingle();
            me.toast=r.ReadString();me.timeLeft=r.ReadSingle();me.prompt=r.ReadString();me.hitTimer=r.ReadSingle();me.attackAnim=r.ReadSingle();
            me.weapon=(Item)Count(r,6);me.ammo=r.ReadInt32();me.pen=r.ReadBoolean();me.bookOwned=r.ReadBoolean();me.cup=r.ReadBoolean();
            me.coffee=r.ReadSingle();me.stained=r.ReadBoolean();me.rescuable=r.ReadBoolean();me.cash=r.ReadInt32();me.cardCount=r.ReadInt32();
            me.bioCd=r.ReadSingle();me.eduCd=r.ReadSingle();me.engCd=r.ReadSingle();me.aiCd=r.ReadSingle();me.aiScan=r.ReadSingle();me.astroCd=r.ReadSingle();
            me.critterKind=r.ReadInt32();me.critterMag=r.ReadInt32();me.critterReload=r.ReadSingle();me.aiming=r.ReadBoolean();
            for(int i=Count(r,1200);i>0;i--){
                int id=r.ReadInt32();Vector3 pos=V(r);float rot=r.ReadSingle(),size=r.ReadSingle(),frozen=r.ReadSingle();
                bool rooted=r.ReadBoolean();byte rawKind=r.ReadByte();bool attacking=(rawKind&128)!=0;int kind=rawKind&127;
                if(!replicas.TryGetValue(id,out var a)){
                    if(kind>=6&&kind<=9){
                        a=SpawnWalker(pos,Gold,true,ActorRole.Beast,kind-6);
                        a.monster=false;a.wild=true;
                    }else{
                        var role=kind==5?ActorRole.Beast:kind==4?ActorRole.Student:kind==3?ActorRole.Warden:kind==2?ActorRole.Teacher:kind==1?ActorRole.Assistant:ActorRole.Monitor;
                        a=kind==5?TakeBeast(pos):SpawnWalker(pos,kind==4?Color.cyan:kind==3?Color.magenta:kind==0?Color.red:Gold,false,role);
                        a.student=kind==4;a.warden=kind==3;a.rank=(Rank)kind;
                    }
                    a.id=id;replicas.Add(id,a);
                    a.body.transform.localScale=Vector3.one*size;
                }
                a.style=stamp;a.pos=pos;a.frozenUntil=frozen;a.rooted=rooted;
                if(attacking)TriggerMonsterAttack(a);
                a.body.transform.rotation=Quaternion.Euler(0,rot,0);
            }
            for(int i=crowd.Count-1;i>=0;i--){
                var a=crowd[i];if(a.style==stamp)continue;
                if(a.monster){a.body.SetActive(false);reserve.Push(a);}else Destroy(a.body);
                replicas.Remove(a.id);crowd.RemoveAt(i);
            }
            int n=Count(r,700);
            for(int i=0;i<n;i++){
                int id=r.ReadInt32();Item item=(Item)r.ReadByte();int value=r.ReadInt32();var pos=V(r);
                if((int)item>6)throw new InvalidDataException();
                while(i<loot.Count&&loot[i].id!=id)RemoveLoot(i);
                if(i>=loot.Count)Drop(pos,item,value,id);
            }
            while(loot.Count>n)RemoveLoot(n);
            n=Count(r,32);
            for(int i=0;i<n;i++){
                int id=r.ReadInt32();var pos=V(r);
                while(i<birds.Count&&birds[i].id!=id)RemoveBird(i);
                if(i>=birds.Count)Fly(pos,id);
                birds[i].age=r.ReadSingle();PoseBird(birds[i]);
            }
            while(birds.Count>n)RemoveBird(n);
        }
        void RenderReplica(float dt){
            foreach(var a in crowd){
                if(a.monster||a.wild)UpdateMonsterAttackPose(a,dt);
                var t=a.body.transform;
                var y=(a.monster||a.wild)&&a.attackTimer<=0f?.24f*Mathf.Max(0,Mathf.Sin(time*10+a.phase)):0;
                t.position=Vector3.Lerp(t.position,a.pos+Vector3.up*y,dt*22);
                float speed=a.monster?1:Mathf.Clamp01(Vector3.Distance(t.position,a.pos)*10);
                float angle=30*Mathf.Sin(time*10+a.phase)*speed;
                if(!a.monster){
                    a.kneeL.localRotation=Quaternion.Euler(Mathf.Max(0,-angle)*1.3f+4,0,0);
                    a.kneeR.localRotation=Quaternion.Euler(Mathf.Max(0,angle)*1.3f+4,0,0);
                    a.elbowL.localRotation=a.elbowR.localRotation=Quaternion.Euler(-24,0,0);
                }
                a.left.localRotation=Quaternion.Euler(angle,0,0);a.right.localRotation=Quaternion.Euler(-angle,0,0);
                if(a.armL)a.armL.localRotation=Quaternion.Euler(-angle*.8f,0,0);
                if(a.armR)a.armR.localRotation=Quaternion.Euler(angle*.8f,0,0);
                if(a.tail)a.tail.localRotation=Quaternion.Euler(0,Mathf.Sin(time*8+a.phase)*22,0);
            }
            Lighting();CameraPose();
        }
    }
}
