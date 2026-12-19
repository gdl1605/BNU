using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        sealed class Waypoint
        {
            public Vector3 position;
            public Color tint;
            public string label;
            public Cache source;
            public bool drop,free;
        }
        Waypoint waypoint;
        string objective;
        Cache guidedCache;
        Marker guidedExit;

        static float RangeTo(Vector3 from,Vector3 point)
        {
            point.y=from.y; return Vector3.Distance(from,point);
        }
        int Range(Vector3 target) => Mathf.RoundToInt(RangeTo(round.Eye,target));

        Waypoint ExitPin(Marker exit)=>new Waypoint {position=exit.position,label="撤离 "+exit.id,tint=mint};
        Waypoint DropPin()=>new Waypoint {position=round.DropPoint,label="空投",tint=gold,drop=true};
        Waypoint CasePin(Cache c)=>new Waypoint {
            position=c.position, source=c,
            label=c.core && !round.HasCore?"回声核心":c.airdrop?"空投":c.rivalPack?"对手背包":c.drop?"残骸":c.loot.pool=="rare"?"稀有箱":"物资箱",
            tint=c.core && !round.HasCore?violet:c.airdrop||c.loot.pool=="rare"?gold:orange
        };

        void UpdateWaypoint()
        {
            if(waypoint!=null && ((waypoint.source!=null && (waypoint.source.open || waypoint.source.core && round.HasCore)) ||
               (waypoint.drop && !round.DropAvailable) || (waypoint.free && Range(waypoint.position)<=2))) waypoint=null;
            guidedExit=null;guidedCache=null;
            if(waypoint!=null && !round.AtExit)
            {
                objective=waypoint.label;
                round.Direct(waypoint.position,waypoint.tint);
                return;
            }
            if(round.Returning)
            {
                foreach(var exit in field.exits)
                    if(guidedExit==null || RangeTo(round.Eye,exit.position)<RangeTo(round.Eye,guidedExit.position)) guidedExit=exit;
                objective="前往 "+guidedExit.id+" 区撤离";
                round.Direct(guidedExit.position,mint);
            }
            else
            {
                float nearest=float.MaxValue;
                foreach(var c in round.Chests)
                {
                    if(c.open)continue;
                    float d=RangeTo(round.Eye,c.position);
                    if(d<nearest){nearest=d;guidedCache=c;}
                }
                if(guidedCache==null) return;
                objective=guidedCache.rivalPack?"靠近对手背包":"靠近物资箱";
                round.Direct(guidedCache.position,orange);
            }
        }
        void CycleTarget()
        {
            var choices=new System.Collections.Generic.List<Waypoint>();
            if(round.DropAvailable) choices.Add(DropPin());
            if(!round.HasCore) choices.Add(CasePin(round.Core));
            foreach(var e in field.exits) choices.Add(ExitPin(e));
            int next=waypoint==null?0:choices.FindIndex(p=>(waypoint.position-p.position).sqrMagnitude<.01f)+1;
            waypoint=next<choices.Count?choices[next]:null;
            PlayTone("ping");
        }

        void ChoosePoint(Vector3 p)
        {
            float close=4.7f;
            waypoint=new Waypoint{position=p,label="自定标记",tint=cyan,free=true};
            foreach(var c in round.Chests)
            {
                if(c.open)continue;
                float d=RangeTo(p,c.position);
                if(d<close){waypoint=CasePin(c);close=d;}
            }
            foreach(var e in field.exits)
                if (RangeTo(p,e.position)<close) {waypoint=ExitPin(e);close=RangeTo(p,e.position);}
            if(round.DropAvailable && RangeTo(p,round.DropPoint)<=close)waypoint=DropPin();
            PlayTone("ping");
        }

        void MapLine(Vector2 a,Vector2 b,float thickness,Color tint)
        {
            var m=GUI.matrix;
            var d=b-a;
            Turn(Mathf.Atan2(d.y,d.x)*Mathf.Rad2Deg,a);
            Fill(a.x,a.y-thickness*.5f,d.magnitude,thickness,tint);
            GUI.matrix=m;
        }

        void MapRing(Vector2 center,float radius,Color tint,int count=20)
        {
            var a=center+Vector2.right*radius;
            for(int n=1;n<=count;n++)
            {
                float f=n*(Mathf.PI*2/count);
                var b=center+new Vector2(Mathf.Cos(f),Mathf.Sin(f))*radius;
                MapLine(a,b,1.35f,tint);
                a=b;
            }
        }

        void Radar(float left,float top,float pixels)
        {
            bool large=pixels>240;
            float k=pixels/120;
            float X(float x)=>left+(60+x)*k;
            float Y(float z)=>top+(93-z)*k;
            Vector2 Pos(Vector3 world)=>new Vector2(X(world.x),Y(world.z));
            var bounds=new Rect(left,top,pixels,136*k);
            Fill(left,top,pixels,136*k,new Color(.018f,.047f,.062f,.92f));
            Fill(X(-53),Y(87),106*k,123*k,new Color(.079f,.144f,.17f));
            foreach(float stripe in new[]{-31.5f,20.5f})
                Fill(X(stripe),Y(79),11*k,110*k,new Color(.095f,.208f,.185f));
            var grid=new Color(.47f,.73f,.73f,.13f);
            for(int i=0;i<=10;i++)Fill(X(-50+10*i),Y(87),1,k*123,grid);
            for(int i=-3;i<=8;i++)Fill(X(-53),Y(i*10),106*k,1,grid);
            if(large)
            {
                MapRing(Pos(Vector3.zero),11.2f*k,grid,32);
                Center(X(-18),Y(93),36*k,23,"北   /   前主楼",13,muted);
                Text(X(-51),Y(24),120,25,"木铎",13,muted,true);
                Center(X(-23),Y(-28),46*k,22,"京师广场",13,muted);
            }
            foreach(var b in field.cover)
            {
                if(b.type=="tree")continue;
                Fill(X(b.x-b.w/2),Y(b.z+b.d/2),Mathf.Max(1,b.w*k),Mathf.Max(1,b.d*k),new Color(.28f,.38f,.415f));
            }
            var player=Pos(round.Eye);
            if(round.Route.Count>1)
            {
                var color=round.PathColor;
                for(int i=1;i<round.Route.Count;i++)
                    MapLine(Pos(round.Route[i-1]),Pos(round.Route[i]),large?2f:1.4f,new Color(color.r,color.g,color.b,.95f));
                MapRing(Pos(round.Destination),large?14:7,color,large?20:10);
            }
            foreach(var c in round.Chests)
            {
                if(c.open||c.airdrop || (!large && c!=guidedCache && round.Scan<=0))continue;
                bool isCore=c.core&&!round.HasCore;
                float size=large?(isCore?12:8):(isCore?7:4);
                var p=Pos(c.position);
                if(c.rivalPack){RivalCargoIcon(p,large?14:8,gold);continue;}
                var tint=isCore?violet:c.drop?muted:c.loot.pool=="rare"?gold:orange;
                var m=GUI.matrix;
                if(isCore)Turn(45,p);
                Fill(p.x-size/2,p.y-size/2,size,size,tint);GUI.matrix=m;
            }
            if(round.DropAvailable && (large||round.Scan>0||waypoint!=null && waypoint.drop))
            {
                var drop=Pos(round.DropPoint);
                MapRing(drop,large?10:5,gold,12);
                Fill(drop.x-2,drop.y-2,4,4,gold);
                if(large) Center(drop.x-33,drop.y+11,66,19,round.DropIn>0?Mathf.CeilToInt(round.DropIn)+" s":"空投",13,gold);
            }
            foreach(var b in round.Bots)
                if(b.hp>0 && (b.alert || round.Scan>0))
                {
                    var p=Pos(b.position); float w=large?9:5;
                    Fill(p.x-w/2,p.y-w/2,w,w,b.jam>0?cyan:frontRed);
                }
            foreach(var exit in field.exits)
            {
                if(!large && exit!=guidedExit) continue;
                var p=Pos(exit.position);
                if(large)MapRing(p,k*rules.exitRadius,mint);
                Fill(p.x-8,p.y-9,16,18,ink);Center(p.x-14,p.y-13,28,26,exit.id,large?19:15,mint);
            }
            RivalRadar(large,Pos,k);
            float radius=large?10:5;
            float yaw=round.Yaw*Mathf.Deg2Rad;
            var forward=new Vector2(Mathf.Sin(yaw),-Mathf.Cos(yaw));
            var lateral=new Vector2(-forward.y,forward.x);
            MapLine(player-lateral*radius,player+forward*radius*1.6f,large?3:2,white);
            MapLine(player+lateral*radius,player+forward*radius*1.6f,large?3:2,white);
            Fill(player.x-2,player.y-2,4,4,white);
            if(large)
            {
                var e=Event.current;
                if(e.type==EventType.MouseDown && bounds.Contains(e.mousePosition))
                {
                    if(e.button==1)waypoint=null;
                    if(e.button==0)ChoosePoint(new Vector3(Mathf.Clamp((e.mousePosition.x-left)/k-60,-53,53),0,
                        Mathf.Clamp(93-(e.mousePosition.y-top)/k,-36,87)));
                    UpdateWaypoint();e.Use();
                }
            }
        }

        void TacticalMap()
        {
            float x=width*.5f-495,y=height*.5f-322;
            Fill(x,y,990,644,panel);Fill(x,y,990,3,cyan);
            Text(x+26,y+14,430,39,"京师广场    /    行动地图",22,white,true);
            Text(x+560,y+18,395,35,"单击标记目的地    ·    右键取消",15,muted,false,TextAnchor.MiddleRight);
            Radar(x+24,y+62,486);
            x+=540;
            Text(x,y+60,420,36,objective+"      "+Range(round.Destination)+" 米",20,round.PathColor,true);
            Text(x,y+101,420,30,round.HasCore?"回声核心已入包":"紫色   /   核心在"+round.Site.name,15,violet);
            Text(x,y+137,420,30,round.DropAvailable?"金色   /   空投  "+round.LandingZone.name+(round.DropIn>0?" · "+Mathf.CeilToInt(round.DropIn)+" 秒":""):"绿色   /   A、B 撤离区",15,round.DropAvailable?gold:mint);
            Fill(x,y+184,417,1,slate);
            Text(x,y+198,420,34,"背包    "+round.Bag.Count+" / "+round.Capacity+"     ·     备弹 "+round.Reserve+"     治疗 "+round.Kits,17,white,true);
            int i=0;
            foreach(var item in round.Bag)
            {
                var at=y+236+(i++)*24;
                Text(x+4,at,286,24,(item.airdrop?"空投   /   ":"")+item.name,15,item.value>=700?gold:white);
                Text(x+276,at,138,24,item.value.ToString(),15,gold,true,TextAnchor.MiddleRight);
            }
            if(i==0) Text(x+4,y+246,390,39,"附近物资箱已标橙色。按住 E 开始搜索。",15,muted);
            Fill(x,y+484,418,1,slate);
            Text(x,y+492,415,26,"巡逻机击落   "+round.Kills+" / "+rules.contract.bountyKills+"      赏金   "+round.Bonus,15,muted);
            Text(x,y+520,210,33,"预计结算   "+round.Payout,21,gold,true);
            Text(x+180,y+520,234,33,round.HighRisk?"高危合约 ×1.6":"标准行动",15,muted,true,TextAnchor.MiddleRight);
            if(Button(x,y+564,417,54,"继续行动     /     M",true))SetMode(ScreenMode.Action);
        }
    }
}
