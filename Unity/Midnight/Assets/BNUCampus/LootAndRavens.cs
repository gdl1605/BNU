using UnityEngine;
using System.Collections.Generic;
using static Bnu.Campus;

namespace Bnu
{
    public sealed partial class CampusGame
    {
        sealed class Loot {
            public GameObject view;
            public int id,value;
            public Item kind;
            public Vector3 pos;
        }
        readonly List<Loot> loot=new List<Loot>();
        int entityId;
        void Drop(Vector3 pos,Item item,int value,int id=-1){
            var view=new GameObject(Gear[(int)item]);
            view.transform.SetParent(transform);view.transform.position=pos+Vector3.up*.65f;
            void Piece(float x,float y,float z,float w,float h,float d,Color c){
                Map.Part(PrimitiveType.Cube,new Vector3(x,y,z),new Vector3(w,h,d),c,view.transform);
            }
            if(item==Item.Critter){
                if(Students.GetNaiwaVisual(value,out var nm,out var nmat)){
                    var model=new GameObject("MiniCritter");
                    model.transform.SetParent(view.transform,false);
                    model.transform.localPosition=new Vector3(0,-.18f,0);
                    model.transform.localScale=Vector3.one*(value==2?0.36f:0.32f);
                    model.AddComponent<MeshFilter>().sharedMesh=nm;
                    model.AddComponent<MeshRenderer>().sharedMaterial=nmat;
                }else{
                    Piece(0,0,0,.28f,.24f,.34f,Gold);
                }
                Map.Part(PrimitiveType.Cylinder,new Vector3(0,-.26f,0),new Vector3(.56f,.022f,.56f),Gold,view.transform);
            }else if(item==Item.Paper||item==Item.Card){
                bool card=item==Item.Card;
                Piece(0,0,0,.42f,card?.28f:.53f,.016f,Paper);
                Piece(0,card?.09f:.20f,0,.42f,.064f,.02f,card?PubgTeal:Ocean);
                if(card)Piece(-.115f,-.034f,0,.12f,.135f,.026f,Ocean);
                for(int j=0;j<(card?3:5);j++)Piece(card?.078f:0,(card?.01f:.094f)-j*(card?.049f:.069f),0,card?.18f:.335f,.018f,.024f,j%2==0?Ocean:Coral);
            }else if(item==Item.Book){
                Piece(0,0,0,.38f,.48f,.076f,Paper);
                Piece(0,0,.045f,.41f,.50f,.017f,Danger);
                Piece(0,0,-.045f,.41f,.50f,.017f,Danger);
                Piece(-.186f,0,0,.047f,.50f,.119f,Ocean);
                Piece(.022f,.116f,0,.20f,.052f,.116f,Gold);
            }else{
                bool pen=item==Item.Pen;
                Piece(0,0,0,.064f,pen?.62f:.29f,.064f,pen?ZoneBlue:White);
                Piece(0,pen?.21f:.07f,0,.077f,pen?.20f:.045f,.077f,pen?Ocean:Gold);
                if(pen)Piece(0,-.34f,0,.035f,.06f,.035f,Ocean);
            }
            view.transform.localRotation=Quaternion.Euler(-7,24,10);
            loot.Add(new Loot{id=id<0?++entityId:id,kind=item,value=value,view=view,pos=pos});
        }
        void RemoveLoot(int i){Destroy(loot[i].view);loot.RemoveAt(i);}
        void StudentLoot(Vector3 door,int room){
            // Three students per flow; at least one paper and one pen, plus 80% paper rolls.
            Drop(door+P(-2,-3),Item.Paper,room);
            Drop(door+P(2,-3),Item.Pen,0);
            for(int i=0;i<2;i++)if(Random.value<.8f)Drop(door+P(i*4-2,-6),Item.Paper,room);
        }
        bool Pickup(Runner p,bool use){
            float best=3.5f;int idx=-1;
            for(int i=0;i<loot.Count;i++){
                var it=loot[i];
                if(it.kind==Item.Card && !players.Exists(q=>q.team==p.team&&q.id==it.value&&q.rescuable))continue;
                if(it.kind==Item.Paper&&p.round.Papers.Contains(it.value)||it.kind==Item.Pen&&p.pen)continue;
                float d=Vector3.Distance(p.pos,it.pos);if(d<best){best=d;idx=i;}
            }
            if(idx<0)return false;
            var l=loot[idx];
            string itemLabel=l.kind==Item.Critter?(Students.CritterNames[Mathf.Clamp(l.value,0,3)]+" 模型"):Gear[(int)l.kind];
            p.prompt="[E]  拾取"+itemLabel;
            if(use){
                switch(l.kind){
                    case Item.Paper:p.round.Papers.Add(l.value);break;
                    case Item.Pen:p.pen=true;p.weapon=Item.Pen;break;
                    case Item.Book:p.bookOwned=true;p.weapon=Item.Book;break;
                    case Item.Chalk:p.ammo+=l.value;p.weapon=Item.Chalk;break;
                    case Item.Card:p.cards.Add(l.value);break;
                    case Item.Critter:
                        p.critterKind=Mathf.Clamp(l.value,0,3);
                        p.critterMag=Runner.CritterMagCap(p.critterKind);
                        p.critterReload=0f;
                        p.weapon=Item.Critter;
                        break;
                }
                string cTip=p.critterKind==2?"右键双耳瞄准  左键连射  R 挤压换弹":p.critterKind==3?"3发散射喷子  右键瞄准  R 拽尾弹耳换弹":"右键瞄准  左键连射  R 弹脑袋瓜换弹";
                p.Tell(l.kind==Item.Critter?("已拾取 "+itemLabel+"  ·  "+cTip):("已拾取 "+itemLabel),l.kind==Item.Critter?3.5f:2.5f);
                RemoveLoot(idx);p.prompt="";
            }
            return true;
        }
        sealed class Raven {
            public int id;
            public float age;
            public Vector3 target;
            public GameObject bird,mark;
            public Transform[] wing=new Transform[2];
        }
        readonly List<Raven> birds=new List<Raven>();
        float birdWait;
        void Fly(Vector3 target,int id=-1){
            var b=new Raven{target=target,id=id<0?++entityId:id};
            var ink=new Color(.035f,.04f,.08f);
            b.bird=Map.Part(PrimitiveType.Sphere,target,new Vector3(1,.54f,.64f),ink);
            for(int j=0;j<2;j++){
                var wing=new GameObject("Wing").transform;wing.SetParent(b.bird.transform,false);
                Map.Part(PrimitiveType.Cube,new Vector3(0,0,j==0?1:-1),new Vector3(.5f,.09f,2),ink,wing);
                b.wing[j]=wing;
            }
            Map.Part(PrimitiveType.Sphere,new Vector3(.39f,.24f,0),Vector3.one*.64f,ink,b.bird.transform);
            Map.Part(PrimitiveType.Cube,new Vector3(.74f,.19f,0),new Vector3(.28f,.16f,.2f),Gold,b.bird.transform);
            b.mark=Map.Part(PrimitiveType.Sphere,target,Vector3.one*.32f,White);
            birds.Add(b);PoseBird(b);
        }
        void PoseBird(Raven b){
            float t=b.age;
            b.bird.transform.position=b.target+new Vector3((t-1.5f)*8,7+Mathf.Sin(t*3)*.35f,0);
            for(int i=0;i<2;i++)b.wing[i].localRotation=Quaternion.Euler((i==0?1:-1)*Mathf.Sin(t*11)*38,0,0);
            b.mark.SetActive(t>=1.5f&&t<2.65f);
            b.mark.transform.position=b.target+Vector3.up*Mathf.Max(.05f,6.8f-5.1f*(t-1.5f)*(t-1.5f));
        }
        void RemoveBird(int i){Destroy(birds[i].bird);Destroy(birds[i].mark);birds.RemoveAt(i);}
        void TickBirds(float dt){
            birdWait-=dt;
            foreach(var p in players){
                if(!p.Walking||p.redeemed||p.stained||Mathf.Abs(p.pos.x+728)>10||birdWait>0)continue;
                var heading=Quaternion.Euler(0,p.yaw,0)*Vector3.ClampMagnitude(P(p.input.x,p.input.z),1);
                var aim=p.pos+heading*(p.input.Has(Command.Run)?21:12);
                aim.x=Mathf.Clamp(aim.x,-737,-719);aim.z=Mathf.Clamp(aim.z,-38,364);
                Fly(aim+P(Random.Range(-1.8f,1.8f),Random.Range(-1.8f,1.8f)));
                birdWait=Random.Range(5f,9f);p.Tell("杏坛路   /   头顶传来鸦鸣",2.3f);
            }
            for(int i=birds.Count-1;i>=0;i--){
                var b=birds[i];float prev=b.age;b.age+=dt;PoseBird(b);
                if(prev<2.51f&&b.age>=2.51f){
                    foreach(var p in players)if(p.Walking&&!p.redeemed&&!p.stained&&Vector3.Distance(b.target,p.pos)<1.6f){
                        p.stained=true;p.Tell("被鸟粪淋到！去教三楼按 E 领取咖啡和书",6);
                    }
                }
                if(b.age>4)RemoveBird(i);
            }
        }
        void Claim(Runner p){
            if(!p.stained||p.redeemed)return;
            p.stained=false;p.redeemed=p.cup=p.bookOwned=true;p.weapon=Item.Book;
            p.Tell("领取成功  /  C 喝咖啡   书：左键近战，右键投掷",5);
        }
    }
}
