using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // Every feature is shallow enough to lie inside a 31 mm visual skin above the
        // original roof. The movement surface continues to use the cargo collision box.
        void RoofDetails(Transform t,float w,float d,float h)
        {
            float top=h*.5f;
            const string grip="#bdad7f",scar="#87918c",edge="#3d4949",ink="#30433f";
            // The roof ribs end 140 mm short of the sides. These strips occupy that margin.
            foreach(int side in new[]{-1,1})
            {
                float z=side*(d*.5f-.075f);
                CargoPart(t,new Vector3(0,top+.022f,z),new Vector3(w-.33f,.003f,.060f),grip);
                CargoPart(t,new Vector3(-w*.24f,top+.024f,z),new Vector3(.16f,.002f,.062f),scar);
                CargoPart(t,new Vector3(w*.31f,top+.024f,z),new Vector3(.095f,.002f,.062f),edge);
                // Deliberately short edge marks identify safe hand positions from below.
                foreach(float x in new[]{-w*.33f,0,w*.33f})
                {
                    CargoPart(t,new Vector3(x,top-.156f,side*(d*.5f+.050f)),new Vector3(.43f,.051f,.007f),grip);
                    CargoPart(t,new Vector3(x+.12f,top-.145f,side*(d*.5f+.055f)),new Vector3(.065f,.012f,.002f),scar);
                }
                // Two surface scars break the fresh paint, rather than repeating broad decals.
                CargoPart(t,new Vector3(-w*.105f,top+.025f,side*d*.25f),new Vector3(.17f,.002f,.013f),scar);
                // Flush circular fastener recesses on the horizontal corner straps.
                foreach(int end in new[]{-1,1})
                {
                    var p=new Vector3(end*(w*.5f-.105f),top+.025f,side*(d*.5f-.10f));
                    CargoPart(t,p,new Vector3(.047f,.002f,.047f),ink,false,PrimitiveType.Cylinder);
                    CargoPart(t,p+Vector3.up*.002f,new Vector3(.026f,.001f,.026f),scar,false,PrimitiveType.Cylinder);
                }
                // The end rails keep a clear centre lane over the existing roof corrugations.
                CargoPart(t,new Vector3(side*(w*.5f-.10f),top+.024f,0),new Vector3(.052f,.003f,d-.40f),grip);
                foreach(float endZ in new[]{-d*.27f,d*.27f})
                {
                    CargoPart(t,new Vector3(side*(w*.5f+.139f),top-.171f,endZ),new Vector3(.006f,.052f,.34f),grip);
                    CargoPart(t,new Vector3(side*(w*.5f+.143f),top-.160f,endZ+.09f),new Vector3(.002f,.012f,.055f),scar);
                }
                // Formed lifting castings carry one small fixed washer below their recess.
                foreach(int end in new[]{-1,1})
                {
                    var p=new Vector3(end*(w*.5f-.073f),top-.235f,side*(d*.5f+.053f));
                    var washer=CargoPart(t,p,new Vector3(.037f,.002f,.037f),scar,false,PrimitiveType.Cylinder).transform;
                    washer.localRotation=Quaternion.Euler(90,0,0);
                    CargoPart(t,p+Vector3.forward*side*.003f,new Vector3(.010f,.003f,.002f),ink);
                }
            }
            // A raised but almost paper-thin cargo-position plate is readable from the roof.
            int serial=11+Mathf.Abs(Mathf.RoundToInt(t.localPosition.x*3+t.localPosition.z*5))%78;
            CargoPart(t,new Vector3(0,top+.022f,-d*.14f),new Vector3(.77f,.003f,.43f),edge);
            var index=Group(t,"Roof position");
            index.localPosition=new Vector3(0,top+.025f,-d*.14f);
            index.localRotation=Quaternion.Euler(-90,0,0);
            SectorDigit(index,serial/10,-.135f,0,.145f);
            SectorDigit(index,serial%10,.135f,0,.145f);
            CargoPart(index,new Vector3(0,-.169f,.002f),new Vector3(.53f,.012f,.002f),grip);
            // Three impressed roof-panel seams connect the existing ribs without adding obstacles.
            foreach(float x in new[]{-w*.32f,0,w*.32f})
                CargoPart(t,new Vector3(x,top+.023f,d*.24f),new Vector3(.12f,.002f,.009f),scar);
        }
    }
}
