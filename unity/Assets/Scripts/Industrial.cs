using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // Plated steel containers use the same footprint as the movement bounds.
        void IndustrialCover(Transform t,float w,float d,float h,string color)
        {
            bool low=h<1.5f;
            string paint=color=="#a94725"?"#654537":"#33464b";
            string frame="#283338", worn="#748083", shadow="#152026", label="#c4bda5";
            Part(t,Vector3.zero,new Vector3(w,h,d),paint,false,PrimitiveType.Cube,4);
            foreach(int s in new[]{-1,1})
            {
                // Top rails, lower skirt and welded corner posts.
                Part(t,new Vector3(0,s*(h*.5f-.065f),0),new Vector3(w+.045f,.13f,d+.045f),frame,false,PrimitiveType.Cube,4);
                foreach(int e in new[]{-1,1})
                {
                    Part(t,new Vector3(e*(w*.5f-.073f),0,s*(d*.5f+.012f)),new Vector3(.146f,h,.064f),frame,false,PrimitiveType.Cube,4);
                    Part(t,new Vector3(e*(w*.5f-.073f),s*(h*.5f-.10f),0),new Vector3(.185f,.204f,d+.071f),worn,false,PrimitiveType.Cube,4);
                    // Oval lifting recesses inside each corner casting.
                    Part(t,new Vector3(e*(w*.5f-.073f),h*.5f-.10f,s*(d*.5f+.052f)),new Vector3(.083f,.055f,.008f),shadow);
                    Part(t,new Vector3(e*(w*.5f-.073f),-h*.5f+.10f,s*(d*.5f+.052f)),new Vector3(.083f,.055f,.008f),shadow);
                }
                int ribs=Mathf.Max(3,Mathf.RoundToInt(w/.24f));
                for(int j=1;j<ribs;j++)
                {
                    float x=-w*.5f+w*j/ribs;
                    Part(t,new Vector3(x,0,s*(d*.5f+.022f)),new Vector3(.052f,h-.27f,.044f),paint,false,PrimitiveType.Cube,4);
                    Part(t,new Vector3(x+.030f,0,s*(d*.5f+.015f)),new Vector3(.012f,h-.28f,.021f),shadow);
                }
                // Broad stencil panel with individually raised warning slashes.
                float sx=-w*.18f;
                Part(t,new Vector3(sx,h*.12f,s*(d*.5f+.057f)),new Vector3(Mathf.Min(1.37f,w*.4f),h*.27f,.019f),shadow);
                for(int i=-1;i<=1;i++)
                    Part(t,new Vector3(sx+i*.225f,h*.12f,s*(d*.5f+.071f)),new Vector3(.095f,h*.20f,.009f),label)
                        .transform.localRotation=Quaternion.Euler(0,0,-24);
                Part(t,new Vector3(w*.26f,h*.25f,s*(d*.5f+.062f)),new Vector3(.33f,.17f,.016f),label);
                for(int i=0;i<4;i++)
                    Part(t,new Vector3(w*.26f-.105f+i*.06f,h*.25f,s*(d*.5f+.074f)),new Vector3(.022f,.11f,.008f),shadow);
                // Edge abrasions expose the metal only on selected short sections.
                for(int i=0;i<4;i++)
                {
                    float x=-w*.42f+i*w*.24f;
                    Part(t,new Vector3(x,h*.5f+.004f,s*d*.41f),new Vector3(.19f,.009f,.025f),worn);
                }
            }
            foreach(int end in new[]{-1,1})
            {
                float x=end*(w*.5f+.025f);
                // Recessed double cargo doors at each end.
                Part(t,new Vector3(x,0,0),new Vector3(.041f,h-.24f,d-.20f),frame,false,PrimitiveType.Cube,4);
                foreach(int side in new[]{-1,1})
                {
                    float z=side*d*.23f;
                    Part(t,new Vector3(x+end*.025f,0,z),new Vector3(.031f,h-.31f,d*.43f),paint,false,PrimitiveType.Cube,4);
                    Part(t,new Vector3(x+end*.045f,0,z),new Vector3(.025f,h-.37f,.045f),worn);
                    for(int latch=-1;latch<=1;latch+=2)
                    {
                        Part(t,new Vector3(x+end*.061f,latch*h*.29f,z),new Vector3(.060f,.089f,.100f),frame);
                        Part(t,new Vector3(x+end*.084f,latch*h*.29f,z),new Vector3(.021f,.035f,.13f),worn);
                    }
                    Part(t,new Vector3(x+end*.077f,-h*.10f,z+side*.062f),new Vector3(.024f,.046f,.21f),worn);
                    for(int hinge=-1;hinge<=1;hinge+=2)
                        Part(t,new Vector3(x+end*.049f,hinge*h*.30f,side*(d*.5f-.15f)),new Vector3(.077f,.116f,.097f),frame);
                }
                Part(t,new Vector3(x+end*.045f,0,0),new Vector3(.022f,h-.26f,.022f),shadow);
                if(low)
                {
                    Part(t,new Vector3(x+end*.065f,.08f,0),new Vector3(.021f,.17f,d*.56f),shadow);
                    for(int j=-1;j<=1;j++)
                        Part(t,new Vector3(x+end*.079f,.08f,j*d*.16f),new Vector3(.010f,.145f,.069f),label);
                }
            }
        }
    }
}
