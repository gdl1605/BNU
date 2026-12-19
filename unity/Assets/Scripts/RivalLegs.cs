using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Each section has its own mesh and its origin lies on the articulated joint.
        // Positive Z is the chest, knee and toe direction. All dimensions are metres.
        public void RivalThigh(Transform root,int side,bool heavy)
        {
            var fabric=Paint("#303936",.065f);
            var fold=Paint("#3b4541",.065f);
            var seam=Paint("#4a514a",.09f);
            var webbing=Paint("#242d2b",.10f);
            var plate=Paint("#354441",.45f);
            var copper=Paint("#956346",.35f);
            float girth=heavy?1.12f:1f;
            // The hip is broad, the quadriceps remain full, and the knee tapers naturally.
            Shell(new Vector3(0,.025f,-.009f),new Vector3(0,-.100f,.006f),.190f*girth,.208f*girth,fabric,1.07f,16);
            Shell(new Vector3(0,-.096f,.006f),new Vector3(0,-.255f,.004f),.203f*girth,.216f*girth,fabric,.93f,16);
            Shell(new Vector3(0,-.251f,.004f),new Vector3(0,-.377f,.012f),.186f*girth,.196f*girth,fabric,.83f,16);
            Shell(new Vector3(0,-.373f,.012f),new Vector3(0,-.445f,.006f),.154f*girth,.167f*girth,webbing,.97f,16);
            // Stitched outer seam and gusset, then shallow angular folds around the moving knee.
            Shell(new Vector3(side*.094f*girth,-.055f,-.017f),new Vector3(side*.088f*girth,-.290f,-.003f),.006f,.008f,seam,1,6);
            Shell(new Vector3(-side*.070f*girth,-.050f,.060f),new Vector3(-side*.066f*girth,-.300f,.061f),.005f,.006f,webbing,1,6);
            for(int i=0;i<5;i++)
            {
                float y=-.271f-i*.027f;
                float r=.175f-i*.005f;
                var a=new Vector3(-.055f*girth,y,.071f*girth);
                var b=new Vector3(.053f*girth,y-.018f,.074f*girth);
                Shell(a,b,.010f,.013f,i%2==0?fold:fabric,.66f,8);
                Shell(new Vector3(-.020f,y,-.080f*girth),new Vector3(.057f,y-.011f,-.070f*girth),.009f,.012f,fold,.65f,8);
            }
            // Two low-profile straps hold a fabric cargo pocket on the outside of each thigh.
            foreach(float y in new[]{-.155f,-.281f})
            {
                Shell(new Vector3(0,y+.013f,.003f),new Vector3(0,y-.013f,.003f),.210f*girth,.217f*girth,webbing,.97f,12);
                Shell(new Vector3(side*.105f*girth,y+.010f,.043f),new Vector3(side*.105f*girth,y-.010f,.043f),.020f,.042f,plate,1,8);
            }
            float outer=side*.112f*girth;
            Shell(new Vector3(outer,-.130f,-.008f),new Vector3(outer,-.283f,-.004f),.068f,.138f,fabric,.94f,12);
            Shell(new Vector3(outer+side*.005f,-.130f,-.008f),new Vector3(outer+side*.005f,-.169f,.001f),.076f,.149f,fold,.86f,12);
            Shell(new Vector3(outer+side*.040f,-.168f,.006f),new Vector3(outer+side*.040f,-.252f,.006f),.006f,.009f,seam,1,6);
            Shell(new Vector3(outer+side*.041f,-.146f,-.030f),new Vector3(outer+side*.041f,-.146f,.034f),.009f,.009f,webbing,1,6);
            // Heavy equipment uses a segmented thigh plate; scouts keep the woven fabric profile.
            if(heavy)
            {
                for(int i=0;i<3;i++)
                {
                    float y=-.087f-i*.059f;
                    Shell(new Vector3(0,y+.022f,.119f),new Vector3(0,y-.022f,.117f),.127f,.030f,plate,.92f,8);
                    Shell(new Vector3(-.044f,y+.014f,.136f),new Vector3(.044f,y+.014f,.136f),.004f,.004f,copper,1,6);
                }
            }
            else
            {
                Plate(side*.054f,-.086f,.106f,.041f,.022f,.008f,copper);
                Plate(side*.054f,-.086f,.112f,.020f,.007f,.002f,webbing);
            }
            RivalFinish(root);
        }

        public void RivalShin(Transform root,int side,bool heavy)
        {
            var fabric=Paint("#303936",.065f);
            var fold=Paint("#3d4741",.065f);
            var webbing=Paint("#202b28",.08f);
            var plate=Paint("#354441",.46f);
            var ridge=Paint("#53605a",.38f);
            var copper=Paint("#956346",.35f);
            float girth=heavy?1.10f:1f;
            Shell(new Vector3(0,.025f,.006f),new Vector3(0,-.089f,-.001f),.154f*girth,.173f*girth,fabric,1.09f,16);
            Shell(new Vector3(0,-.085f,-.001f),new Vector3(0,-.239f,-.027f),.166f*girth,.188f*girth,fabric,.85f,16);
            Shell(new Vector3(0,-.236f,-.027f),new Vector3(0,-.425f,-.016f),.139f*girth,.155f*girth,fabric,.73f,16);
            // Behind the knee the trousers bunch above the calf; the front stays protected.
            for(int i=0;i<4;i++)
            {
                var a=new Vector3(-.054f,-.031f-i*.023f,-.079f);
                var b=new Vector3(.060f,-.043f-i*.023f,-.075f);
                Shell(a,b,.012f,.014f,i%2==0?fold:fabric,.76f,8);
            }
            // Articulated knee cup, a softer inner gasket, and a separate floating lower plate.
            Shell(new Vector3(0,.029f,.085f),new Vector3(0,-.119f,.090f),.155f*girth,.055f,webbing,1,12);
            Shell(new Vector3(0,.015f,.112f),new Vector3(0,-.101f,.117f),.137f*girth,.050f,plate,.88f,12);
            Shell(new Vector3(0,-.007f,.140f),new Vector3(0,-.070f,.145f),.093f*girth,.019f,ridge,.86f,8);
            Shell(new Vector3(-.043f,-.016f,.154f),new Vector3(.043f,-.016f,.154f),.006f,.005f,copper,1,6);
            foreach(int edgeSide in new[]{-1,1})
            {
                Tube(edgeSide*.050f,-.082f,.139f,.013f,.009f,ridge);
                Tube(edgeSide*.050f,-.082f,.145f,.005f,.003f,webbing);
            }
            Shell(new Vector3(0,-.105f,.102f),new Vector3(0,-.143f,.085f),.111f,.034f,plate,.83f,8);
            foreach(float y in new[]{-.039f,-.123f})
                Shell(new Vector3(0,y+.012f,-.003f),new Vector3(0,y-.012f,-.003f),.169f*girth,.189f*girth,webbing,1,12);
            // Sewn cuffs and the external seam follow the calf instead of forming rigid cylinders.
            Shell(new Vector3(side*.074f*girth,-.154f,-.011f),new Vector3(side*.049f*girth,-.377f,-.005f),.006f,.007f,fold,.8f,6);
            for(int i=0;i<4;i++)
            {
                float y=-.311f-i*.022f;
                float size=.118f-i*.004f;
                Shell(new Vector3(0,y+.007f,-.018f),new Vector3(0,y-.009f,-.015f),size*girth,size*1.03f*girth,i%2==0?fold:fabric,.97f,12);
            }
            if(heavy)
            {
                Shell(new Vector3(0,-.147f,.078f),new Vector3(0,-.300f,.057f),.096f,.033f,plate,.78f,10);
                Shell(new Vector3(0,-.173f,.097f),new Vector3(0,-.265f,.083f),.009f,.008f,ridge,.78f,6);
            }
            RivalFinish(root);
        }

        public void RivalBoot(Transform root,int side,bool heavy)
        {
            var leather=Paint("#252e2b",.15f);
            var textile=Paint("#333e35",.07f);
            var tread=Paint("#171f1d",.07f);
            var stitching=Paint("#626759",.12f);
            var cap=Paint("#3e4942",.30f);
            float width=heavy?1.08f:1f;
            // Heel, raised arch and rounded toe sit on the same flat sole at y=-.105.
            Shell(new Vector3(0,-.087f,-.108f),new Vector3(0,-.087f,.185f),.149f*width,.031f,tread,.96f,16);
            Shell(new Vector3(0,-.067f,-.107f),new Vector3(0,-.067f,.192f),.151f*width,.025f,leather,.96f,16);
            Shell(new Vector3(0,-.040f,-.080f),new Vector3(0,-.033f,.141f),.139f*width,.076f,leather,1.03f,16);
            Shell(new Vector3(0,-.035f,.117f),new Vector3(0,-.050f,.211f),.142f*width,.066f,heavy?cap:leather,.81f,16);
            Shell(new Vector3(0,-.044f,-.028f),new Vector3(0,.119f,-.024f),.116f*width,.142f,leather,.95f,16);
            Shell(new Vector3(0,.086f,-.026f),new Vector3(0,.130f,-.026f),.128f*width,.150f,textile,.93f,16);
            Shell(new Vector3(0,.112f,-.026f),new Vector3(0,.132f,-.026f),.123f*width,.144f,tread,1,16);
            // Distinct tongue, diagonal lace run and small metal lace guides.
            Shell(new Vector3(0,-.023f,.100f),new Vector3(0,.102f,.058f),.076f,.018f,textile,.88f,10);
            for(int i=0;i<5;i++)
            {
                float y=-.014f+i*.025f,z=.101f-i*.0087f;
                foreach(int s in new[]{-1,1})
                {
                    Tube(s*.043f*width,y,z,.012f,.007f,cap);
                    Shell(new Vector3(-s*.040f*width,y,z+.006f),new Vector3(s*.040f*width,y+.020f,z-.001f),.005f,.005f,tread,1,8);
                }
            }
            // The toe seam, welt and heel reinforcement follow the rounded upper.
            Shell(new Vector3(-.061f*width,-.028f,.135f),new Vector3(.061f*width,-.028f,.135f),.005f,.005f,stitching,1,8);
            foreach(int edgeSide in new[]{-1,1})
            {
                Shell(new Vector3(edgeSide*.069f*width,-.055f,-.078f),new Vector3(edgeSide*.069f*width,-.055f,.151f),.004f,.004f,stitching,1,6);
                Shell(new Vector3(edgeSide*.056f*width,-.018f,-.087f),new Vector3(edgeSide*.056f*width,.083f,-.081f),.009f,.020f,cap,.87f,8);
                Shell(new Vector3(edgeSide*.062f*width,.058f,-.065f),new Vector3(edgeSide*.062f*width,.064f,.027f),.014f,.014f,leather,1,8);
            }
            for(int i=0;i<8;i++)
            {
                float z=-.090f+i*.037f;
                Shell(new Vector3(-.052f*width,-.100f,z),new Vector3(.052f*width,-.100f,z),.010f,.013f,tread,1,8);
            }
            for(int i=0;i<3;i++)
            {
                float z=-.079f+i*.038f;
                foreach(int edgeSide in new[]{-1,1})
                    Shell(new Vector3(edgeSide*.069f*width,-.091f,z),new Vector3(edgeSide*.072f*width,-.088f,z+.019f),.009f,.012f,cap,1,6);
            }
            // A pull tab at the heel and one subdued ownership mark on the outer ankle.
            Shell(new Vector3(0,.089f,-.093f),new Vector3(0,.151f,-.103f),.032f,.012f,textile,1,8);
            Plate(side*.065f*width,.064f,-.006f,.009f,.025f,.042f,Paint("#865b40",.18f));
            RivalFinish(root);
        }
    }
}
