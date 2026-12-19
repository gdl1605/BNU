using UnityEngine;
using System.Collections.Generic;
using static Bnu.Campus;
namespace Bnu
{
    public sealed partial class CampusGame
    {
        readonly Dictionary<int,GameObject> models=new Dictionary<int,GameObject>();
        GameObject held;Item displayed;
        void ClearAvatars(){
            foreach(var g in models.Values)Destroy(g);models.Clear();
            if(held)Destroy(held);displayed=Item.Empty;
        }
        GameObject Actor(Runner p){
            var g=new GameObject("P"+(p.id+1));g.transform.SetParent(transform);
            var shirt=p.team==me.team?Mint:Danger;
            Map.Part(PrimitiveType.Capsule,Vector3.up*.95f,new Vector3(.64f,.65f,.5f),shirt,g.transform);
            Map.Part(PrimitiveType.Sphere,Vector3.up*1.62f,Vector3.one*.45f,Gold,g.transform);
            Map.Part(PrimitiveType.Cube,new Vector3(0,1.68f,.17f),new Vector3(.38f,.095f,.16f),Ink,g.transform);
            foreach(int s in new[]{-1,1}) {
                Map.Part(PrimitiveType.Capsule,new Vector3(s*.16f,.39f,0),new Vector3(.22f,.39f,.24f),Ink,g.transform);
                Map.Part(PrimitiveType.Capsule,new Vector3(s*.36f,1,.1f),new Vector3(.16f,.32f,.18f),shirt,g.transform);
            }
            g.transform.position=p.pos;return g;
        }
        void ShowPlayers(float dt){
            foreach(var p in players){
                if(me==p||!p.Walking)continue;
                if(!models.TryGetValue(p.id,out var g))models.Add(p.id,g=Actor(p));
                g.SetActive(true);
                var t=g.transform;t.position=Vector3.Distance(t.position,p.pos)>6?p.pos:Vector3.Lerp(t.position,p.pos,dt*24);
                t.rotation=Quaternion.Euler(0,p.yaw,0);
            }
            foreach(var kv in models)if(!players.Exists(q=>q.id==kv.Key&&q.Walking))kv.Value.SetActive(false);
            if(displayed!=me.weapon){
                if(held)Destroy(held);
                displayed=me.weapon;
                if(displayed!=Item.Empty){
                    held=new GameObject(Gear[(int)displayed]);held.transform.SetParent(Map.View.transform,false);
                    if(displayed==Item.Book){
                        Map.Part(PrimitiveType.Cube,Vector3.zero,new Vector3(.25f,.33f,.05f),White,held.transform);
                        foreach(float z in new[]{-.03f,.03f})Map.Part(PrimitiveType.Cube,new Vector3(0,0,z),new Vector3(.27f,.35f,.012f),new Color(.62f,.13f,.12f),held.transform);
                    }else Map.Part(PrimitiveType.Cylinder,Vector3.zero,new Vector3(.033f,displayed==Item.Pen?.165f:.085f,.033f),displayed==Item.Pen?Color.blue:White,held.transform);
                }
            }
            if(held){
                held.SetActive(me.Walking&&!menu&&!paused);
                float k=Mathf.Sin(Mathf.Clamp01(me.attackAnim/.23f)*Mathf.PI);
                held.transform.localPosition=new Vector3(.29f-.19f*k,-.21f+.16f*k,.49f+k*(me.ranged?2.3f:.26f));
                held.transform.localRotation=Quaternion.Euler(30+55*k,-34,-14+60*k);
            }
        }
        void RoomPanel(){
            if(!OnlineSocket.IsOnlineEnabled()){
                float rx=width-456;
                Box(rx,70,404,405,Ink);Box(rx,70,404,4,Gold);
                Label(rx+28,96,348,"午夜之前  ·  网页单人版",22,Mint);
                Label(rx+28,144,348,"已接入 BNU 海淀校园全量实景模型：",16,White);
                Label(rx+28,180,348,"• 前主楼、图书馆、教二至教十、木铎、牡丹园",15,Fog);
                Label(rx+28,210,348,"• 实景 1251 株校园林木灌木与地表纹理",15,Fog);
                Label(rx+28,240,348,"• 昼夜天空与 21:30 东门撤离完整玩法",15,Fog);
                Label(rx+28,286,348,"公网多人联机需接入独立 WebSocket 房间服",14,Gold);
                Label(rx+28,312,348,"（带 ?server=wss://... 参数即可启用房间联机）",13,Fog);
                if(GUI.Button(new Rect(rx+28,364,348,48),"开始单人试玩",btnStyle))EnterSinglePlayer();
                ipFocus=false;
                return;
            }
            float x=width-483;
            Box(x,70,432,578,Ink);Box(x,70,432,4,Gold);
#if !UNITY_WEBGL || UNITY_EDITOR
            var prevBg=GUI.backgroundColor;
            GUI.backgroundColor=netTab==0?Mint:Fog;
            if(GUI.Button(new Rect(x+28,94,182,36),"公网联机（房间号）",btnStyle))netTab=0;
            GUI.backgroundColor=netTab==1?Mint:Fog;
            if(GUI.Button(new Rect(x+222,94,182,36),"局域网联机（TCP）",btnStyle))netTab=1;
            GUI.backgroundColor=prevBg;
#else
            netTab=0;
            Label(x+28,96,376,"公网联机  ·  房间号与网址分享",22,Mint);
#endif
            GUI.enabled=!joining&&!IsRemoteClient;
            if(netTab==0){
                Label(x+28,146,376,"创建房间  /  生成房间号与邀请网址",15,Fog);
                if(GUI.Button(new Rect(x+28,178,180,46),"3v3v3v3  建房",btnStyle))CreateOnlineRoom(4);
                if(GUI.Button(new Rect(x+224,178,180,46),"6v6v6  建房",btnStyle))CreateOnlineRoom(3);
                Label(x+28,244,376,"输入好友房间号加入",16,White);
                GUI.SetNextControlName("roomCode");
                roomCodeInput=GUI.TextField(new Rect(x+28,278,240,42),roomCodeInput,12,fieldStyle).ToUpperInvariant();
                if(GUI.Button(new Rect(x+278,278,126,42),"加入房间",btnStyle))JoinOnlineRoom(roomCodeInput);
                Label(x+28,340,376,"联机服务器地址（默认自动匹配）",14,Fog);
                GUI.SetNextControlName("serverUrl");
                serverUrl=GUI.TextField(new Rect(x+28,370,376,36),serverUrl,128,fieldStyle);
                Label(x+28,416,376,"进房后按 F9 或 Esc 复制分享链接发给好友",14,Mint);
            }else{
#if !UNITY_WEBGL || UNITY_EDITOR
                Label(x+28,146,376,"创建局域网房间  /  按加入顺序分队",15,Fog);
                if(GUI.Button(new Rect(x+28,178,180,46),"3v3v3v3  开房",btnStyle))Host(4);
                if(GUI.Button(new Rect(x+224,178,180,46),"6v6v6  开房",btnStyle))Host(3);
                Label(x+28,258,376,"输入房主 IPv4 地址  ·  TCP 27461",16,White);
                GUI.SetNextControlName("address");
                address=GUI.TextField(new Rect(x+28,294,240,42),address,15,fieldStyle);
                if(GUI.Button(new Rect(x+278,294,126,42),"加入",btnStyle))Join();
#endif
            }
            string focused=GUI.GetNameOfFocusedControl();
            ipFocus=focused=="address"||focused=="roomCode"||focused=="serverUrl";
            GUI.enabled=true;
            Label(x+28,458,376,status,15,Gold);
            if(joining && GUI.Button(new Rect(x+28,496,376,36),"取消连接",btnStyle))BackToMenu("已取消连接");
            if(GUI.Button(new Rect(x+28,554,376,44),"单人试玩",btnStyle))EnterSinglePlayer();
            Label(x+28,608,376,"支持浏览器与 Windows 同房联机",13,Fog);
        }
        void DrawKit(){
            if(Connected){
                string room=OnlineConnected
                    ?"房间 "+activeRoomCode+" · P"+(me.id+1)+" 第"+(me.team+1)+"队 ("+players.Count+"/"+(teamCount==4?12:18)+") F9分享 F10退"
                    :(IsLanHost?"房主 "+hostAddress:address)+" · P"+(me.id+1)+" 第"+(me.team+1)+"队 ("+players.Count+"/"+(teamCount==4?12:18)+") F10退";
                Box(width/2-215,22,430,36,Ink);Center(27,room,14,Mint);
            }
            foreach(var p in players)if(p!=me&&p.Walking&&Vector3.Distance(Position,p.pos)<52&&Map.Clear(Position,p.pos))
                Pin(p.pos+Vector3.up*2.2f,"P"+(p.id+1)+"   "+(int)p.health,p.team==me.team?Mint:Danger,90);
            if(me.hitTimer>0){Center(329,"×",38,Danger);}
            Box(width/2-240,622,480,76,Ink);
            Center(624,"1 粉笔 ×"+me.ammo+"    2 签字笔 "+(me.pen?"✓":"—")+"    3 书 "+(me.bookOwned?"✓":"—")+"    /    "+Gear[(int)me.weapon],17,White);
            string msg=me.stained?"鸟粪命中  ·  去教三楼领取咖啡和书":me.cup?"按 C 喝咖啡":me.coffee>0?"体力充沛  "+Mathf.CeilToInt(me.coffee)+" 秒":"左键攻击   /   持书右键投掷";
            Center(657,msg,16,Gold);
            if(Connected)Label(32,560,260,"余额 "+me.cash+"   /   学生卡 "+(IsRemoteClient?me.cardCount:me.cards.Count),16,White);
        }
    }
}
