using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class Round
    {
        readonly CampusRoute guide;
        public List<Vector3> Route=>guide.Route;
        public Vector3 Destination=>guide.Destination;
        public bool Returning=>Bag.Count>0 || Coop && Opponent.Bag.Count>0;
        public bool AtExit=>Returning && Zone!=null;
        public Color PathColor;
        public void Direct(Vector3 dest,Color tint)
        {
            PathColor=tint;
            guide.Direct(Eye,dest);
        }
        public Vector3 FirstTurn()=>guide.FirstTurn();
    }

    // A one-metre walkable grid. Reverse the route from the destination so walking off the line
    // only needs a new local trace. Mark the grid again when a solid crate lands or disappears.
    sealed class CampusRoute
    {
        readonly FieldData map;
        readonly List<Bounds> walls;
        public readonly List<Vector3> Route=new List<Vector3>();
        public Vector3 Destination;

        public CampusRoute(FieldData map,List<Bounds> walls)
        {
            this.map=map;this.walls=walls;
        }
        int[] links,queue;
        int cols,rows,originX,originZ,wallCount;
        Vector3 routeStart;
        bool routeReady;

        int Cell(Vector3 p)=>Mathf.Clamp(Mathf.RoundToInt(p.x)-originX,0,cols-1)
                          +cols*Mathf.Clamp(Mathf.RoundToInt(p.z)-originZ,0,rows-1);
        Vector3 CellPoint(int n)=>new Vector3(n%cols+originX,0,n/cols+originZ);

        void Flood(Vector3 dest)
        {
            if(links==null)
            {
                originX=Mathf.CeilToInt(map.bounds.left);
                originZ=Mathf.CeilToInt(map.bounds.bottom);
                cols=1+Mathf.FloorToInt(map.bounds.right)-originX;
                rows=1+Mathf.FloorToInt(map.bounds.top)-originZ;
                links=new int[cols*rows]; queue=new int[cols*rows];
            }
            wallCount=walls.Count;
            for(int i=0;i<links.Length;i++)links[i]=-1;
            foreach(var obstacle in walls)
            {
                var min=obstacle.min;
                var max=obstacle.max;
                int l=Math.Max(0,Mathf.CeilToInt(min.x-.63f)-originX);
                int r=Math.Min(cols-1,Mathf.FloorToInt(max.x+.63f)-originX);
                int b=Math.Max(0,Mathf.CeilToInt(min.z-.63f)-originZ);
                int t=Math.Min(rows-1,Mathf.FloorToInt(max.z+.63f)-originZ);
                for(int z=b;z<=t;z++)
                    for(int x=l;x<=r;x++)links[z*cols+x]=-2;
            }
            int head=0,count=0;
            int goal=Cell(dest);
            float nearest=float.MaxValue;
            // Every point within interaction distance is a valid way to reach a case.
            bool insideSolid=links[goal]==-2;
            for(int i=0;i<links.Length;i++)
            {
                if(links[i]!=-1)continue;
                float d=(CellPoint(i)-dest).sqrMagnitude;
                if(d<nearest){goal=i;nearest=d;}
                if(insideSolid && d<5.5f)
                {
                    links[i]=i;
                    queue[count++]=i;
                }
            }
            if(count==0){links[goal]=goal;queue[count++]=goal;}
            while(head<count)
            {
                int here=queue[head++];
                int x=here%cols,z=here/cols;
                for(int dz=-1;dz<=1;dz++)
                    for(int dx=-1;dx<=1;dx++)
                    {
                        if(x+dx<0||x+dx>=cols||z+dz<0||z+dz>=rows)continue;
                        int other=here+dx+dz*cols;
                        if(links[other]!=-1)continue;
                        if(dx!=0 && dz!=0 && (links[here+dx]==-2 || links[here+dz*cols]==-2))continue;
                        links[other]=here;queue[count++]=other;
                    }
            }
        }

        bool CanWalk(Vector3 from,Vector3 to)
        {
            from.y=to.y=.23f;
            var path=new Ray(from,to-from);
            float length=Vector3.Distance(from,to);
            foreach(var original in walls)
            {
                // The destination case is reachable from any side within search range.
                if(original.Contains(to) && original.size==map.cacheSize.Size)continue;
                var box=original;
                box.Expand(new Vector3(.84f,0,.84f));
                if(box.IntersectRay(path,out float t) && t>0 && t<length)return false;
            }
            return true;
        }

        public void Direct(Vector3 from,Vector3 dest)
        {
            from.y=dest.y=0;
            bool change=!routeReady || (Destination-dest).sqrMagnitude>.01f || wallCount!=walls.Count;
            if(change){Destination=dest;Flood(dest);routeReady=true;}
            if(!change && (routeStart-from).sqrMagnitude<.36f && Route.Count>0)
            {Route[0]=from;return;}
            routeStart=from;
            Route.Clear();Route.Add(from);
            if(CanWalk(from,dest)){Route.Add(dest);return;}
            int cell=Cell(from);
            if(links[cell]<0)
            {
                float closest=float.MaxValue;
                for(int i=0;i<links.Length;i++)
                {
                    if(links[i]<0)continue;
                    float d=(CellPoint(i)-from).sqrMagnitude;
                    if(d<closest){closest=d;cell=i;}
                }
            }
            // Retain only corners that block a shoulder-width straight walk.
            while(links[cell]>=0 && links[cell]!=cell)
            {
                int next=links[cell];
                if(!CanWalk(from,CellPoint(next)) && (CellPoint(cell)-from).sqrMagnitude>.30f)
                {from=CellPoint(cell);Route.Add(from);}
                cell=next;
            }
            if(!CanWalk(from,dest) && (CellPoint(cell)-from).sqrMagnitude>1f)Route.Add(CellPoint(cell));
            Route.Add(dest);
        }

        public Vector3 FirstTurn()
        {
            for(int i=1;i<Route.Count;i++)
                if((Route[i]-Route[0]).sqrMagnitude>1.5f)return Route[i];
            return Destination;
        }
    }

    public sealed partial class RaidView
    {
        readonly List<Transform> chevrons=new List<Transform>();
        Material directionLight;
        Mesh arrowMesh;
        Transform arrowLine;

        void MakeTrail()
        {
            arrowLine=Group(field.transform,"行动路线");
            directionLight=new Material(Resources.Load<Shader>("Signal"));
            arrowMesh=new Mesh{name="地面方向标"};
            arrowMesh.vertices=new[] {
                new Vector3(-.36f,0,-.2f),new Vector3(-.36f,0,-.06f),new Vector3(0,0,.22f),
                new Vector3(.36f,0,-.06f),new Vector3(.36f,0,-.2f),new Vector3(0,0,.08f)};
            arrowMesh.triangles=new[]{0,1,2,0,2,5,5,2,3,5,3,4};
            arrowMesh.RecalculateBounds();
            for(int i=0;i<12;i++)
            {
                var t=Group(arrowLine,"路标");
                t.gameObject.AddComponent<MeshFilter>().sharedMesh=arrowMesh;
                var mr=t.gameObject.AddComponent<MeshRenderer>();mr.sharedMaterial=directionLight;
                mr.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
                chevrons.Add(t);
            }
        }
        void FollowTrail(Round r)
        {
            var route=r.Route;
            bool draw=!r.SearchActive && !r.Mantling && !r.Aiming && route.Count>1 &&
                (route[0]-r.Destination).sqrMagnitude>7 && !r.AtExit;
            arrowLine.gameObject.SetActive(draw);
            if(!draw)return;
            directionLight.color=r.PathColor;
            int n=0;
            float spacing=r.Returning?2.5f:1.9f;
            float next=2.7f+Mathf.Repeat(r.Clock*1.5f,spacing);
            for(int i=1;i<route.Count && n<chevrons.Count;i++)
            {
                Vector3 delta=route[i]-route[i-1];
                float length=delta.magnitude;
                if(length<.001f)continue;
                var dir=delta/length;
                while(next<length && n<chevrons.Count)
                {
                    var at=route[i-1]+dir*next;
                    if((at-r.Destination).sqrMagnitude>1.6f)
                    {
                        var t=chevrons[n++];t.gameObject.SetActive(true);
                        t.localPosition=at+Vector3.up*.064f;
                        t.localRotation=Quaternion.LookRotation(dir);
                        t.localScale=Vector3.one*Mathf.Lerp(.84f,1.3f,n/10f);
                    }
                    next+=spacing;
                }
                next-=length;
            }
            while(n<chevrons.Count)chevrons[n++].gameObject.SetActive(false);
        }
    }
}
