using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // Plated steel containers use the same footprint as the movement bounds.
        void IndustrialCover(Transform t,float w,float d,float h,string color)
        {
            bool low=h<1.5f;
            if(low) {ConcreteCover(t,w,d,h);return;}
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
            // A readable two-digit original sector stencil sits below the factory plate.
            int serial=1+Mathf.Abs(Mathf.RoundToInt(t.localPosition.x*3+t.localPosition.z))%9;
            foreach(int side in new[]{-1,1})
            {
                var stencil=Group(t,"Sector stencil");
                stencil.localPosition=new Vector3(w*.255f,-h*.10f,side*(d*.5f+.076f));
                if(side<0) stencil.localRotation=Quaternion.Euler(0,180,0);
                SectorDigit(stencil,0,-.105f,0,.16f);
                SectorDigit(stencil,serial,.105f,0,.16f);
                Part(stencil,new Vector3(0,-.168f,.001f),new Vector3(.39f,.013f,.006f),"#c4bda5");
                for(int k=0;k<3;k++) Part(stencil,new Vector3(-.12f+k*.12f,-.198f,.001f),new Vector3(.067f,.007f,.005f),"#8f998d");
            }
            foreach(int end in new[]{-1,1})
            {
                float x=end*(w*.5f+.025f);
                // Hooded marker lamp and protective conduit above the locking bars.
                var lamp=new Vector3(x+end*.038f,h*.37f,-d*.29f);
                Part(t,lamp,new Vector3(.083f,.13f,.28f),shadow);
                Part(t,lamp+Vector3.right*end*.046f,new Vector3(.018f,.055f,.19f),"#d2b77c",true);
                Part(t,lamp+Vector3.up*.082f,new Vector3(.15f,.025f,.33f),frame);
                Part(t,new Vector3(x+end*.056f,h*.02f,-d*.29f),new Vector3(.025f,h*.61f,.023f),frame);
                Part(t,new Vector3(x+end*.074f,-h*.22f,-d*.29f),new Vector3(.034f,.15f,.12f),worn);
                Part(t,new Vector3(x+end*.096f,-h*.22f,-d*.29f),new Vector3(.009f,.11f,.083f),shadow);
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

            }
        }
        // Seven-segment stencils form meshes that are included in the static batches.
        void SectorDigit(Transform parent,int value,float x,float y,float size)
        {
            int[] masks={63,6,91,79,102,109,125,7,127,111};
            int bits=masks[value%10];
            Vector2[] p={new Vector2(0,1),new Vector2(.48f,.5f),new Vector2(.48f,-.5f),new Vector2(0,-1),new Vector2(-.48f,-.5f),new Vector2(-.48f,.5f),Vector2.zero};
            for(int i=0;i<7;i++)
            {
                if((bits&(1<<i))==0)continue;
                bool horizontal=i==0||i==3||i==6;
                Part(parent,new Vector3(x+p[i].x*size,y+p[i].y*size,0),
                    horizontal?new Vector3(size*.82f,size*.115f,.006f):new Vector3(size*.115f,size*.80f,.006f),"#c4bda5");
            }
        }

        void ConcreteCover(Transform t,float w,float d,float h)
        {
            float ground=-h*.5f;
            string cast="#737873",rim="#8d9289",iron="#424e4a";
            Part(t,new Vector3(0,ground+.085f,0),new Vector3(w,.17f,d),cast,false,PrimitiveType.Cube,4);
            Part(t,new Vector3(0,ground+h*.54f,0),new Vector3(w-.10f,h*.86f,d*.38f),cast,false,PrimitiveType.Cube,4);
            Part(t,new Vector3(0,ground+h-.025f,0),new Vector3(w-.04f,.05f,d*.40f),rim,false,PrimitiveType.Cube,4);
            foreach(int side in new[]{-1,1})
            {
                var slope=Group(t,"Cast concrete face");
                float y0=.19f,y1=h*.66f,z0=d*.46f,z1=d*.21f;
                slope.localPosition=new Vector3(0,ground+(y0+y1)*.5f,side*(z0+z1)*.5f);
                slope.localRotation=Quaternion.Euler(-side*Mathf.Atan2(z0-z1,y1-y0)*Mathf.Rad2Deg,0,0);
                Part(slope,Vector3.zero,new Vector3(w-.04f,Mathf.Sqrt((y1-y0)*(y1-y0)+(z0-z1)*(z0-z1)),.055f),cast,false,PrimitiveType.Cube,4);
                // Reflective rectangles avoid introducing an emissive neon barrier.
                foreach(int e in new[]{-1,1})
                {
                    Part(t,new Vector3(e*w*.36f,ground+h*.81f,side*(d*.19f+.016f)),new Vector3(.30f,.10f,.012f),"#a99b70");
                    Part(t,new Vector3(e*w*.36f,ground+h*.81f,side*(d*.19f+.024f)),new Vector3(.028f,.09f,.005f),iron);
                }
                for(int k=-1;k<=1;k++)
                    Part(t,new Vector3(k*w*.30f,ground+.05f,side*(d*.5f+.006f)),new Vector3(.055f,.075f,.015f),iron);
            }
            // Two recessed lifting eyes along the barrier top.
            foreach(int e in new[]{-1,1})
            {
                Part(t,new Vector3(e*w*.28f,h*.5f+.001f,0),new Vector3(.13f,.008f,.075f),iron);
                Part(t,new Vector3(e*w*.28f,h*.5f+.006f,0),new Vector3(.077f,.009f,.032f),"#222f2b");
            }
        }
    }
}
