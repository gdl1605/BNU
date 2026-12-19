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
            float x=width-483;
            Box(x,124,418,455,Ink);
            Label(x+28,149,360,"局域网联机",24,Mint);
            Label(x+28,203,366,"创建房间  /  按加入顺序分队",15,Fog);
            var style=new GUIStyle(GUI.skin.button){font=font,fontSize=17};
            GUI.enabled=!joining&&client==null;
            if(GUI.Button(new Rect(x+28,247,172,49),"3v3v3v3  开房",style))Host(4);
            if(GUI.Button(new Rect(x+215,247,172,49),"6v6v6  开房",style))Host(3);
            Label(x+28,337,364,"输入房主 IPv4 地址  ·  TCP 27461",16,White);
            GUI.SetNextControlName("address");
            address=GUI.TextField(new Rect(x+28,383,226,43),address,15,new GUIStyle(GUI.skin.textField){fontSize=20,alignment=TextAnchor.MiddleLeft});
            ipFocus=GUI.GetNameOfFocusedControl()=="address";
            if(GUI.Button(new Rect(x+264,383,123,43),"加入",style))Join();
            GUI.enabled=true;
            Label(x+28,443,360,status,15,Gold);
            if(GUI.Button(new Rect(x+28,504,359,41),"单人试玩",style)){
                Disconnect();menu=false;Lock();
            }
        }
        void DrawKit(){
            if(Connected){
                string room=(listener!=null?"房主 "+hostAddress:address)+"  /  P"+(me.id+1)+" 第"+(me.team+1)+"队  ·  "+players.Count+"/"+(teamCount==4?12:18)+"  F10 退出";
                Box(width/2-220,25,440,37,Ink);Center(30,room,15,Mint);
            }
            foreach(var p in players)if(p!=me&&p.Walking&&Vector3.Distance(Position,p.pos)<52&&Map.Clear(Position,p.pos))
                Pin(p.pos+Vector3.up*2.2f,"P"+(p.id+1)+"   "+(int)p.health,p.team==me.team?Mint:Danger,90);
            if(me.hitTimer>0){Center(329,"×",38,Danger);}
            Box(width/2-240,622,480,76,Ink);
            Center(624,"1 粉笔 ×"+me.ammo+"    2 签字笔 "+(me.pen?"✓":"—")+"    3 书 "+(me.bookOwned?"✓":"—")+"    /    "+Gear[(int)me.weapon],17,White);
            string msg=me.stained?"鸟粪命中  ·  去教三楼领取咖啡和书":me.cup?"按 C 喝咖啡":me.coffee>0?"体力充沛  "+Mathf.CeilToInt(me.coffee)+" 秒":"左键攻击   /   持书右键投掷";
            Center(657,msg,16,Gold);
            if(Connected)Label(32,560,260,"余额 "+me.cash+"   /   学生卡 "+(client==null?me.cards.Count:me.cardCount),16,White);
        }
    }
}
