using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // A slumped 35-litre recovery pack. Cross sections retain the soft corners and uneven fill of cloth.
        void BagBody(Vector3 center,Vector3 size,Color fabric,float seed)
        {
            const int sides=24,rings=9;
            Vector3 At(int row,int side)
            {
                float t=row/(float)(rings-1),a=side*Mathf.PI*2/sides;
                float cx=Mathf.Cos(a),cz=Mathf.Sin(a);
                float x=Mathf.Sign(cx)*Mathf.Pow(Mathf.Abs(cx),.57f);
                float z=Mathf.Sign(cz)*Mathf.Pow(Mathf.Abs(cz),.61f);
                float rounded=Mathf.Sin(Mathf.Lerp(.33f,2.84f,t));
                float bulge=.68f+.30f*rounded;
                float fold=(Mathf.Sin(t*25+a*3+seed)*.013f+Mathf.Sin(a*7-t*17+seed)*.008f)*Mathf.Sin(t*Mathf.PI);
                return center+new Vector3(x*size.x*.5f*(bulge+fold),size.y*(t-.5f),z*size.z*.5f*(bulge+fold))+new Vector3(.015f*t*t,0,-.021f*t*t);
            }
            for(int row=0;row<rings-1;row++)
                for(int side=0;side<sides;side++)
                {
                    float shade=.97f+.045f*Mathf.Sin(seed+side*1.91f+row*.65f);
                    var c=new Color(fabric.r*shade,fabric.g*shade,fabric.b*shade,fabric.a);
                    Face(At(row,side),At(row,side+1),At(row+1,side+1),At(row+1,side),c);
                }
            for(int side=0;side<sides;side++)
            {
                Vector3 p=At(0,side),q=At(0,side+1);
                Face(p,center-Vector3.up*size.y*.5f,center-Vector3.up*size.y*.5f,q,fabric);
                p=At(rings-1,side);q=At(rings-1,side+1);
                Face(p,q,center+Vector3.up*size.y*.5f,center+Vector3.up*size.y*.5f,fabric);
            }
        }

        void BagStitch(Vector3 a,Vector3 b,Color thread,int count)
        {
            for(int i=0;i<count;i++)
            {
                float t=(i+.1f)/count,u=(i+.58f)/count;
                Shell(Vector3.Lerp(a,b,t),Vector3.Lerp(a,b,u),.0025f,.0025f,thread,1,4);
            }
        }

        void BagBuckle(Vector3 p,float size,Color polymer,Color metal)
        {
            float w=size,h=size*.79f;
            Plate(p.x-w*.41f,p.y,p.z,w*.18f,h,.012f,polymer);
            Plate(p.x+w*.41f,p.y,p.z,w*.18f,h,.012f,polymer);
            Plate(p.x,p.y+h*.39f,p.z,w,.014f,.012f,polymer);
            Plate(p.x,p.y-h*.39f,p.z,w,.014f,.012f,polymer);
            Plate(p.x,p.y+.001f,p.z-.006f,w*.31f,h*.51f,.010f,metal);
            Plate(p.x,p.y-.006f,p.z-.012f,w*.13f,h*.22f,.005f,dark);
        }

        public void FieldBag(Transform root)
        {
            var canvas=Paint("#4b5547",.055f);
            var pocket=Paint("#59604e",.055f);
            var fabricShade=Paint("#37423b",.055f);
            var webbing=Paint("#353c32",.04f);
            var edging=Paint("#71755e",.08f);
            var thread=Paint("#8a8970",.08f);
            var polymer=Paint("#242d2d",.12f);
            var orangeTag=Paint("#d26938",.20f);
            var tape=Paint("#bdab7f",.21f);
            var dullMetal=Paint("#7c8275",.42f);
            BagBody(new Vector3(0,.305f,0),new Vector3(.58f,.515f,.385f),canvas,1.7f);
            // The bottom bears a separate abrasion panel and four compressed corners.
            BagBody(new Vector3(0,.096f,.008f),new Vector3(.591f,.136f,.396f),fabricShade,4.2f);
            for(int side=-1;side<=1;side+=2)
                Plate(side*.217f,.045f,.005f,.103f,.038f,.288f,polymer);
            // A generously folded lid remains readable when viewed down from standing height.
            BagBody(new Vector3(.008f,.550f,-.010f),new Vector3(.533f,.104f,.363f),pocket,2.4f);
            Plate(.030f,.602f,-.048f,.181f,.005f,.105f,orangeTag);
            Plate(.030f,.606f,-.048f,.149f,.003f,.078f,fabricShade);
            for(int i=0;i<3;i++) Plate(-.026f+i*.043f,.610f,-.048f,.022f,.003f,.052f,tape);
            for(int side=-1;side<=1;side+=2)
            {
                // Vertical cinch straps curl around the crown instead of merging into its fabric.
                Shell(new Vector3(side*.17f,.601f,.105f),new Vector3(side*.17f,.602f,-.111f),.043f,.012f,webbing);
                Shell(new Vector3(side*.17f,.601f,-.111f),new Vector3(side*.17f,.514f,-.186f),.043f,.014f,webbing);
                Shell(new Vector3(side*.17f,.506f,-.192f),new Vector3(side*.17f,.292f,-.233f),.043f,.015f,webbing);
                BagBuckle(new Vector3(side*.17f,.457f,-.209f),.069f,polymer,dullMetal);
                Shell(new Vector3(side*.17f,.409f,-.224f),new Vector3(side*.16f,.334f,-.250f),.033f,.008f,webbing);
                BagStitch(new Vector3(side*.187f,.39f,-.235f),new Vector3(side*.187f,.32f,-.25f),thread,7);
            }
            // Full-depth front pouch, bound seams, elastic compression and woven MOLLE rows.
            BagBody(new Vector3(-.008f,.274f,-.214f),new Vector3(.428f,.296f,.145f),pocket,7.1f);
            for(int side=-1;side<=1;side+=2)
            {
                Shell(new Vector3(side*.192f,.145f,-.266f),new Vector3(side*.194f,.390f,-.266f),.013f,.011f,edging);
                BagStitch(new Vector3(side*.182f,.159f,-.279f),new Vector3(side*.182f,.375f,-.279f),thread,20);
            }
            for(int row=0;row<4;row++)
                for(int col=0;col<5;col++)
                {
                    float x=(col-2)*.070f,y=.179f+row*.048f;
                    Plate(x,y,-.287f,.058f,.022f,.009f,webbing);
                    Plate(x-.030f,y,-.290f,.003f,.024f,.004f,edging);
                }
            // The orange-red recovery marker is reinforced on all edges and stands out at ground level.
            Plate(.021f,.348f,-.287f,.147f,.075f,.012f,orangeTag);
            Plate(.021f,.348f,-.296f,.119f,.050f,.004f,fabricShade);
            Plate(.021f,.348f,-.300f,.076f,.012f,.003f,tape);
            Plate(.021f,.348f,-.301f,.012f,.036f,.003f,tape);
            for(int side=-1;side<=1;side+=2)
                BagStitch(new Vector3(-.046f,.348f+side*.031f,-.298f),new Vector3(.088f,.348f+side*.031f,-.298f),thread,13);
            // Two zipper runs and interleaved teeth follow the curved main opening.
            for(int side=-1;side<=1;side+=2)
            {
                for(int tooth=0;tooth<15;tooth++)
                {
                    float t=tooth/14f;
                    Vector3 p=new Vector3(side*(.233f+.018f*Mathf.Sin(t*Mathf.PI)),.435f+t*.108f,-.097f+t*.235f);
                    Shell(p-Vector3.up*.003f,p+Vector3.up*.004f,.007f,.006f,tooth%2==0?dullMetal:polymer,1,6);
                }
                var zip=new Vector3(side*.244f,.495f,.031f);
                Shell(zip,zip+new Vector3(side*.021f,-.043f,-.004f),.009f,.006f,dullMetal,1,6);
                Shell(zip+new Vector3(side*.021f,-.043f,-.004f),zip+new Vector3(side*.008f,-.080f,-.008f),.016f,.006f,polymer,1,8,.53f);
                // Side pockets and horizontal compression straps add depth from every approach.
                BagBody(new Vector3(side*.274f,.242f,.019f),new Vector3(.116f,.281f,.251f),fabricShade,side+5.7f);
                Shell(new Vector3(side*.326f,.322f,-.084f),new Vector3(side*.326f,.322f,.123f),.028f,.010f,webbing);
                Plate(side*.327f,.325f,.021f,.018f,.041f,.045f,polymer);
                for(int row=0;row<3;row++)
                    Shell(new Vector3(side*.330f,.167f+row*.043f,-.046f),new Vector3(side*.330f,.167f+row*.043f,.096f),.017f,.007f,webbing);
            }
            // Anodized field flask sits in an elastic side sleeve, with an exposed screw cap.
            Shell(new Vector3(.338f,.144f,.050f),new Vector3(.342f,.449f,.050f),.118f,.118f,Paint("#737d70",.43f),.9f,16);
            Shell(new Vector3(.342f,.441f,.050f),new Vector3(.342f,.474f,.050f),.082f,.082f,polymer,1,16);
            Shell(new Vector3(.342f,.470f,.050f),new Vector3(.342f,.486f,.050f),.089f,.089f,dullMetal,1,16);
            Shell(new Vector3(.343f,.218f,.050f),new Vector3(.343f,.265f,.050f),.128f,.128f,webbing,1,16);
            // Rear padded straps are compressed against the dropped pack and retain their open loops.
            for(int side=-1;side<=1;side+=2)
            {
                Shell(new Vector3(side*.145f,.504f,.176f),new Vector3(side*.192f,.300f,.236f),.075f,.039f,fabricShade,.86f,12);
                Shell(new Vector3(side*.192f,.300f,.236f),new Vector3(side*.135f,.128f,.210f),.059f,.034f,polymer,.69f,12);
                Shell(new Vector3(side*.135f,.128f,.210f),new Vector3(side*.096f,.095f,.188f),.027f,.015f,webbing);
                BagStitch(new Vector3(side*.165f,.459f,.211f),new Vector3(side*.195f,.324f,.260f),thread,14);
            }
            // A slack carry handle has a visible opening above the top flap.
            Shell(new Vector3(-.100f,.593f,.026f),new Vector3(-.080f,.654f,.035f),.030f,.022f,webbing);
            Shell(new Vector3(-.080f,.654f,.035f),new Vector3(.087f,.661f,.035f),.032f,.026f,polymer);
            Shell(new Vector3(.087f,.661f,.035f),new Vector3(.112f,.593f,.026f),.030f,.022f,webbing);
            BagStitch(new Vector3(-.073f,.667f,.025f),new Vector3(.077f,.673f,.025f),thread,16);
            // Narrow retroreflective panels remain copper-orange instead of emitting light.
            for(int side=-1;side<=1;side+=2)
            {
                Plate(side*.264f,.506f,-.077f,.022f,.059f,.018f,orangeTag);
                Plate(side*.264f,.507f,-.088f,.012f,.038f,.005f,tape);
            }
            Bake(root);
        }
    }
}
