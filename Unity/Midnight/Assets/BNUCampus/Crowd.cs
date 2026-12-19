using UnityEngine;
using System.Collections.Generic;
using static Bnu.Campus;

namespace Bnu
{
    public sealed partial class CampusGame
    {
        sealed class Walker {
            public GameObject body;
            public Transform left,right;
            public Vector3 pos,home;
            public bool student,monster,warden;
            public Rank rank;
            public int room,point,id,health=100,style;
            public bool rooted;
            public bool patrol,back,library;
            public Vector3 other;
            public float size=1,stride;
            public Walker next;
            public float phase,speed,frozenUntil,birth;
            public List<Vector3> road;
            public bool HasRoute=>road!=null;
            public string Title=>monster?"夜行兽":student?"学生":warden?"楼管":rank==Rank.Monitor?"班委":rank==Rank.Assistant?"助教":"班主任";
        }
        Material eyes;
        readonly List<Walker> crowd=new List<Walker>();
        public int CountEnemies()=>crowd.FindAll(a=>a.monster).Count;
        Walker SpawnWalker(Vector3 pos,Color coat,bool beast=false){
            var g=new GameObject(beast?"夜行兽":"校园行人");
            g.transform.SetParent(transform);g.transform.position=pos;
            var a=new Walker {id=++entityId,body=g,pos=pos,home=pos,phase=Random.Range(0,6.28f),birth=time,monster=beast};
            Color ink=new Color(.08f,.11f,.19f);
            Transform Part(PrimitiveType type,float x,float y,float z,float w,float h,float l,Color c)
                =>Map.Part(type,new Vector3(x,y,z),new Vector3(w,h,l),c,g.transform).transform;
            if(beast){
                Part(PrimitiveType.Sphere,0,.73f,0,1.06f,1.24f,1.45f,coat);
                Part(PrimitiveType.Sphere,0,1.15f,.42f,.95f,.86f,.85f,ink);
                foreach(int i in new[]{-1,1}){
                    Part(PrimitiveType.Cube,i*.3f,1.57f,.38f,.18f,.43f,.17f,coat).localRotation=Quaternion.Euler(0,0,-i*25);
                    var eye=Part(PrimitiveType.Sphere,i*.2f,1.2f,.81f,.2f,.145f,.12f,Color.yellow);
                    if(!eyes) {
                        var sh=Resources.Load<Shader>("BNUSolid")??Shader.Find("Standard");
                        eyes=new Material(sh);
                        eyes.color=Color.yellow;
                        eyes.EnableKeyword("_EMISSION");
                        eyes.SetColor("_EmissionColor",new Color(2f,.64f,.025f));
                    }
                    eye.GetComponent<Renderer>().sharedMaterial=eyes;
                }
            }else{
                Part(PrimitiveType.Capsule,0,1.03f,0,.52f,.44f,.4f,coat);
                Part(PrimitiveType.Sphere,0,1.59f,0,.41f,.47f,.42f,new Color(.87f,.63f,.47f));
                Part(PrimitiveType.Sphere,0,1.73f,-.04f,.45f,.28f,.43f,ink);
                Part(PrimitiveType.Cube,0,1.02f,-.21f,.42f,.59f,.23f,ink);
                foreach(int i in new[]{-1,1})
                    Part(PrimitiveType.Capsule,i*.295f,1,0,.155f,.31f,.16f,coat);
            }
            a.left=Part(PrimitiveType.Capsule,-.15f,.39f,0,.2f,.39f,.21f,ink);
            a.right=Part(PrimitiveType.Capsule,.15f,.39f,0,.2f,.39f,.21f,ink);
            crowd.Add(a);return a;
        }
        void RefreshCrowd(){
            int s=Match.Slot;
            if(previousSlot==s && NightStarted==Match.IsNight)return;
            for(int i=crowd.Count-1;i>=0;i--){
                if(crowd[i].monster||crowd[i].student||(crowd[i].patrol&&!Match.IsNight))continue;
                Destroy(crowd[i].body);crowd.RemoveAt(i);
            }
            if(previousSlot==-2 && !Match.IsNight)StreetPatrols();
            bool dismiss=previousSlot>=0 || Match.IsNight;
            previousSlot=s;NightStarted=Match.IsNight;
            for(int room=0;room<4;room++){
                var door=Doors[room];
                int n=Match.IsNight?1:s>=0 && Round.Strong(Match.Schedule[s,room])?4:2;
                for(int j=0;j<n;j++){
                    var a=SpawnWalker(door+P((j%2==0?1:-1)*(8+6*(j/2)),-4-5*(j/2)),
                        Match.IsNight?new Color(.65f,.24f,.82f):new Color(.9f,.22f,.14f));
                    a.warden=Match.IsNight;a.room=room;
                }
                if(!Match.IsNight){
                    var a=SpawnWalker(door+P(0,-18),new Color(.92f,.55f,.12f));
                    a.rank=room==2?Rank.Teacher:Rank.Assistant;a.room=room;
                }
                if(!dismiss)continue;
                StudentLoot(door,room);
                for(int j=0;j<3;j++){
                    Vector3 start=door+P(j*2-2,-1);
                    Vector3 target=Match.IsNight?P(98+j*3,202):Doors[(room+1+j%2)%4];
                    var route=Map.Route(start,target);
                    if(route.Count==0)continue;
                    var a=SpawnWalker(start,new Color(.16f,.61f,.75f));a.student=true;a.room=room;
                    a.speed=2.3f+j*.35f;a.road=route;
                }
            }
        }
        void TickCrowd(float dt){
            if(Match.IsNight){StreamPack();BinCrowd();}
            for(int i=crowd.Count-1;i>=0;i--){
                var a=crowd[i];
                if(a.monster&&a.health<=0){a.body.SetActive(false);a.road=null;a.next=null;reserve.Push(a);crowd.RemoveAt(i);continue;}
                if(a.frozenUntil>time){
                    // A rooted monitor can't move but can still grab at arm's length.
                    if(a.rooted)foreach(var p in players)
                        if(p.Walking&&p.grace<=0&&Vector3.Distance(a.pos,p.pos)<1.3f&&Map.Clear(a.pos,p.pos)){
                            p.study=0;p.round.Catch(a.rank);
                        }
                    continue;
                }
                Runner focus=null;float dist=13;
                foreach(var p in players){
                    float range=Vector3.Distance(a.pos,p.pos);
                    if(p.Walking&&p.grace<=0&&range<dist&&Map.Clear(a.pos,p.pos)){focus=p;dist=range;}
                }
                bool active=focus!=null;
                Vector3 target;float speed;
                if(a.HasRoute){
                    if(a.point>=a.road.Count){
                        if(a.monster){
                            Departed++;a.body.SetActive(false);a.road=null;a.next=null;reserve.Push(a);
                        }else{

                            Destroy(a.body);
                        }
                        crowd.RemoveAt(i);continue;
                    }
                    target=a.road[a.point];speed=a.speed;
                    if(Vector3.Distance(a.pos,target)<(a.monster?1.1f:.45f)){a.point++;continue;}
                }else{
                    if(a.patrol){
                        target=a.back?a.home:a.other;
                        if((a.pos-target).sqrMagnitude<.7f)a.back=!a.back;
                        speed=a.speed;
                    }else{
                        float angle=time*.41f+a.phase;
                        target=a.home+P(Mathf.Sin(angle)*6,Mathf.Cos(angle)*3);
                        speed=2.7f;
                    }
                    float sight=a.library?8:a.patrol?10:12;
                    if(active && dist<sight && Vector3.Distance(target,focus.pos)<(a.patrol?120:24)){
                        target=focus.pos;speed=4.65f+(int)a.rank*.65f;
                        if(dist<1.32f && !a.warden){focus.study=0;focus.round.Catch(a.rank);}
                    }
                }
                if(active && (a.monster||a.warden)&&dist<1.6f){
                    Damage(focus,a.monster?27:18);focus.grace=1.25f;
                }
                var v=a.monster ? SwarmVelocity(a,target-a.pos)*dt : Vector3.ClampMagnitude(target-a.pos,speed*dt);
                a.pos=Map.Slide(a.pos,v);
                if(a.monster){
                    float leap=Mathf.Max(0,Mathf.Sin(time*9+a.phase));
                    var t=a.body.transform;
                    t.position=a.pos+Vector3.up*(leap*leap*.38f*a.size);
                    if(v.sqrMagnitude>.00001f)t.rotation=Quaternion.Slerp(t.rotation,Quaternion.LookRotation(v)*Quaternion.Euler(9*leap,0,Mathf.Sin(time*6+a.phase)*8),dt*9);
                }else a.body.transform.position=a.pos;
                if(!a.monster && v.sqrMagnitude>.00001f)a.body.transform.rotation=Quaternion.LookRotation(v);
                float swing=32*Mathf.Sin(time*9+a.phase);
                a.left.localRotation=Quaternion.Euler(swing,0,0);
                a.right.localRotation=Quaternion.Euler(-swing,0,0);
            }
        }
    }
}
