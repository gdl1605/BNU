using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed class DuelView : WorldKit
    {
        const string Blue="#46ebfc", Red="#ff7339", Gold="#ffda63", Deck="#263642";
        static string Team(int i)=>i==0?Blue:i==1?Red:Gold;
        readonly Transform root, pickup;
        readonly Camera camera;
        readonly Transform[] pilots=new Transform[2], fans=new Transform[8], pointers=new Transform[2], guards=new Transform[2];
        readonly List<Transform> pulses=new List<Transform>();
        readonly Renderer[] hulls=new Renderer[2];
        readonly Transform[] boost=new Transform[2];
        static Vector3 At(Vector2 pos,float y)=>new Vector3(pos.x,y,pos.y);

        public DuelView(Camera cam,Duel duel)
        {
            root=Group(null,"木铎竞技场");
            camera=cam;
            camera.orthographic=true;
            camera.transform.rotation=Quaternion.Euler(61,0,0);
            camera.transform.position=Vector3.up*.7f-camera.transform.forward*42;
            camera.backgroundColor=ColorOf("#06141e");
            RenderSettings.fog=false;
            var arena=Group(root,"竞技台");
            Build(arena);
            Bake(arena);
            for(int i=0;i<2;i++) pilots[i]=Fighter(i);
            pickup=Group(root,"超频核心");
            Part(pickup,Vector3.up,new Vector3(.82f,.82f,.82f),Gold,true).transform.localRotation=Quaternion.Euler(45,0,35);
            for(int s=-1;s<=1;s+=2)
                Part(pickup,new Vector3(s*.72f,1,0),new Vector3(.11f,.90f,.13f),Paper,true).transform.localRotation=Quaternion.Euler(0,0,-32*s);
            Ring(pickup,new Vector3(0,.1f,0),1.24f,Gold,12,.085f);
            duel.Sparks=(pos,tint,count)=>Fragments(root,At(pos,.92f),Team(tint),count);
            Frame(duel,0);
        }

        void Build(Transform t)
        {
            Part(t,new Vector3(0,-.48f,0),new Vector3(36,.8f,21),Ink);
            Part(t,new Vector3(0,-.115f,0),new Vector3(32,.22f,17),"#233441",false,PrimitiveType.Cube,3);
            Part(t,new Vector3(0,.003f,0),new Vector3(.04f,.01f,16.5f),"#577077",true);
            Ring(t,Vector3.up*.035f,1.84f,"#618083",32,.048f);
            for(int side=-1;side<=1;side+=2)
            {
                string tint=side==1?Red:Blue;
                Ring(t,new Vector3(12.8f*side,.024f,0),1.86f,tint,20,.09f);
                for(int lane=-1;lane<=1;lane+=2)
                {
                    Part(t,new Vector3(8*side,.10f,8.6f*lane),new Vector3(15.9f,.18f,.18f),tint,true);
                    Part(t,new Vector3(8*side,.035f,8.05f*lane),new Vector3(15.85f,.04f,.056f),tint,true);
                    for(int j=0;j<8;j++)
                    {
                        Part(t,new Vector3((j*2+1)*side,.3f,9*lane),new Vector3(1.95f,.69f,.72f),j%2==0?Deck:Ink);
                        Part(t,new Vector3((j*2+1)*side,.68f,9*lane),new Vector3(j%4==0?1.4f:.66f,.05f,.14f),tint,true);
                    }
                    Part(t,new Vector3(15.8f*side,.62f,8.8f*lane),new Vector3(1.65f,1.62f,1.5f),Ink);
                    Part(t,new Vector3(15.8f*side,1.36f,8.8f*lane),new Vector3(1.69f,.23f,1.55f),tint,true);
                    // Slanted directional marks at the edge of each spawn bay.
                    for(int j=0;j<3;j++)
                        Part(t,new Vector3((12.8f+j*.47f)*side,.036f,5.7f*lane),new Vector3(.16f,.05f,1.18f),tint,true)
                            .transform.localRotation=Quaternion.Euler(0,side*lane*32,0);
                }
                Part(t,new Vector3(16.35f*side,.35f,0),new Vector3(.6f,.94f,17),Deck);
                Part(t,new Vector3(16.02f*side,.84f,0),new Vector3(.12f,.11f,17),tint,true);
                for(int j=-5;j<=5;j++)
                    Part(t,new Vector3(16.38f*side,.87f,j*1.35f),new Vector3(.55f,.10f,.19f),tint,true);
                for(int j=0;j<12;j++)
                {
                    float h=1.25f+Mathf.Sin(j*44)*1.3f;
                    var p=new Vector3((1+j*1.76f)*side,h*.5f,12.7f);
                    Part(t,p,new Vector3(1.68f,h,3.8f),Ink);
                    Part(t,p+new Vector3(0,h*.5f,-1.75f),new Vector3(.81f,.04f,.14f),j%3==2?tint:Steel,true);
                }
            }
            foreach(var rect in Duel.Walls)
            {
                float w=rect.width,d=rect.height;
                var c=At(rect.center,0);
                string tint=rect.center.x<0?Blue:rect.center.x>0?Red:"#c0dde7";
                Part(t,c+Vector3.up*.85f,new Vector3(w,1.68f,d),Ink);
                Part(t,c+Vector3.up*1.64f,new Vector3(w+.01f,.18f,d+.01f),Steel);
                Part(t,c+Vector3.up*1.28f,new Vector3(w+.045f,.12f,d+.045f),tint,true);
                Part(t,c+Vector3.up*1.75f,new Vector3(w-.28f,.1f,d-.28f),Deck);
                for(int j=-1;j<=1;j++)
                    Part(t,c+new Vector3(.35f*j,1.815f,0),new Vector3(.13f,.046f,.58f),Paper)
                        .transform.localRotation=Quaternion.Euler(0,31,0);
            }
        }

        Transform Fighter(int team)
        {
            var baseNode=Group(root,"P"+(team+1));
            Ring(baseNode,Vector3.up*.045f,1.125f,Team(team),16,.12f);
            guards[team]=Group(baseNode,"闪避");
            Ring(guards[team],Vector3.up*.15f,1.58f,"#ecfffa",12,.13f);
            boost[team]=Group(baseNode,"超频");
            Ring(boost[team],Vector3.up*.23f,1.33f,Gold,10,.16f);
            var hull=Group(baseNode,"机身");
            hulls[team]=Part(hull,Vector3.zero,new Vector3(1.25f,.53f,1.48f),Team(team),true).GetComponent<Renderer>();
            Part(hull,new Vector3(0,.3f,.15f),new Vector3(.85f,.41f,.95f),Ink);
            Part(hull,new Vector3(0,.53f,.16f),new Vector3(.42f,.13f,.65f),Team(team),true);
            Part(hull,new Vector3(0,.04f,1),new Vector3(.43f,.33f,.88f),Steel);
            Part(hull,new Vector3(0,.04f,1.42f),new Vector3(.29f,.2f,.085f),"#eaffff",true);
            for(int j=0;j<4;j++)
            {
                float s=j%2==0?1:-1,d=j<2?1:-1;
                var p=new Vector3(s*.84f,.08f,d*.66f);
                Part(hull,p*.72f,new Vector3(.79f,.17f,.27f),Ink).transform.localRotation=Quaternion.Euler(0,-s*d*39,0);
                Part(hull,p,new Vector3(.68f,.135f,.68f),Ink,false,PrimitiveType.Cylinder);
                Part(hull,p+Vector3.up*.12f,new Vector3(.55f,.03f,.55f),Team(team),true,PrimitiveType.Cylinder);
                fans[team*4+j]=Part(hull,p+Vector3.up*.168f,new Vector3(.61f,.04f,.125f),Paper).transform;
            }
            pointers[team]=hull;
            return baseNode;
        }

        public void Frame(Duel duel,float dt)
        {
            camera.orthographicSize=Mathf.Max(11.55f,19.3f/camera.aspect);
            for(int i=0;i<2;i++)
            {
                var p=duel.Players[i];
                pilots[i].localPosition=At(p.pos,0);
                pilots[i].gameObject.SetActive(p.hp>0);
                var hull=pointers[i];
                hull.localPosition=Vector3.up*(.92f+Mathf.Sin(duel.Clock*4+i)*.075f);
                hull.localRotation=Quaternion.LookRotation(At(duel.Players[1-i].pos-p.pos,0))*
                    Quaternion.Euler(p.ActiveDash?20:0,0,Mathf.Sin(duel.Clock*5)*3);
                hulls[i].sharedMaterial=Surface(p.hit>0?"#ffffff":Team(i),false);
                guards[i].gameObject.SetActive(p.ActiveDash);
                boost[i].gameObject.SetActive(p.power>0);
                boost[i].localRotation=Quaternion.Euler(0,duel.Clock*82,0);
                for (int j=0;j<4;j++) fans[i*4+j].localRotation=Quaternion.Euler(0,duel.Clock*950,0);
            }
            pickup.gameObject.SetActive(duel.CoreTime<=0);
            pickup.localPosition=At(duel.Core,.16f+.1f*Mathf.Sin(duel.Clock*4));
            pickup.localRotation=Quaternion.Euler(0,duel.Clock*100,0);
            while(pulses.Count<duel.Shots.Count)
                pulses.Add(Part(root,Vector3.zero,Vector3.one,Blue,true).transform);
            for(int i=0;i<pulses.Count;i++)
            {
                var t=pulses[i];
                t.gameObject.SetActive(i<duel.Shots.Count);
                if(i>=duel.Shots.Count) continue;
                var s=duel.Shots[i];
                t.localPosition=At(s.pos,.92f);
                t.localRotation=Quaternion.LookRotation(At(s.velocity,0));
                t.localScale=s.charged?new Vector3(.26f,.26f,1.6f):new Vector3(.17f,.17f,1.25f);
                t.GetComponent<Renderer>().sharedMaterial=Surface(s.charged?Gold:Team(s.team),false);
            }
            AnimateSparks(dt);
        }

        public void Dispose()
        {
            root.gameObject.SetActive(false);
            Object.Destroy(root.gameObject);
            camera.orthographic=false;
            RenderSettings.fog=true;
            ReleaseSurfaces();
        }
    }
}
