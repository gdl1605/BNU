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
            public bool drop,free,shuttle;
        }
        Waypoint waypoint;
        string objective;
        Cache guidedCache;
        Marker guidedExit;

        bool TmShuttle=>round.ShuttleEnabled && round.ShuttleStop!=null;
        string TmShuttleState=>round.ShuttleReady?"可上车":round.ShuttleActive?"等候 "+Mathf.CeilToInt(Mathf.Max(0,round.ShuttleWait))+" 秒":"携物启动";
        bool TmTrackingShuttle=>TmShuttle && (waypoint!=null && waypoint.shuttle || waypoint==null && round.ShuttleActive);
        Waypoint TmShuttlePin()=>new Waypoint{position=round.ShuttleStop.position,label="C 区校车",tint=gold,shuttle=true};

        bool TmRescue=>round.Coop && round.Opponent!=null && round.Opponent.Hp==0;
        int TmTeamValue=>round.Value+(round.Coop && round.Opponent!=null?round.Opponent.Value:0);

        bool ArchiveAvailable=>round.Archive!=null && !round.Archive.open && !round.HasManuscript;

        static float RangeTo(Vector3 from,Vector3 point)
        {
            point.y=from.y; return Vector3.Distance(from,point);
        }
        int Range(Vector3 target) => Mathf.RoundToInt(RangeTo(round.Eye,target));

        Waypoint ExitPin(Marker exit)=>new Waypoint {position=exit.position,label="撤离 "+exit.id,tint=mint};
        Waypoint DropPin()=>new Waypoint {position=round.DropPoint,label="空投",tint=gold,drop=true};
        Waypoint CasePin(Cache c)=>new Waypoint {
            position=c.archive?c.position+Vector3.left*2:c.position, source=c,
            label=c.roof?"箱顶情报匣":c.archive?"档案馆密匣":c.core && !round.HasCore?"回声核心":c.airdrop?"空投":c.rivalPack?"对手背包":c.drop?"残骸":c.loot.pool=="rare"?"稀有箱":"物资箱",
            tint=c.archive || c.roof?gold:c.core && !round.HasCore?violet:c.airdrop||c.loot.pool=="rare"?gold:orange
        };

        void UpdateWaypoint()
        {
            if(waypoint!=null && ((waypoint.source!=null && (waypoint.source.open || waypoint.source.archive && !ArchiveAvailable || waypoint.source.core && round.HasCore)) ||
               (waypoint.shuttle && !TmShuttle) || (waypoint.drop && (round.Opponent!=null || !round.DropAvailable)) || (waypoint.free && Range(waypoint.position)<=2))) waypoint=null;
            guidedExit=null;guidedCache=null;
            if(TmRescue)
            {
                objective="救援队友";
                round.Direct(round.Opponent.Eye,mint);
                return;
            }
            if(waypoint!=null && (!round.AtExit || round.Coop || round.ShuttleEnabled))
            {
                objective=waypoint.shuttle?"C 区校车 · "+TmShuttleState:waypoint.label;
                round.Direct(waypoint.position,waypoint.tint);
                return;
            }
            if(TmShuttle && round.ShuttleActive)
            {
                objective="C 区校车 · "+TmShuttleState;
                round.Direct(round.ShuttleStop.position,gold);
                return;
            }
            if(round.InArchive && ArchiveAvailable && (!round.Coop || !round.Returning))
            {
                guidedCache=round.Archive;
                objective="搜索档案密匣";
                round.Direct(guidedCache.position+Vector3.left*2,gold);
                return;
            }
            if(round.Returning)
            {
                var anchor=round.Coop && round.Opponent!=null?(round.Eye+round.Opponent.Eye)*.5f:round.Eye;
                bool occupied=round.Coop && round.Opponent!=null && (round.Zone!=null || round.Opponent.Zone!=null);
                foreach(var exit in field.exits)
                {
                    if(TmShuttle && exit.id=="C")continue;
                    if(occupied && (round.Zone==null || round.Zone.id!=exit.id) &&
                        (round.Opponent.Zone==null || round.Opponent.Zone.id!=exit.id))continue;
                    if(guidedExit==null || RangeTo(anchor,exit.position)<RangeTo(anchor,guidedExit.position))guidedExit=exit;
                }
                objective=(round.Coop?"共同前往 ":"前往 ")+guidedExit.id+" 区撤离";
                round.Direct(guidedExit.position,mint);
            }
            else
            {
                float nearest=float.MaxValue;
                if(round.Opponent!=null && round.StartCache!=null && !round.StartCache.open)
                    guidedCache=round.StartCache;
                if(guidedCache==null)foreach(var c in round.Chests)
                {
                    if(c.open || c.archive)continue;
                    float d=RangeTo(round.Eye,c.position);
                    if(c.roof && (!round.OnContainer || d>3.9f))continue;
                    if(d<nearest){nearest=d;guidedCache=c;}
                }
                if(guidedCache==null)return;
                objective=guidedCache.roof?"打开箱顶情报匣":guidedCache.rivalPack?"靠近对手背包":"靠近物资箱";
                round.Direct(guidedCache.position,orange);
            }
        }
        void CycleTarget()
        {
            var choices=new System.Collections.Generic.List<Waypoint>();
            if(ArchiveAvailable) choices.Add(CasePin(round.Archive));
            if(TmShuttle) choices.Add(TmShuttlePin());
            if(round.Opponent==null && round.DropAvailable) choices.Add(DropPin());
            if(!round.HasCore) choices.Add(CasePin(round.Core));
            foreach(var e in field.exits)if(!TmShuttle || e.id!="C")choices.Add(ExitPin(e));
            int next=waypoint==null?0:choices.FindIndex(p=>(waypoint.position-p.position).sqrMagnitude<.01f)+1;
            waypoint=next<choices.Count?choices[next]:null;
            PlayTone("ping");
        }

        void ChoosePoint(Vector3 p)
        {
            float close=4.7f;
            waypoint=new Waypoint{position=p,label="自定标记",tint=cyan,free=true};
            // The cabinet's visible map icon and its actual interaction point coincide.
            if(ArchiveAvailable && RangeTo(p,round.Archive.position)<close)
            {
                waypoint=CasePin(round.Archive);
                PlayTone("ping");
                return;
            }
            if(TmShuttle && RangeTo(p,round.ShuttleStop.position)<close)
            {
                waypoint=TmShuttlePin();PlayTone("ping");return;
            }
            foreach(var c in round.Chests)
            {
                if(c.open || c.roof && !round.OnContainer)continue;
                float d=RangeTo(p,c.position);
                if(d<close){waypoint=CasePin(c);close=d;}
            }
            foreach(var e in field.exits)
                if ((!TmShuttle || e.id!="C") && RangeTo(p,e.position)<close) {waypoint=ExitPin(e);close=RangeTo(p,e.position);}
            if(round.Opponent==null && round.DropAvailable && RangeTo(p,round.DropPoint)<=close)waypoint=DropPin();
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

        void ArchiveMapIcon(Vector2 p,float size,Color tint)
        {
            float w=size*.73f,h=size;
            Fill(p.x-w*.5f-3,p.y-h*.5f-3,w+6,h+6,ink);
            Fill(p.x-w*.5f,p.y-h*.5f,w,h,tint);
            Fill(p.x-w*.5f+2,p.y-h*.5f+2,w-4,h-4,ink);
            for(int i=-1;i<=1;i+=2)
            {
                float y=p.y+i*h*.22f;
                Fill(p.x-w*.5f+3,y-1,w-6,1,tint);
                Fill(p.x-2,y+2,4,2,tint);
            }
        }

        int tmSelected;

        void TmCase(Vector2 p,float size,Color tint)
        {
            float w=size,h=size*.75f;
            FrameLine(p.x-w*.5f,p.y-h*.5f,w,h,tint);
            Fill(p.x-1,p.y-1,2,3,tint);
            Fill(p.x-w*.32f,p.y-h*.5f-2,w*.64f,2,tint);
        }
        void TmArrow(Vector2 p,float yaw,float size,Color tint)
        {
            float a=yaw*Mathf.Deg2Rad;
            var f=new Vector2(Mathf.Sin(a),-Mathf.Cos(a));
            var r=new Vector2(-f.y,f.x);
            MapLine(p-f*size*.5f-r*size*.5f,p+f*size,size>7?2:1.5f,tint);
            MapLine(p-f*size*.5f+r*size*.5f,p+f*size,size>7?2:1.5f,tint);
            MapLine(p-f*size*.5f-r*size*.5f,p-f*size*.28f+r*size*.5f,1,tint);
        }
        void TmLegend(float x,float y,string title,Color tint,int symbol)
        {
            var p=new Vector2(x+8,y+11);
            if(symbol==0)TmCase(p,12,tint);
            else if(symbol==1)ArchiveMapIcon(p,13,tint);
            else if(symbol==2)MapRing(p,6,tint,12);
            else RivalPersonIcon(p,10,tint);
            Text(x+24,y,106,23,title,13,muted);
        }

        void TmShuttleIcon(Vector2 at,float size)
        {
            float w=size,h=size*.68f;
            Fill(at.x-w*.5f-2,at.y-h*.5f-2,w+4,h+5,ink);
            FrameLine(at.x-w*.5f,at.y-h*.5f,w,h,gold);
            for(int i=0;i<3;i++)Fill(at.x-w*.35f+i*w*.24f,at.y-h*.27f,w*.16f,h*.38f,gold);
            Fill(at.x-w*.32f,at.y+h*.5f,3,3,gold);
            Fill(at.x+w*.32f-3,at.y+h*.5f,3,3,gold);
        }

        void TmOpponent(bool large,System.Func<Vector3,Vector2> project)
        {
            var opponent=round.Opponent;
            if(opponent==null)return;
            if(round.Coop)
            {
                var at=project(opponent.Eye);
                float symbol=large?14:9;
                if(opponent.Hp==0)
                {
                    MapRing(at,large?15:9,mint,20);
                    Fill(at.x-symbol*.17f,at.y-symbol*.5f,symbol*.34f,symbol,mint);
                    Fill(at.x-symbol*.5f,at.y-symbol*.17f,symbol,symbol*.34f,mint);
                }
                else
                {
                    RivalPersonIcon(at,symbol,mint);
                    TmArrow(at,opponent.Yaw,large?11:7,new Color(mint.r,mint.g,mint.b,.55f));
                }
                if(large)
                {
                    float lx=Mathf.Clamp(at.x+16,width*.5f-493,width*.5f-98);
                    Fill(lx,at.y-12,97,25,new Color(.05f,.07f,.075f,.9f));
                    Text(lx+4,at.y-12,89,25,opponent.Hp==0?"队友待救援":"队友",14,mint,true);
                }
                return;
            }
            if(opponent.Result!=Outcome.Active || round.Scan<=0)return;
            var p=project(opponent.Eye);
            float size=large?14:8;
            RivalPersonIcon(p,size,frontRed);
            var forward=new Vector2(Mathf.Sin(opponent.Yaw*Mathf.Deg2Rad),-Mathf.Cos(opponent.Yaw*Mathf.Deg2Rad));
            var side=new Vector2(-forward.y,forward.x);
            var point=p+forward*size*1.12f;
            MapLine(point-forward*size*.32f-side*size*.22f,point,large?1.8f:1.2f,orange);
            MapLine(point-forward*size*.32f+side*size*.22f,point,large?1.8f:1.2f,orange);
            if(large)
            {
                float x=Mathf.Clamp(p.x+13,width*.5f-493,width*.5f-69);
                Fill(x,p.y-11,69,23,new Color(.05f,.07f,.075f,.88f));
                Text(x+4,p.y-11,61,23,"对方玩家",13,frontRed);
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
            SurfaceBox(left,top,pixels,136*k);
            var site=new Color(.098f,.122f,.130f,.88f);
            Fill(X(-53),Y(87),106*k,123*k,site);
            foreach(float stripe in new[]{-31.5f,20.5f})
                Fill(X(stripe),Y(79),11*k,110*k,new Color(.13f,.18f,.16f,.5f));
            var grid=new Color(.64f,.72f,.73f,large?.075f:.045f);
            for(int i=0;i<=10;i++)Fill(X(-50+10*i),Y(87),1,k*123,grid);
            for(int i=-3;i<=8;i++)Fill(X(-53),Y(i*10),106*k,1,grid);
            foreach(var b in field.cover)
            {
                if(b.type=="tree")continue;
                float x=X(b.x-b.w/2),y=Y(b.z+b.d/2),w=Mathf.Max(1,b.w*k),h=Mathf.Max(1,b.d*k);
                var tone=b.type=="archive"?new Color(.30f,.29f,.23f,.78f):new Color(.25f,.29f,.30f,.82f);
                Fill(x,y,w,h,tone);
                if(large && w>4 && h>4)FrameLine(x,y,w,h,new Color(.52f,.57f,.58f,.25f));
            }
            if(large)
            {
                MapRing(Pos(Vector3.zero),11.2f*k,grid,40);
                Text(left+14,top+8,110,24,"京师广场",15,white,true);
                Text(left+pixels-92,top+8,77,24,"北",13,muted,false,TextAnchor.MiddleRight);
                Stroke(left+pixels-39,top+16,left+pixels-39,top+29,1,muted);
                Stroke(left+pixels-42,top+19,left+pixels-39,top+16,1,muted);
                Stroke(left+pixels-36,top+19,left+pixels-39,top+16,1,muted);
                Text(X(-51),Y(25),100,24,"木铎",13,muted);
                Text(X(-17),Y(88),150,24,"前主楼",13,muted);
            }
            var player=Pos(round.Eye);
            if(round.Route.Count>1)
            {
                var color=round.PathColor;
                for(int i=1;i<round.Route.Count;i++)
                {
                    var from=Pos(round.Route[i-1]);var to=Pos(round.Route[i]);
                    MapLine(from,to,large?5:3,new Color(.02f,.03f,.035f,.7f));
                    MapLine(from,to,large?1.7f:1.3f,new Color(color.r,color.g,color.b,.85f));
                    if(large && (to-from).sqrMagnitude>1300)
                    {
                        var dir=to-from;
                        TmArrow(Vector2.Lerp(from,to,.54f),Mathf.Atan2(dir.x,-dir.y)*Mathf.Rad2Deg,4,color);
                    }
                }
                MapRing(Pos(round.Destination),large?12:6,color,large?24:12);
            }
            foreach(var c in round.Chests)
            {
                if(c.open || c.airdrop || c.archive || (!large && c!=guidedCache && round.Scan<=0))continue;
                bool core=c.core&&!round.HasCore;
                var p=Pos(c.position);
                if(c.roof){TmCase(p,large?10:5,cyan);continue;}
                if(c.rivalPack){RivalCargoIcon(p,large?11:6,gold);continue;}
                var tint=core?violet:c.drop?muted:c.loot.pool=="rare"?gold:orange;
                if(core)
                {
                    var matrix=GUI.matrix;Turn(45,p);
                    FrameLine(p.x-(large?5:3),p.y-(large?5:3),large?10:6,large?10:6,tint);
                    GUI.matrix=matrix;
                }
                else TmCase(p,large?9:4,tint);
            }
            if(round.Archive!=null && (large || guidedCache==round.Archive ||
                waypoint!=null && waypoint.source==round.Archive || round.InArchive))
            {
                var p=Pos(round.Archive.position);
                var tint=ArchiveAvailable?gold:muted;
                ArchiveMapIcon(p,large?17:8,tint);
                if(large)
                {
                    Fill(p.x-127,p.y-12,110,24,new Color(.05f,.07f,.075f,.88f));
                    Text(p.x-121,p.y-12,99,24,ArchiveAvailable?"档案馆密匣":"档案馆已回收",13,tint,false,TextAnchor.MiddleRight);
                }
            }
            if(round.Opponent==null && round.DropAvailable && (large||round.Scan>0||waypoint!=null && waypoint.drop))
            {
                var p=Pos(round.DropPoint);
                MapRing(p,large?10:5,gold,16);TmCase(p,large?10:4,gold);
                if(large)Text(p.x-29,p.y+12,80,21,round.DropIn>0?Mathf.CeilToInt(round.DropIn)+" 秒":"空投",13,gold);
            }
            if(round.Opponent==null || round.Coop)foreach(var b in round.Bots)
                if(b.hp>0 && (b.alert || round.Scan>0))
                {
                    var p=Pos(b.position);float w=large?7:4;
                    FrameLine(p.x-w/2,p.y-w/2,w,w,b.jam>0?cyan:frontRed);
                }
            if(TmShuttle && (large || TmTrackingShuttle || Range(round.ShuttleStop.position)<=28))
            {
                var at=Pos(round.ShuttleStop.position);
                TmShuttleIcon(at,large?21:10);
                if(large)
                {
                    Fill(at.x+15,at.y-13,141,26,new Color(.05f,.07f,.075f,.91f));
                    Text(at.x+20,at.y-13,131,26,"C 校车 · "+TmShuttleState,13,gold,true);
                }
                else Text(at.x+7,at.y-13,19,20,"C",11,gold,true);
            }
            foreach(var exit in field.exits)
            {
                if(TmShuttle && exit.id=="C")continue;
                if(!large && exit!=guidedExit)continue;
                var p=Pos(exit.position);
                if(large)MapRing(p,k*rules.exitRadius,new Color(mint.r,mint.g,mint.b,.45f),24);
                Fill(p.x-10,p.y-12,20,24,new Color(.05f,.09f,.085f,.95f));
                Text(p.x-10,p.y-12,20,24,exit.id,large?18:14,mint,true,TextAnchor.MiddleCenter);
            }
            if(round.Opponent==null)RivalRadar(large,Pos,k);
            else TmOpponent(large,Pos);
            MapRing(player,large?12:7,new Color(white.r,white.g,white.b,.16f),24);
            TmArrow(player,round.Yaw,large?8:5,white);
            if(!large)
            {
                Text(left+pixels-22,top+2,16,20,"北",11,muted,false,TextAnchor.MiddleCenter);
                if(GUI.Button(bounds,GUIContent.none,GUIStyle.none))SetMode(ScreenMode.Map);
                return;
            }
            var e=Event.current;
            if(e.type==EventType.MouseDown && bounds.Contains(e.mousePosition))
            {
                if(e.button==1)waypoint=null;
                if(e.button==0)
                {
                    var archive=round.Archive==null?Vector2.zero:Pos(round.Archive.position);
                    var shuttle=TmShuttle?Pos(round.ShuttleStop.position):Vector2.zero;
                    if(TmShuttle && new Rect(shuttle.x-14,shuttle.y-15,171,32).Contains(e.mousePosition))
                    {waypoint=TmShuttlePin();PlayTone("ping");}
                    else if(ArchiveAvailable && new Rect(archive.x-127,archive.y-14,141,28).Contains(e.mousePosition))
                    {waypoint=CasePin(round.Archive);PlayTone("ping");}
                    else ChoosePoint(new Vector3(Mathf.Clamp((e.mousePosition.x-left)/k-60,-53,53),0,
                        Mathf.Clamp(93-(e.mousePosition.y-top)/k,-36,87)));
                }
                UpdateWaypoint();e.Use();
            }
        }

        void TacticalMap()
        {
            float left=width*.5f-564,top=height*.5f-332;
            Text(left,top,420,51,round.Coop?"协作地图":round.Opponent!=null?"双人地图":"行动地图",34,white,true);
            Text(left+190,top+10,650,31,(round.Coop?"两人同圈，按住 E 四秒共同撤离    ·    ":round.Opponent!=null?"先携物撤离或击倒对方获胜    ·    ":"京师广场    ·    ")+Clock(round.TimeLeft),15,muted);
            Keycap(left+1033,top+12,30,"M");
            Text(left+1075,top+9,55,29,"返回",14,muted);
            if(GUI.Button(new Rect(left+1027,top+4,103,42),GUIContent.none,GUIStyle.none))
                SetMode(ScreenMode.Action);

            float mapX=left,mapY=top+65,mapW=578,mapH=590;
            SurfaceBox(mapX,mapY,mapW,mapH);
            Radar(mapX+62,mapY+15,454);
            Rule(mapX+20,mapY+mapH-55,mapW-40);
            TmLegend(mapX+23,mapY+mapH-43,"物资",orange,0);
            TmLegend(mapX+151,mapY+mapH-43,"密匣",gold,1);
            TmLegend(mapX+279,mapY+mapH-43,"撤离",mint,2);
            TmLegend(mapX+407,mapY+mapH-43,round.Coop?"队友":round.Opponent!=null?"对方玩家":"对手",round.Coop?mint:frontRed,3);

            float x=left+600,y=mapY,w=528;
            SurfaceBox(x,y,w,145);
            Text(x+23,y+12,300,27,"当前路线",14,muted);
            Text(x+23,y+43,365,38,objective,25,white,true);
            Text(x+w-122,y+39,98,44,Range(round.Destination)+" 米",26,round.PathColor,true,TextAnchor.MiddleRight);
            var source=waypoint!=null?waypoint.source:guidedCache;
            string detail=source!=null && source.archive?"西门进入密匣，北门前往撤离区":round.Returning?"在绿色灯圈内按住 E 四秒":"靠近物资箱，按住 E 开始搜索";
            if(round.Coop)
                detail=TmRescue?"靠近队友，按住 E 救援 2.5 秒":round.Returning?"两人进入同一灯圈，一人按住 E 四秒":"各自搜索首箱，取得物资后一起撤离";
            else if(round.Opponent!=null && round.Clock<3)
                detail="开局保护  "+Mathf.CeilToInt(3-round.Clock)+" 秒    ·    搜集物资准备行动";
            if(!TmRescue && TmTrackingShuttle)
            {
                if(round.ShuttleReady)detail=round.Coop && !round.MayBoard?"队友到门口后，一人按住 E 一秒上车":"门口按住 E 一秒上车";
                else if(round.ShuttleActive)detail="守住校车门口，等候 "+Mathf.CeilToInt(Mathf.Max(0,round.ShuttleWait))+" 秒";
                else detail=round.Coop?"携物按住 E 启动，8 秒后两人同门上车":"携物按住 E 启动，8 秒后上车 · 赏金 500";
            }
            Text(x+23,y+90,w-46,27,detail,15,muted);
            Keycap(x+23,y+119,24,"T");Text(x+56,y+115,290,27,round.Coop?"切换追踪    ·    F 干扰巡逻机":round.Opponent!=null?"切换追踪    ·    F 扫描对方":"切换追踪",13,muted);
            if(waypoint!=null)
            {
                var clear=new Rect(x+w-145,y+114,123,26);
                Text(clear.x,clear.y,clear.width,clear.height,"清除标记",13,muted,false,TextAnchor.MiddleRight);
                if(GUI.Button(clear,GUIContent.none,GUIStyle.none)){waypoint=null;UpdateWaypoint();}
            }

            float by=y+160;
            SurfaceBox(x,by,w,332);
            Text(x+23,by+11,240,33,round.Coop?"个人背包":"随身背包",21,white,true);
            Text(x+w-145,by+13,120,29,round.Bag.Count+" / "+round.Capacity+" 格",17,muted,false,TextAnchor.MiddleRight);
            Rule(x+23,by+51,w-46);
            tmSelected=Mathf.Clamp(tmSelected,0,Mathf.Max(0,round.Bag.Count-1));
            for(int i=0;i<round.Bag.Count;i++)
            {
                var item=round.Bag[i];int col=i%2,row=i/2;
                float bx=x+23+col*246,iy=by+64+row*37;
                bool selected=i==tmSelected;
                var rect=new Rect(bx,iy,235,33);
                if(selected)Fill(rect.x,rect.y,rect.width,rect.height,new Color(.26f,.29f,.28f,.72f));
                else if(rect.Contains(Event.current.mousePosition))Fill(rect.x,rect.y,rect.width,rect.height,new Color(.2f,.23f,.24f,.6f));
                var tint=item.value>=700?gold:white;
                Fill(bx+3,iy+11,2,14,item.value>=700?gold:slate);
                Text(bx+14,iy,156,33,item.name,15,tint);
                Text(bx+166,iy,57,33,item.value.ToString(),15,selected?gold:muted,false,TextAnchor.MiddleRight);
                if(GUI.Button(rect,GUIContent.none,GUIStyle.none))tmSelected=i;
            }
            if(round.Bag.Count==0)
            {
                TmCase(new Vector2(x+47,by+105),25,new Color(muted.r,muted.g,muted.b,.43f));
                Text(x+80,by+74,400,34,"背包空闲",19,white);
                Text(x+80,by+109,400,29,"跟随橙色路线搜索附近物资",15,muted);
            }
            Rule(x+23,by+256,w-46);
            if(round.Bag.Count>0)
            {
                var selected=round.Bag[tmSelected];
                string origin=selected.airdrop?"来自空投":round.Archive!=null && selected==round.Archive.loot?"校史手稿":round.Core!=null && selected==round.Core.loot?"回声核心":"回收物资";
                Text(x+23,by+265,265,27,origin,14,muted);
                Text(x+w-196,by+263,172,29,"价值  "+selected.value,17,gold,true,TextAnchor.MiddleRight);
            }
            Text(x+23,by+301,w-46,24,"备弹 "+round.Reserve+"    ·    治疗剂 "+round.Kits,14,muted);

            float py=by+347;
            SurfaceBox(x,py,w,83,true);
            Text(x+23,py+11,280,26,round.Coop?"队伍物资合计    ·    个人 "+round.Value:"预计撤离收益",14,muted);
            Text(x+23,py+35,246,36,(round.Coop?TmTeamValue:round.Payout).ToString("N0"),29,gold,true);
            if(Button(x+w-207,py+18,184,48,"继续行动",true))SetMode(ScreenMode.Action);
        }
    }
}
