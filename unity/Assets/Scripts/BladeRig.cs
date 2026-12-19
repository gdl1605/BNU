using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Knife and hands use view-camera coordinates. The sharp perimeter is a shared edge
        // between two bevelled faces, with a separate central fuller and serrated spine.
        static readonly Vector3 bladeOrigin=new Vector3(.27f,-.12f,.60f);
        static readonly Vector3 bladeAxis=new Vector3(-.25f,.955f,.16f).normalized;
        static readonly Vector3 bladeAcross=new Vector3(.967f,.253f,0);

        static Vector3 BladePoint(float x,float y,float depth=0)
        {
            return bladeOrigin+bladeAcross*x+bladeAxis*y+Vector3.forward*depth;
        }

        void BladePanel()
        {
            Vector2[] outline={
                new Vector2(-.037f,0),new Vector2(-.047f,.082f),
                new Vector2(-.045f,.192f),new Vector2(-.036f,.286f),
                new Vector2(-.019f,.350f),new Vector2(.009f,.425f),
                new Vector2(.037f,.337f),new Vector2(.042f,.269f),
                new Vector2(.042f,.110f),new Vector2(.034f,.025f),
                new Vector2(.034f,0)
            };
            var satin=Paint("#526470",.77f);
            var facet=Paint("#7f929b",.82f);
            var edgeLight=Paint("#bdcbd0",.87f);
            for(int side=-1;side<=1;side+=2)
            {
                var center=BladePoint(0,.19f,side*.014f);
                for(int i=0;i<outline.Length;i++)
                {
                    var a=outline[i]; var b=outline[(i+1)%outline.Length];
                    Vector3 ia=BladePoint(a.x*.61f,Mathf.Lerp(.19f,a.y,.93f),side*.012f);
                    Vector3 ib=BladePoint(b.x*.61f,Mathf.Lerp(.19f,b.y,.93f),side*.012f);
                    Vector3 oa=BladePoint(a.x,a.y),ob=BladePoint(b.x,b.y);
                    Face(oa,ob,ib,ia,i<5?edgeLight:facet);
                    Face(center,ia,ib,center,i%3==0?facet:satin);
                }
                // Inset fuller and four short etched registration lines.
                Shell(BladePoint(.003f,.067f,side*.015f),BladePoint(.006f,.272f,side*.015f),
                    .013f,.004f,steel,.74f,8);
                for(int i=0;i<4;i++)
                {
                    Vector3 p=BladePoint(-.012f,.050f+i*.008f,side*.0155f);
                    Shell(p,p+bladeAcross*(i==0?.018f:.010f),.0025f,.0025f,dark,1,6);
                }
            }
            // Alternating tooth ramps give the spine a serrated silhouette.
            for(int i=0;i<7;i++)
            {
                float y=.071f+i*.019f;
                Vector3 a=BladePoint(.039f,y), b=BladePoint(.048f,y+.011f);
                Vector3 c=BladePoint(.041f,y+.017f);
                var n=Vector3.forward*.007f;
                Face(a-n,b-n,c-n,a-n,graphite);
                Face(a+n,c+n,b+n,a+n,steel);
                Face(a-n,a+n,b+n,b-n,edge);
                Face(b-n,b+n,c+n,c-n,steel);
            }
            // A protected warm indicator follows the blunt part of the spine.
            Shell(BladePoint(.028f,.255f,-.012f),BladePoint(.021f,.330f,-.009f),
                .006f,.004f,amber,.7f,8);
            for(int i=0;i<3;i++)
                Shell(BladePoint(.028f,.260f+i*.019f,-.016f),BladePoint(.034f,.264f+i*.019f,-.016f),
                    .006f,.006f,dark,1,6);
        }

        void KnifeHandle(Operator role)
        {
            var accentColor=Paint(role.color,.28f);
            Shell(BladePoint(0,-.178f),BladePoint(0,-.015f),.064f,.058f,rubber,1.15f,12);
            Shell(BladePoint(0,-.170f),BladePoint(0,-.030f),.067f,.042f,graphite,1.13f,8);
            for(int i=0;i<10;i++)
            {
                float y=-.157f+i*.0125f;
                Shell(BladePoint(0,y),BladePoint(0,y+.0055f),.068f,.062f,i%3==0?cloth:rubber,1,12);
                Vector3 a=BladePoint(-.025f,y,-.026f);
                Shell(a,a+bladeAcross*.044f+bladeAxis*.008f,.0035f,.0035f,steel,1,6);
            }
            Shell(BladePoint(-.078f,-.009f),BladePoint(.074f,-.009f),.029f,.041f,graphite,.92f,12);
            Shell(BladePoint(-.077f,-.009f),BladePoint(-.052f,-.009f),.032f,.044f,steel,1,12);
            Shell(BladePoint(.051f,-.009f),BladePoint(.075f,-.009f),.032f,.045f,steel,.88f,12);
            Shell(BladePoint(-.031f,-.028f,-.024f),BladePoint(.031f,-.028f,-.024f),.011f,.010f,accentColor,1,8);
            Shell(BladePoint(0,-.193f),BladePoint(0,-.170f),.077f,.067f,steel,.88f,12);
            Shell(BladePoint(0,-.198f),BladePoint(0,-.190f),.066f,.058f,dark,1,12);
            // Open lanyard eye at the pommel.
            for(int i=0;i<16;i++)
            {
                float t=i*Mathf.PI/8, u=(i+1)*Mathf.PI/8;
                var a=BladePoint(Mathf.Cos(t)*.017f,-.208f+Mathf.Sin(t)*.017f);
                var b=BladePoint(Mathf.Cos(u)*.017f,-.208f+Mathf.Sin(u)*.017f);
                Shell(a,b,.006f,.006f,steel,1,8);
            }
            foreach(float y in new[]{-.048f,-.149f})
            {
                var p=BladePoint(0,y,-.031f);
                Tube(p.x,p.y,p.z,.015f,.006f,steel);
                Tube(p.x,p.y,p.z-.0038f,.007f,.002f,dark);
            }
        }

        void KnifeHands(Operator role)
        {
            var uniform=Paint(role.color,.07f);
            var seam=Paint("#69777a",.16f);
            var glove=Paint("#343c3c",.08f);
            var armor=Paint("#25343e",.54f);
            Vector3 rightWrist=new Vector3(.322f,-.283f,.454f);
            var forearm=new Vector3(.53f,-.49f,.16f);
            var armDirection=(rightWrist-forearm).normalized;
            Shell(forearm,rightWrist,.186f,.168f,uniform,.72f,16);
            for(int i=0;i<7;i++)
            {
                var p=Vector3.Lerp(forearm,rightWrist,.19f+i*.087f);
                float size=.173f-i*.008f;
                Shell(p,p+armDirection*.018f,size,size*.85f,i%3==0?cloth:uniform,.93f,14);
            }
            Shell(rightWrist-armDirection*.033f,rightWrist+armDirection*.012f,.151f,.132f,rubber,.89f,14);
            Shell(rightWrist-armDirection*.022f,rightWrist-armDirection*.008f,.155f,.137f,armor,.95f,14);
            Shell(rightWrist,new Vector3(.305f,-.214f,.565f),.126f,.133f,glove,.85f,16);
            // Fingers close around the hilt, with plated knuckles and fabric joints.
            for(int i=0;i<4;i++)
            {
                float y=-.045f-i*.030f;
                var a=BladePoint(-.026f,y,-.043f);
                var b=BladePoint(.021f,y+.004f,-.050f);
                var c=BladePoint(.043f,y+.006f,-.015f);
                var d=BladePoint(.022f,y+.008f,.036f);
                Shell(a,b,.032f,.034f,glove,1,12);
                Shell(b,c,.029f,.031f,rubber,.91f,12);
                Shell(c,d,.025f,.028f,glove,.86f,12);
                var p=Vector3.Lerp(a,b,.48f);
                Shell(p,p+bladeAxis*.018f,.036f,.018f,armor,.93f,8);
                for(int n=0;n<2;n++)
                {
                    var s=Vector3.Lerp(b,c,.28f+n*.28f);
                    Shell(s-bladeAxis*.010f,s+bladeAxis*.010f,.0028f,.0028f,seam,1,6);
                }
            }
            Shell(BladePoint(-.053f,-.140f,-.008f),BladePoint(-.059f,-.071f,-.045f),.047f,.049f,glove,.91f,12);
            Shell(BladePoint(-.059f,-.071f,-.045f),BladePoint(-.007f,-.034f,-.057f),.039f,.041f,rubber,.84f,12);
            // Stitched back panels follow the knuckles and the wrist crease.
            for(int finger=0;finger<4;finger++) for(int stitch=0;stitch<4;stitch++) {
                float y=-.045f-finger*.030f;
                var a=BladePoint(-.021f+stitch*.011f,y-.014f,-.060f);
                Shell(a,a+bladeAxis*.003f,.0013f,.0013f,seam,1,6);
            }
            Shell(rightWrist+new Vector3(-.027f,.023f,-.017f),rightWrist+new Vector3(.025f,.01f,.007f),.005f,.005f,seam,1,8);
            // Left hand is open in a guarded pose, fingers bent toward the opponent.
            Vector3 leftWrist=new Vector3(-.28f,-.26f,.41f);
            Vector3 leftElbow=new Vector3(-.51f,-.49f,.15f);
            Vector3 dir=(leftWrist-leftElbow).normalized;
            Shell(leftElbow,leftWrist,.192f,.164f,uniform,.66f,16);
            for(int i=0;i<5;i++)
            {
                var p=Vector3.Lerp(leftElbow,leftWrist,.27f+i*.11f);
                Shell(p,p+dir*.019f,.172f-i*.011f,.146f-i*.009f,i%2==0?cloth:uniform,.91f,14);
            }
            Shell(leftWrist-dir*.027f,leftWrist+dir*.024f,.139f,.119f,rubber,.91f,12);
            Shell(leftWrist+dir*.018f,new Vector3(-.226f,-.198f,.488f),.137f,.119f,glove,.88f,16);
            Plate(-.247f,-.212f,.443f,.087f,.082f,.017f,armor);
            for(int i=0;i<4;i++)
            {
                float x=-.286f+i*.031f;
                float top=-.111f-Mathf.Abs(i-1.3f)*.020f;
                var a=new Vector3(x,-.193f,.487f);
                var b=new Vector3(x+.010f,top,.531f);
                var c=new Vector3(x+.015f,top+.005f,.587f);
                var d=new Vector3(x+.018f,top-.023f,.607f);
                Shell(a,b,.029f,.032f,glove,.95f,12);
                Shell(b,c,.026f,.027f,rubber,.91f,12);
                Shell(c,d,.023f,.024f,glove,.83f,10);
                Shell(a-Vector3.forward*.016f,a+Vector3.up*.023f-Vector3.forward*.011f,.032f,.022f,armor,1,8);
            }
            Shell(new Vector3(-.192f,-.220f,.473f),new Vector3(-.151f,-.174f,.511f),.043f,.042f,glove,.87f,12);
            Shell(new Vector3(-.151f,-.174f,.511f),new Vector3(-.155f,-.138f,.548f),.036f,.035f,rubber,.84f,12);
            // Wrist display and a narrow strip of role-coloured fabric.
            Plate(-.306f,-.264f,.367f,.076f,.055f,.017f,armor);
            Plate(-.306f,-.264f,.355f,.055f,.035f,.006f,dark);
            for(int i=0;i<3;i++) Plate(-.325f+i*.017f,-.262f,.350f,.009f,.017f,.003f,i==0?amber:glow);
        }

        public void BuildBlade(Transform root,Operator role,bool arms=true)
        {
            BladePanel();
            KnifeHandle(role);
            if(arms) KnifeHands(role);
            Bake(root);
        }
    }
}
