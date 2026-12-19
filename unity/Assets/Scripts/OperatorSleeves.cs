using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Gun and both gloves share one transform, so the contacts also match weapon inspection.
        public static readonly Vector3 PreviewMount=new Vector3(.335f,-.018f,-.395f);
        public static readonly Quaternion PreviewTilt=Quaternion.Euler(-9,-82,-6);
        public const float PreviewSize=.67f;

        public void OperatorSleeves(Operator role)
        {
            var fabric=Color.Lerp(Paint(role.color,.08f),Paint("#4c574e",.08f),.75f);
            var leather=Paint("#323c36",.08f);
            var stitches=Paint("#929784",.08f);
            var guard=Paint("#35464b",.28f);
            var insignia=Paint(role.color,.15f);
            Vector3 GunPoint(Vector3 p) => PreviewMount+PreviewTilt*(p*PreviewSize);
            void GunSegment(Vector3 a,Vector3 b,float w,float h,Color c,float taper=1,int segments=18)
                => Shell(GunPoint(a),GunPoint(b),w*PreviewSize,h*PreviewSize,c,taper,segments);
            void GunPlate(Vector3 p,float w,float h,float d,Color c)
            {
                // Build the small patch in gun space before rotating it into the actor pose.
                int start=vertices.Count;
                Plate(p.x,p.y,p.z,w,h,d,c);
                for(int i=start;i<vertices.Count;i++)vertices[i]=GunPoint(vertices[i]);
            }
            var rightWrist=GunPoint(new Vector3(.055f,-.18f,.17f));
            var leftWrist=GunPoint(new Vector3(-.14f,-.13f,.70f));
            var rightShoulder=new Vector3(.205f,.103f,0);
            var leftShoulder=new Vector3(-.205f,.103f,0);
            var rightElbow=new Vector3(.345f,-.15f,-.12f);
            var leftElbow=new Vector3(-.31f,-.148f,-.135f);
            PreviewSleeve(rightShoulder,rightElbow,rightWrist,fabric,guard,insignia,stitches,1);
            PreviewSleeve(leftShoulder,leftElbow,leftWrist,fabric,guard,insignia,stitches,-1);
            // Trigger palm ends at the backstrap. Three fingers enclose the pistol grip.
            GunSegment(new Vector3(.055f,-.18f,.17f),new Vector3(.035f,-.15f,.215f),.109f,.096f,leather,.86f,22);
            GunSegment(new Vector3(.035f,-.15f,.211f),new Vector3(.022f,-.132f,.239f),.1f,.091f,leather,.94f,20);
            for(int digit=0;digit<3;digit++)
            {
                float y=-.135f-digit*.03f;
                float gripZ=.211f-digit*.011f;
                var a=new Vector3(.055f,y,gripZ-.015f);
                var b=new Vector3(.039f,y-.004f,gripZ+.034f);
                var c=new Vector3(-.026f,y+.003f,gripZ+.031f);
                var d=new Vector3(-.041f,y+.012f,gripZ-.005f);
                GunSegment(a,b,.029f,.03f,leather,.97f,16);
                GunSegment(b,c,.027f,.028f,rubber,.93f,16);
                GunSegment(c,d,.023f,.025f,leather,.86f,14);
                GunSegment(a+Vector3.right*.008f,b+Vector3.right*.007f,.012f,.021f,guard,.92f,12);
                for(int stitch=0;stitch<3;stitch++)
                {
                    var p=Vector3.Lerp(a,b,.2f+stitch*.25f)+Vector3.right*.016f;
                    GunSegment(p,p+Vector3.up*.003f,.0015f,.0015f,stitches,1,6);
                }
            }
            // Resting index is straight along the receiver, with its fingertip outside the guard.
            GunSegment(new Vector3(.054f,-.107f,.246f),new Vector3(.081f,-.089f,.304f),.027f,.028f,leather,.92f,18);
            GunSegment(new Vector3(.081f,-.089f,.304f),new Vector3(.081f,-.082f,.342f),.023f,.024f,rubber,.78f,16);
            GunSegment(new Vector3(.059f,-.128f,.211f),new Vector3(.016f,-.088f,.239f),.043f,.041f,leather,.88f,18);
            GunSegment(new Vector3(.016f,-.088f,.239f),new Vector3(-.034f,-.09f,.262f),.034f,.031f,rubber,.83f,16);
            // Supporting wrist approaches from the outside of the left arm, palm beneath the rail.
            GunSegment(new Vector3(-.14f,-.13f,.70f),new Vector3(-.101f,-.094f,.646f),.105f,.091f,leather,.9f,22);
            GunSegment(new Vector3(-.101f,-.094f,.646f),new Vector3(-.072f,-.069f,.587f),.105f,.086f,leather,1.04f,22);
            for(int digit=0;digit<4;digit++)
            {
                float z=.542f+digit*.036f;
                var a=new Vector3(-.077f,-.062f,z);
                var b=new Vector3(-.04f,-.094f,z+.003f);
                var c=new Vector3(.04f,-.089f,z+.005f);
                var d=new Vector3(.062f,-.04f,z+.006f);
                GunSegment(a,b,.029f,.031f,leather,.97f,18);
                GunSegment(b,c,.027f,.028f,rubber,.94f,18);
                GunSegment(c,d,.023f,.025f,leather,.85f,16);
                GunSegment(a+new Vector3(-.012f,.008f,0),b+new Vector3(-.006f,.009f,0),.023f,.012f,guard,.88f,12);
                for(int stitch=0;stitch<4;stitch++)
                {
                    var p=Vector3.Lerp(a,b,.15f+stitch*.20f)+new Vector3(-.015f,.008f,-.011f);
                    GunSegment(p,p+Vector3.forward*.003f,.0014f,.0014f,stitches,1,6);
                }
            }
            GunSegment(new Vector3(-.105f,-.052f,.638f),new Vector3(-.082f,.063f,.608f),.047f,.043f,leather,.88f,18);
            GunSegment(new Vector3(-.082f,.063f,.608f),new Vector3(-.046f,.088f,.575f),.036f,.033f,rubber,.84f,16);
            // Soft wrist adjustments and dorsal pads leave the optical rail unobstructed.
            foreach(int side in new[]{-1,1})
            {
                var baseAt=side>0?new Vector3(.055f,-.18f,.17f):new Vector3(-.14f,-.13f,.70f);
                GunSegment(baseAt+new Vector3(0,0,-.023f),baseAt+new Vector3(0,0,.011f),.116f,.099f,rubber,.96f,22);
                GunSegment(baseAt+new Vector3(0,0,-.016f),baseAt+new Vector3(0,0,-.005f),.12f,.104f,cloth,1,22);
                GunPlate(baseAt+new Vector3(side*.045f,.029f,-.004f),.025f,.018f,.043f,guard);
                for(int tick=0;tick<3;tick++)
                    GunPlate(baseAt+new Vector3(side*.058f,.031f,-.017f+tick*.011f),.004f,.006f,.003f,stitches);
            }
        }

        void PreviewSleeve(Vector3 shoulder,Vector3 elbow,Vector3 wrist,Color fabric,Color guard,Color patch,Color seam,int side)
        {
            var upper=(elbow-shoulder).normalized;
            var lower=(wrist-elbow).normalized;
            Shell(shoulder,elbow,.164f,.172f,fabric,.82f,24);
            Shell(elbow,wrist,.142f,.146f,fabric,.63f,24);
            // Sleeves retain volume across the deltoid and compress at the inside of each elbow.
            Shell(Vector3.Lerp(shoulder,elbow,.04f),Vector3.Lerp(shoulder,elbow,.31f),.175f,.181f,cloth,.93f,22);
            for(int fold=0;fold<5;fold++)
            {
                float t=.27f+fold*.135f;
                var p=Vector3.Lerp(shoulder,elbow,t);
                float size=Mathf.Lerp(.164f,.139f,t);
                Shell(p-upper*.005f,p+upper*.009f,size,size*1.02f,fold%3==0?cloth:fabric,.98f,22);
            }
            Shell(elbow-lower*.026f,elbow+lower*.026f,.139f,.145f,rubber,.97f,22);
            for(int fold=0;fold<5;fold++)
            {
                float t=.13f+fold*.16f;
                var p=Vector3.Lerp(elbow,wrist,t);
                float size=Mathf.Lerp(.141f,.095f,t);
                Shell(p-lower*.005f,p+lower*.012f,size,size*1.01f,fold%2==0?fabric:cloth,.98f,22);
            }
            Shell(wrist-lower*.035f,wrist+lower*.016f,.095f,.098f,rubber,.91f,22);
            var badge=Vector3.Lerp(shoulder,elbow,.27f)+new Vector3(side*.058f,0,-.045f);
            Shell(badge-upper*.037f,badge+upper*.037f,.053f,.014f,guard,.97f,12);
            Shell(badge-upper*.027f+Vector3.back*.008f,badge+upper*.027f+Vector3.back*.008f,.037f,.005f,patch,1,12);
            for(int stitch=0;stitch<6;stitch++)
            {
                var p=badge-upper*.03f+upper*(stitch*.011f)+new Vector3(side*.025f,0,-.012f);
                Shell(p,p+upper*.003f,.0015f,.0015f,seam,1,6);
            }
            // Fine outside seam follows both limb axes, avoiding a straight floating strip.
            var a=shoulder+new Vector3(side*.061f,0,-.044f);
            var b=elbow+new Vector3(side*.05f,0,-.045f);
            var c=wrist+new Vector3(side*.032f,0,-.025f);
            Shell(a,b,.003f,.003f,seam,1,8);
            Shell(b,c,.003f,.003f,seam,1,8);
        }
    }
}
