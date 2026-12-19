using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // The palm's lower contact plane is y=0. +Z points onto the top of the ledge.
        // side=+1 is the right hand, side=-1 mirrors the full hand and its inward thumb.
        public void Grip(Transform root,Operator role,int side)
        {
            int sign=side>=0?1:-1;
            var fabric=Color.Lerp(Paint(role.color,.08f),Paint("#4a5147",.08f),.76f);
            var leather=Paint("#343b37",.10f);
            var palms=Paint("#252e2a",.06f);
            var pad=Paint("#36433e",.13f);
            var armor=Paint("#414e53",.30f);
            var seam=Paint("#899080",.08f);
            var webbing=Paint("#58604f",.08f);
            Vector3 Mirror(Vector3 p) => new Vector3(p.x*sign,p.y,p.z);
            void Segment(Vector3 a,Vector3 b,float width,float height,Color c,float taper=1,int sides=18)
                => Shell(Mirror(a),Mirror(b),width,height,c,taper,sides);
            void Detail(float x,float y,float z,float width,float height,float length,Color c,float taper=1)
                => Plate(x*sign,y,z,width,height,length,c,taper);

            var elbow=new Vector3(.028f,-.229f,-.433f);
            var wrist=new Vector3(0,.014f,-.095f);
            var along=(wrist-elbow).normalized;
            Segment(elbow,wrist,.136f,.121f,fabric,.69f,22);
            // Loaded fabric folds are shallow, irregular and aligned with the forearm.
            for(int j=0;j<7;j++)
            {
                float t=.18f+j*.097f;
                var p=Vector3.Lerp(elbow,wrist,t);
                float size=.136f*(1f-.31f*t)+.006f;
                Segment(p-along*.005f,p+along*(j%2==0?.014f:.009f),size,size*.89f,
                    j%3==0?cloth:fabric,.98f,22);
            }
            Segment(wrist-along*.058f,wrist-along*.008f,.108f,.097f,palms,.95f,22);
            Segment(wrist-along*.044f,wrist-along*.025f,.114f,.102f,webbing,.975f,22);
            Segment(wrist-along*.015f,wrist+along*.022f,.101f,.089f,leather,.92f,22);
            // Adjustment strap follows the upper wrist; the buckle sits outside the contact area.
            Detail(.038f,-.004f,-.137f,.023f,.019f,.044f,armor);
            Detail(.049f,-.002f,-.138f,.005f,.013f,.027f,steel);
            for(int j=0;j<4;j++) Detail(.047f,-.001f,-.148f+j*.007f,.006f,.003f,.003f,seam);
            // Shaped metacarpals spread from a narrow wrist into four knuckles.
            Segment(wrist,new Vector3(-.003f,.028f,-.006f),.081f,.054f,leather,1.12f,22);
            Segment(new Vector3(-.003f,.028f,-.016f),new Vector3(.001f,.029f,.052f),.091f,.05f,leather,1.04f,22);
            Segment(new Vector3(-.009f,.016f,-.012f),new Vector3(-.005f,.016f,.047f),.074f,.03f,palms,1.06f,18);
            // Thenar pad carries force into the thumb instead of leaving a detached cylinder.
            Segment(new Vector3(-.027f,.023f,-.038f),new Vector3(-.042f,.024f,.013f),.046f,.044f,leather,.91f,20);
            Segment(new Vector3(-.04f,.026f,-.009f),new Vector3(-.072f,.022f,.021f),.035f,.036f,leather,.88f,20);
            Segment(new Vector3(-.072f,.022f,.021f),new Vector3(-.087f,.015f,.057f),.028f,.03f,palms,.86f,18);
            Segment(new Vector3(-.087f,.015f,.057f),new Vector3(-.077f,.013f,.079f),.023f,.026f,leather,.76f,18);
            Segment(new Vector3(-.069f,.036f,.021f),new Vector3(-.083f,.026f,.051f),.021f,.011f,pad,.86f,16);
            // Separate fingertips stay just above the contact plane, with unequal anatomical lengths.
            float[] x={-.032f,-.0105f,.012f,.033f};
            float[] tip={.140f,.151f,.138f,.112f};
            float[] width={.0205f,.0215f,.020f,.0175f};
            for(int finger=0;finger<4;finger++)
            {
                float spread=(finger-1.4f)*.003f;
                float start=.047f-Mathf.Abs(finger-1.3f)*.004f;
                var a=new Vector3(x[finger],.029f,start);
                var b=new Vector3(x[finger]+spread*.4f,.028f,Mathf.Lerp(start,tip[finger],.45f));
                var c=new Vector3(x[finger]+spread*.8f,.018f,Mathf.Lerp(start,tip[finger],.81f));
                var d=new Vector3(x[finger]+spread,.013f,tip[finger]);
                float w=width[finger];
                Segment(a,b,w,w*1.12f,leather,.94f,20);
                Segment(b,c,w*.92f,w*.98f,palms,.88f,20);
                Segment(c,d,w*.80f,w*.86f,leather,.71f,20);
                // A continuous friction strip flattens onto the top surface under each fingertip.
                Segment(b-Vector3.up*.012f,c-Vector3.up*.007f,w*.69f,w*.45f,pad,.88f,16);
                Segment(c-Vector3.up*.005f,d-Vector3.up*.002f,w*.6f,w*.42f,pad,.74f,16);
                // Segmented soft knuckle protectors flex independently.
                Segment(a+Vector3.up*.014f,b+Vector3.up*.011f,w*.83f,.009f,armor,.93f,12);
                Segment(b+Vector3.up*.012f,c+Vector3.up*.008f,w*.65f,.006f,pad,.81f,12);
                for(int stitch=0;stitch<5;stitch++)
                {
                    var p=Vector3.Lerp(a,b,.12f+stitch*.16f)+new Vector3(-w*.39f,.017f,0);
                    Segment(p,p+Vector3.forward*.0027f,.0013f,.0013f,seam,1,6);
                }
                // Two creases across the distal joint read through the matte glove finish.
                for(int j=0;j<2;j++)
                {
                    var p=Vector3.Lerp(b,c,.15f+j*.18f)+Vector3.up*.010f;
                    Segment(p-Vector3.right*w*.31f,p+Vector3.right*w*.31f,.0019f,.0019f,cloth,1,8);
                }
            }
            // Contoured dorsal padding, ventilation and raised piping remain visible from the camera.
            Segment(new Vector3(.005f,.052f,-.044f),new Vector3(.005f,.054f,.02f),.061f,.012f,pad,1.04f,16);
            foreach(int flank in new[]{-1,1})
            {
                var a=new Vector3(flank*.037f,.047f,-.047f);
                var b=new Vector3(flank*.043f,.047f,.025f);
                Segment(a,b,.0032f,.0032f,webbing,.97f,10);
                for(int stitch=0;stitch<9;stitch++)
                {
                    var p=Vector3.Lerp(a,b,.06f+stitch*.10f);
                    Segment(p,p+Vector3.forward*.0025f,.0013f,.0013f,seam,1,6);
                }
            }
            for(int row=0;row<3;row++) for(int column=0;column<5;column++)
                Detail(-.018f+column*.009f,.061f,-.028f+row*.013f,.0025f,.0015f,.004f,cloth);
            // Role identification is a restrained stitched patch on the sleeve.
            Segment(new Vector3(.017f,-.085f,-.251f),new Vector3(.016f,-.035f,-.182f),.045f,.009f,webbing,.96f,14);
            Segment(new Vector3(.017f,-.075f,-.238f),new Vector3(.016f,-.048f,-.202f),.031f,.005f,Paint(role.color,.12f),1,12);
            // The wrist lies outside the ledge. Only pressure pads may touch y=0 beyond its edge.
            for(int i=0;i<vertices.Count;i++)
            {
                var p=vertices[i];
                if(p.z>=-.012f && p.y<0) {p.y=0;vertices[i]=p;}
            }
            Bake(root);
        }
    }
}
