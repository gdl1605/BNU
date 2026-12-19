#if UNITY_WEBGL && !UNITY_EDITOR
using System;
using System.IO;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using UnityEngine;
namespace Bnu {
 public sealed partial class CampusGame {
    [DllImport("__Internal")] static extern void DirectStart(string code,int owner,int capacity);
    [DllImport("__Internal")] static extern void DirectStop();
    [DllImport("__Internal")] static extern int DirectStatus();
    [DllImport("__Internal")] static extern int DirectNext();
    [DllImport("__Internal")] static extern int DirectRead(int id,byte[] frame);
    [DllImport("__Internal")] static extern void DirectSend(int id,byte[] frame,int length);
    [DllImport("__Internal")] static extern void DirectDrop(int id);
    readonly Dictionary<int,Runner> guests=new Dictionary<int,Runner>();
    readonly Dictionary<int,float> lastInput=new Dictionary<int,float>();
    readonly byte[] directFrame=new byte[65536];
    bool direct,owner,ready;
    int upstream;
    float started,received;
    void StartDirect(int teams){
        var code=teams!=0?"P"+Guid.NewGuid().ToString("N").Substring(0,8).ToUpperInvariant():roomCodeInput.Trim().ToUpperInvariant();
        if(code.Length!=9||code[0]!='P'){status="请输入 P 开头的 9 位房间号";return;}
        Disconnect();owner=teams!=0;direct=true;ready=false;upstream=0;
        started=received=Time.realtimeSinceStartup;
        activeRoomCode=code;teamCount=owner?teams:4;
        status="正在连接房间…";
        DirectStart(code,owner?1:0,teamCount==4?12:18);
    }
    void EndDirect(){
        if(direct)DirectStop();
        direct=owner=ready=false;guests.Clear();lastInput.Clear();
    }
    void PumpDirect(){
        float now=Time.realtimeSinceStartup;
        int state=DirectStatus();
        if(state<0||(!ready&&now-started>18)||(!owner&&now-received>20)){
            BackToMenu("直连失败，请检查房间号或切换服务器");return;
        }
        if(state!=2)return;
        if(!ready){
            ready=true;
            if(owner){Restart();Lock();}
            OnlineSocket.SyncBrowserRoomUrl(activeRoomCode);
        }
        for(int i=0;i<36;i++){
            int id=DirectNext();if(id==0)break;
            if(!owner){if(id<0){BackToMenu("房主已退出");return;}upstream=id;continue;}
            if(id<0){
                if(guests.TryGetValue(-id,out var gone)){
                    RemovePlayer(gone);guests.Remove(-id);lastInput.Remove(-id);
                }
            }else{
                if(players.Count>=(teamCount==4?12:18)||Match.Minute>=Round.Close){DirectDrop(id);continue;}
                int slot=1;while(players.Exists(p=>p.id==slot))slot++;
                var runner=new Runner(slot,Match.Seed,teamCount,Match);
                guests[id]=runner;lastInput[id]=now;players.Add(runner);
            }
        }
        if(owner){
            foreach(var pair in guests){
                int id=pair.Key;var runner=pair.Value;
                for(int j=0;j<6;j++){
                    int n=DirectRead(id,directFrame);if(n==0)break;
                    try{
                        if(n!=24)throw new InvalidDataException();
                        using(var r=new BinaryReader(new MemoryStream(directFrame,0,n,false)))ReceiveKeys(runner,r);
                        lastInput[id]=now;
                    }catch(Exception){DirectDrop(id);break;}
                }
                if(now-lastInput[id]>.4f)runner.input=default;
                if(now-lastInput[id]>25)DirectDrop(id);
            }
        }else if(upstream>0){
            for(int j=0;j<6;j++){
                int n=DirectRead(upstream,directFrame);if(n==0)break;
                using(var r=new BinaryReader(new MemoryStream(directFrame,0,n,false)))ReadSnapshot(r);
                received=now;
            }
        }
    }
    void SendDirect(int id,Runner guest){
        using(var ms=new MemoryStream())
        using(var w=new BinaryWriter(ms)){
            if(guest==null){
                w.Write(Version);w.Write(queued);queued=0;
                w.Write(me.input.x);w.Write(me.input.z);w.Write(me.yaw);w.Write(me.pitch);
            }else WriteSnapshot(w,guest);
            var bytes=ms.ToArray();DirectSend(id,bytes,bytes.Length);
        }
    }
 }
}
#endif
