using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // Original stroke lettering, rendered as shallow paint and a physical LED dot matrix.
        Vector4[] ShuttleLetter(char glyph)
        {
            switch(glyph)
            {
                case '京':return new[]{
                    new Vector4(-.035f,.98f,.035f,.89f),new Vector4(-.47f,.80f,.47f,.80f),
                    new Vector4(-.31f,.64f,.31f,.64f),new Vector4(-.31f,.64f,-.31f,.40f),
                    new Vector4(.31f,.64f,.31f,.40f),new Vector4(-.31f,.40f,.31f,.40f),
                    new Vector4(0,.40f,0,.04f),new Vector4(0,.04f,-.10f,.09f),
                    new Vector4(-.19f,.27f,-.42f,.06f),new Vector4(.18f,.27f,.42f,.06f)};
                case '师':return new[]{
                    new Vector4(-.41f,.83f,-.41f,.35f),new Vector4(-.24f,.98f,-.24f,.34f),
                    new Vector4(-.24f,.34f,-.31f,.15f),new Vector4(-.31f,.15f,-.46f,.03f),
                    new Vector4(-.02f,.84f,.47f,.84f),new Vector4(.23f,.84f,.23f,.03f),
                    new Vector4(-.02f,.62f,.46f,.62f),new Vector4(-.02f,.62f,-.02f,.17f),
                    new Vector4(.46f,.62f,.46f,.17f),new Vector4(.46f,.17f,.37f,.20f)};
                case '校':return new[]{
                    new Vector4(-.31f,.97f,-.31f,.04f),new Vector4(-.49f,.65f,-.10f,.65f),
                    new Vector4(-.31f,.65f,-.49f,.22f),new Vector4(-.29f,.49f,-.10f,.27f),
                    new Vector4(.22f,.96f,.26f,.86f),new Vector4(.01f,.77f,.48f,.77f),
                    new Vector4(.15f,.67f,.01f,.51f),new Vector4(.32f,.67f,.48f,.52f),
                    new Vector4(.10f,.48f,.24f,.26f),new Vector4(.24f,.26f,.48f,.05f),
                    new Vector4(.38f,.49f,.25f,.25f),new Vector4(.25f,.25f,.01f,.05f)};
                default:return new[]{
                    new Vector4(-.43f,.78f,.43f,.78f),new Vector4(.02f,.98f,-.29f,.46f),
                    new Vector4(-.29f,.46f,.37f,.46f),new Vector4(-.47f,.24f,.48f,.24f),
                    new Vector4(.05f,.66f,.05f,.03f)};
            }
        }
        void ShuttleSignStroke(Transform parent,Vector2 a,Vector2 b,float thickness,string tint,bool led=false,float depth=0)
        {
            var d=b-a;var p=(a+b)*.5f;
            Part(parent,new Vector3(p.x,p.y,depth),new Vector3(d.magnitude+thickness*.38f,thickness,led?.004f:.002f),tint,led)
                .transform.localRotation=Quaternion.Euler(0,0,Mathf.Atan2(d.y,d.x)*Mathf.Rad2Deg);
        }
        void ShuttlePaintText(Transform parent,string words,Vector2 center,float size,string tint)
        {
            for(int i=0;i<words.Length;i++)
            {
                Vector2 origin=center+new Vector2((i-(words.Length-1)*.5f)*size*1.13f,-size*.5f);
                foreach(var line in ShuttleLetter(words[i]))
                {
                    var a=origin+new Vector2(line.x*size*.88f,line.y*size);
                    var b=origin+new Vector2(line.z*size*.88f,line.w*size);
                    ShuttleSignStroke(parent,a,b,size*.045f,tint);
                }
            }
        }
        void ShuttleLedLetter(Transform parent,char glyph,Vector2 center,float size)
        {
            var strokes=ShuttleLetter(glyph);
            const int rows=15,columns=15;
            for(int row=0;row<rows;row++)for(int column=0;column<columns;column++)
            {
                var p=new Vector2(-.48f+column*.96f/(columns-1),.04f+row*.94f/(rows-1));
                bool on=false;
                foreach(var line in strokes)
                {
                    var a=new Vector2(line.x,line.y);var b=new Vector2(line.z,line.w);var d=b-a;
                    var closest=a+d*Mathf.Clamp01(Vector2.Dot(p-a,d)/d.sqrMagnitude);
                    if((p-closest).sqrMagnitude<.0015f){on=true;break;}
                }
                if(!on)continue;
                var q=center+new Vector2(p.x*size*.88f,(p.y-.5f)*size);
                Part(parent,new Vector3(q.x,q.y,-.004f),new Vector3(size*.034f,size*.039f,.004f),"#f4a448",true);
            }
        }
        void ShuttleNumber(Transform parent,Vector2 center,float height,string tint,bool led=false)
        {
            // Route 16 uses restrained squared numerals with open counters.
            void L(float x,float y,float u,float v)=>ShuttleSignStroke(parent,
                center+new Vector2(x*height,y*height),center+new Vector2(u*height,v*height),height*.075f,tint,led);
            L(-.45f,-.47f,-.45f,.47f);L(-.61f,.31f,-.45f,.47f);L(-.61f,-.47f,-.29f,-.47f);
            L(.53f,.44f,.26f,.47f);L(.26f,.47f,.10f,.26f);L(.10f,.26f,.10f,-.28f);
            L(.10f,-.28f,.24f,-.47f);L(.24f,-.47f,.51f,-.47f);L(.51f,-.47f,.64f,-.29f);
            L(.64f,-.29f,.64f,-.05f);L(.64f,-.05f,.51f,.10f);L(.51f,.10f,.11f,.10f);
        }
        void ShuttleCampusMark(Transform parent,Vector2 center,float size,string tint)
        {
            void L(float x,float y,float u,float v)=>ShuttleSignStroke(parent,center+new Vector2(x,y)*size,
                center+new Vector2(u,v)*size,size*.044f,tint);
            // Open book and a small pitched university roof form an original campus device.
            L(-.44f,.18f,0,.43f);L(0,.43f,.44f,.18f);
            L(-.40f,.08f,-.40f,-.34f);L(-.40f,-.34f,0,-.43f);L(0,-.43f,.40f,-.34f);L(.40f,-.34f,.40f,.08f);
            L(-.40f,.08f,0,-.01f);L(0,-.01f,.40f,.08f);L(0,-.01f,0,-.43f);
            L(-.28f,-.08f,-.10f,-.12f);L(.28f,-.08f,.10f,-.12f);
            L(-.28f,-.21f,-.10f,-.25f);L(.28f,-.21f,.10f,-.25f);
        }
        // Bake this opaque sign group with the bus shell before moving the completed vehicle.
        void ShuttleSigns(Transform root)
        {
            var front=Group(root,"车头 · 橙色点阵校车");
            front.localPosition=new Vector3(0,2.9f,4.216f);front.localRotation=Quaternion.Euler(0,180,0);
            ShuttleLedLetter(front,'校',new Vector2(-.105f,0),.194f);
            ShuttleLedLetter(front,'车',new Vector2(.135f,0),.194f);
            ShuttleNumber(front,new Vector2(-.66f,0),.155f,"#e8a349",true);
            foreach(int side in new[]{-1,1})
            {
                var waist=Group(root,"车腰 · 京师校车");
                waist.localPosition=new Vector3(side*1.183f,1.264f,-.46f);
                waist.localRotation=Quaternion.Euler(0,side<0?90:-90,0);
                ShuttlePaintText(waist,"京师校车",Vector2.zero,.133f,"#e4eee7");
                var fleet=Group(root,"车队编号 · 16");
                fleet.localPosition=new Vector3(side*1.1725f,.941f,-1.55f);
                fleet.localRotation=waist.localRotation;
                ShuttleNumber(fleet,Vector2.zero,.195f,"#214f76");
                var crest=Group(root,"校园标 · 展卷与屋檐");
                crest.localPosition=new Vector3(side*1.1725f,.968f,-.36f);crest.localRotation=waist.localRotation;
                ShuttleCampusMark(crest,Vector2.zero,.205f,"#214f76");
            }
            foreach(int end in new[]{-1,1})
            {
                var plate=Group(root,"校车牌照 · 16");
                plate.localPosition=new Vector3(0,end==1?.453f:.557f,end*4.231f);
                plate.localRotation=Quaternion.Euler(0,end==1?180:0,0);
                ShuttleNumber(plate,Vector2.zero,.075f,end==1?"#eff7ef":"#173947");
            }
            var badge=Group(root,"车头校园标");badge.localPosition=new Vector3(0,1.014f,4.231f);badge.localRotation=Quaternion.Euler(0,180,0);
            ShuttleCampusMark(badge,Vector2.zero,.050f,"#c8d8d1");
        }
    }
}
