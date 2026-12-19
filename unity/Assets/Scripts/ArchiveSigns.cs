using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        const string ArchiveGold="#c9ac69",ArchiveRecess="#263c40";

        // Original monoline Chinese characters. Every stroke has real depth and shares the static batches.
        void ArchiveStroke(Transform root,Vector2 a,Vector2 b,Vector2 origin,float size,float width,float depth,string tint)
        {
            a=new Vector2(a.x*size*.88f,a.y*size)+origin;
            b=new Vector2(b.x*size*.88f,b.y*size)+origin;
            var delta=b-a;
            var p=(a+b)*.5f;
            var piece=Part(root,new Vector3(p.x,p.y,depth),new Vector3(delta.magnitude+width,width,.018f),tint);
            piece.transform.localRotation=Quaternion.Euler(0,0,Mathf.Atan2(delta.y,delta.x)*Mathf.Rad2Deg);
        }

        void ArchiveGlyph(Transform root,char glyph,Vector2 origin,float size,string tint=ArchiveGold,float depth=-.055f)
        {
            float pen=size*.049f;
            void L(float x,float y,float u,float v)=>ArchiveStroke(root,new Vector2(x,y),new Vector2(u,v),origin,size,pen,depth,tint);
            void Box(float x,float y,float w,float h)
                {L(x,y,x+w,y);L(x,y,x,y+h);L(x+w,y,x+w,y+h);L(x,y+h,x+w,y+h);}
            void Wood(float mid,float left,float right,float top,float bottom)
            {
                float y=bottom+(top-bottom)*.65f;
                L(mid,top,mid,bottom);L(left,y,right,y);
                L(mid,y,left,bottom+(top-bottom)*.2f);L(mid,y-.08f,right,bottom+(top-bottom)*.23f);
            }
            void Roof(float left,float right,float y)
                {L((left+right)*.5f-.018f,y+.16f,(left+right)*.5f+.015f,y+.09f);L(left,y,left-.026f,y-.12f);L(left,y,right,y);L(right,y,right-.028f,y-.115f);}
            switch(glyph)
            {
                case '校':
                    Wood(-.31f,-.49f,-.10f,.97f,.05f);
                    L(.22f,.96f,.26f,.87f);L(.00f,.78f,.47f,.78f);
                    L(.15f,.68f,.01f,.52f);L(.32f,.68f,.47f,.53f);
                    L(.10f,.48f,.24f,.27f);L(.24f,.27f,.47f,.07f);
                    L(.37f,.49f,.25f,.25f);L(.25f,.25f,.01f,.06f);
                    break;
                case '史':
                    Box(-.34f,.43f,.69f,.36f);L(.01f,.98f,.01f,.40f);
                    L(.01f,.40f,-.08f,.23f);L(-.08f,.23f,-.39f,.04f);
                    L(-.24f,.31f,.01f,.14f);L(.01f,.14f,.43f,.04f);
                    break;
                case '档':
                    Wood(-.31f,-.49f,-.11f,.97f,.05f);
                    L(.05f,.92f,.15f,.77f);L(.25f,.98f,.25f,.66f);L(.45f,.93f,.36f,.77f);
                    L(.02f,.63f,.45f,.63f);L(.45f,.63f,.45f,.12f);
                    L(.04f,.38f,.45f,.38f);L(.02f,.12f,.45f,.12f);
                    break;
                case '案':
                    Roof(-.39f,.40f,.82f);
                    L(-.05f,.78f,-.22f,.57f);L(-.22f,.57f,.26f,.44f);
                    L(.22f,.72f,.10f,.57f);L(.10f,.57f,-.30f,.43f);L(-.38f,.66f,.38f,.66f);
                    L(-.42f,.32f,.43f,.32f);L(0,.47f,0,.02f);
                    L(-.03f,.32f,-.42f,.06f);L(.03f,.32f,.44f,.07f);
                    break;
                case '馆':
                    L(-.30f,.97f,-.48f,.68f);L(-.35f,.78f,-.14f,.78f);L(-.14f,.78f,-.23f,.65f);
                    L(-.31f,.63f,-.31f,.09f);L(-.31f,.09f,-.13f,.22f);
                    Roof(-.02f,.45f,.82f);Box(.045f,.44f,.35f,.22f);Box(.045f,.09f,.39f,.21f);L(.045f,.44f,.045f,.09f);
                    break;
                case '修':
                    L(-.31f,.98f,-.49f,.63f);L(-.39f,.78f,-.39f,.04f);L(-.17f,.84f,-.17f,.23f);
                    L(.12f,.98f,-.02f,.74f);L(.02f,.80f,.41f,.80f);
                    L(.33f,.80f,.13f,.61f);L(.13f,.61f,-.02f,.52f);
                    L(.03f,.73f,.21f,.57f);L(.21f,.57f,.47f,.48f);
                    L(.32f,.49f,.02f,.34f);L(.36f,.32f,.01f,.16f);L(.42f,.16f,.01f,.01f);
                    break;
                case '复':
                    L(-.17f,.99f,-.39f,.77f);L(-.23f,.87f,.37f,.87f);
                    Box(-.26f,.42f,.56f,.31f);L(-.25f,.57f,.29f,.57f);
                    L(-.13f,.41f,-.38f,.24f);L(-.21f,.32f,.27f,.32f);
                    L(.27f,.32f,.07f,.13f);L(.07f,.13f,-.39f,.02f);
                    L(-.21f,.25f,.03f,.11f);L(.03f,.11f,.44f,.02f);
                    break;
                case '记':
                    L(-.43f,.97f,-.30f,.84f);L(-.47f,.67f,-.28f,.67f);L(-.28f,.67f,-.28f,.12f);L(-.28f,.12f,-.10f,.27f);
                    L(-.01f,.85f,.40f,.85f);L(.40f,.85f,.40f,.52f);L(.40f,.52f,.02f,.52f);L(.02f,.52f,.02f,.13f);L(.02f,.13f,.39f,.13f);L(.39f,.13f,.45f,.28f);
                    break;
                case '录':
                    L(-.32f,.89f,.33f,.89f);L(.33f,.89f,.33f,.54f);L(-.29f,.72f,.32f,.72f);L(-.43f,.54f,.44f,.54f);
                    L(.01f,.54f,.01f,.04f);L(.01f,.04f,-.11f,.10f);
                    L(-.35f,.40f,-.19f,.26f);L(-.05f,.30f,-.43f,.10f);
                    L(.36f,.41f,.19f,.26f);L(.09f,.31f,.42f,.08f);
                    break;
                case '入':L(-.14f,.91f,.05f,.49f);L(.05f,.49f,.40f,.08f);L(.03f,.61f,-.38f,.08f);break;
                case '出':
                    L(0,.97f,0,.09f);L(-.31f,.83f,-.31f,.52f);L(-.31f,.52f,.31f,.52f);L(.31f,.52f,.31f,.84f);
                    L(-.39f,.34f,-.39f,.09f);L(-.39f,.09f,.39f,.09f);L(.39f,.09f,.39f,.35f);break;
                case '口':Box(-.34f,.12f,.68f,.72f);break;
            }
        }
        void ArchiveWords(Transform root,string text,Vector2 center,float size,float gap=1.18f,float depth=-.055f)
        {
            float step=size*gap;
            for(int i=0;i<text.Length;i++)ArchiveGlyph(root,text[i],center+new Vector2((i-(text.Length-1)*.5f)*step,-size*.5f),size,ArchiveGold,depth);
        }
        void ArchiveCrest(Transform root,Vector2 center,float size,float depth=-.056f)
        {
            void Line(float x,float y,float u,float v)=>ArchiveStroke(root,new Vector2(x,y),new Vector2(u,v),center,size,size*.042f,depth,ArchiveGold);
            Line(-.41f,-.34f,-.41f,.32f);Line(-.41f,.32f,-.08f,.23f);Line(-.08f,.23f,0,.15f);
            Line(.41f,-.34f,.41f,.32f);Line(.41f,.32f,.08f,.23f);Line(.08f,.23f,0,.15f);
            Line(-.41f,-.34f,-.07f,-.40f);Line(-.07f,-.40f,0,-.34f);Line(.41f,-.34f,.07f,-.40f);Line(.07f,-.40f,0,-.34f);
            Line(0,.15f,0,-.34f);
            for(int i=0;i<3;i++){float y=.08f-i*.12f;Line(-.31f,y,-.11f,y-.045f);Line(.31f,y,.11f,y-.045f);}
        }
        void ArchivePlaque(Transform root,Vector3 position,Quaternion facing,string direction)
        {
            var plaque=Group(root,"校史档案馆 · 铸铜铭牌");plaque.localPosition=position;plaque.localRotation=facing;
            Part(plaque,Vector3.zero,new Vector3(4.8f,.66f,.075f),ArchiveRecess);
            Part(plaque,new Vector3(0,.315f,-.042f),new Vector3(4.72f,.015f,.012f),ArchiveGold);
            Part(plaque,new Vector3(0,-.315f,-.042f),new Vector3(4.72f,.015f,.012f),ArchiveGold);
            foreach(int side in new[]{-1,1})
                Part(plaque,new Vector3(side*2.36f,0,-.042f),new Vector3(.015f,.63f,.012f),ArchiveGold);
            foreach(int side in new[]{-1,1})
            {
                Part(plaque,new Vector3(side*1.65f,.16f,.40f),new Vector3(.074f,.075f,.79f),ArchiveRecess);
                Part(plaque,new Vector3(side*1.65f,-.23f,.40f),new Vector3(.074f,.075f,.79f),ArchiveRecess);
            }
            ArchiveCrest(plaque,new Vector2(-1.99f,0),.43f);
            ArchiveWords(plaque,"校史档案馆",new Vector2(.06f,0),.48f);
            // Flush entrance/exit marker lies above the 3.15 metre clear opening.
            Part(plaque,new Vector3(0,-.42f,.015f),new Vector3(.77f,.17f,.036f),ArchiveRecess);
            ArchiveWords(plaque,direction,new Vector2(-.06f,-.42f),.115f,1.28f,-.012f);
            float way=direction=="入口"?-1:1;
            var arrow=new Vector2(.27f,-.42f);
            ArchiveStroke(plaque,new Vector2(0,-.11f),new Vector2(0,.11f),arrow,.35f,.013f,-.014f,ArchiveGold);
            ArchiveStroke(plaque,new Vector2(0,.11f*way),new Vector2(-.09f,.025f*way),arrow,.35f,.013f,-.014f,ArchiveGold);
            ArchiveStroke(plaque,new Vector2(0,.11f*way),new Vector2(.09f,.025f*way),arrow,.35f,.013f,-.014f,ArchiveGold);
        }

        // Call before Bake. All strokes are opaque, depth-tested geometry.
        void ArchiveSigns(Transform root)
        {
            ArchivePlaque(root,new Vector3(-6.94f,3.695f,0),Quaternion.Euler(0,90,0),"入口");
            ArchivePlaque(root,new Vector3(0,3.695f,6.94f),Quaternion.Euler(0,180,0),"出口");
            var exit=Group(root,"北门 · 室内出口指引");exit.localPosition=new Vector3(0,3.58f,5.78f);
            Part(exit,Vector3.zero,new Vector3(1.34f,.33f,.038f),ArchiveRecess);
            ArchiveWords(exit,"出口",new Vector2(-.1f,0),.215f,1.25f,-.033f);
            ArchiveStroke(exit,new Vector2(0,-.11f),new Vector2(0,.13f),new Vector2(.44f,-.015f),.65f,.018f,-.034f,ArchiveGold);
            ArchiveStroke(exit,new Vector2(0,.13f),new Vector2(-.08f,.045f),new Vector2(.44f,-.015f),.65f,.018f,-.034f,ArchiveGold);
            ArchiveStroke(exit,new Vector2(0,.13f),new Vector2(.08f,.045f),new Vector2(.44f,-.015f),.65f,.018f,-.034f,ArchiveGold);
            var bench=Group(root,"工作台 · 档案修复");bench.localPosition=new Vector3(-3.4f,.945f,2.873f);
            ArchiveWords(bench,"档案修复",Vector2.zero,.112f,1.18f,-.012f);
            ArchiveCrest(bench,new Vector2(-.33f,0),.11f,-.013f);
            var record=Group(root,"记录板 · 校史记录");record.localPosition=new Vector3(-5.75f,2.61f,3.75f);record.localRotation=Quaternion.Euler(0,-90,0);
            ArchiveWords(record,"校史记录",Vector2.zero,.137f,1.22f,-.017f);
        }
    }
}
