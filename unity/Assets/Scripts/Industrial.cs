using UnityEngine;
using System.Collections.Generic;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // Plated steel containers use the same footprint as the movement bounds.
        void IndustrialCover(Transform t,float w,float d,float h,string color)
        {
            bool low=h<1.5f;
            if(low) {ConcreteCover(t,w,d,h);return;}
            int serial=11+Mathf.Abs(Mathf.RoundToInt(t.localPosition.x*3+t.localPosition.z*5))%78;
            int service=serial%3;
            string paint=service==0?"#817660":service==1?"#7e5e50":"#4f6970";
            string frame="#3d4949", worn="#9a9f97", shadow="#273939";
            CargoPart(t,Vector3.zero,new Vector3(w,h,d),paint,false,PrimitiveType.Cube,4);
            foreach(int s in new[]{-1,1})
            {
                // Top rails, lower skirt and welded corner posts.
                CargoPart(t,new Vector3(0,s*(h*.5f-.065f),0),new Vector3(w+.045f,.13f,d+.045f),frame,false,PrimitiveType.Cube,4);
                foreach(int e in new[]{-1,1})
                {
                    CargoPart(t,new Vector3(e*(w*.5f-.073f),0,s*(d*.5f+.012f)),new Vector3(.146f,h,.064f),frame,false,PrimitiveType.Cube,4);
                    CargoPart(t,new Vector3(e*(w*.5f-.073f),s*(h*.5f-.10f),0),new Vector3(.185f,.204f,d+.071f),worn,false,PrimitiveType.Cube,4);
                    // Oval lifting recesses inside each corner casting.
                    CargoPart(t,new Vector3(e*(w*.5f-.073f),h*.5f-.10f,s*(d*.5f+.052f)),new Vector3(.083f,.055f,.008f),shadow);
                    CargoPart(t,new Vector3(e*(w*.5f-.073f),-h*.5f+.10f,s*(d*.5f+.052f)),new Vector3(.083f,.055f,.008f),shadow);
                }
                int ribs=Mathf.Max(3,Mathf.RoundToInt(w/.24f));
                for(int j=1;j<ribs;j++)
                {
                    float x=-w*.5f+w*j/ribs;
                    CargoPart(t,new Vector3(x,0,s*(d*.5f+.022f)),new Vector3(.052f,h-.27f,.044f),paint,false,PrimitiveType.Cube,4);
                    CargoPart(t,new Vector3(x+.030f,0,s*(d*.5f+.015f)),new Vector3(.012f,h-.28f,.021f),shadow);
                }
                var badge=Group(t,"Jingshi recovery service");
                badge.localPosition=new Vector3(-w*.22f,h*.07f,s*(d*.5f+.075f));
                if(s<0)badge.localRotation=Quaternion.Euler(0,180,0);
                RecoveryInsignia(badge,service);
                // The cargo manifest is a sealed aluminium sheet rather than a painted stripe.
                var plate=Group(t,"Cargo manifest");
                plate.localPosition=new Vector3(w*.27f,h*.27f,s*(d*.5f+.072f));
                if(s<0)plate.localRotation=Quaternion.Euler(0,180,0);
                CargoPart(plate,Vector3.zero,new Vector3(.42f,.29f,.018f),"#abb3aa");
                CargoPart(plate,new Vector3(0,.08f,.012f),new Vector3(.34f,.026f,.005f),shadow);
                for(int n=0;n<6;n++)
                {
                    CargoPart(plate,new Vector3(-.14f+n*.052f,-.019f,.012f),new Vector3(n%3==0?.022f:.011f,.080f,.004f),shadow);
                    CargoPart(plate,new Vector3(0,-.093f+n*.017f,.012f),new Vector3(n%2==0?.27f:.20f,.006f,.003f),"#667673");
                }
                foreach(int edgeSide in new[]{-1,1})foreach(int edgeTop in new[]{-1,1})
                    CargoPart(plate,new Vector3(edgeSide*.187f,edgeTop*.121f,.013f),new Vector3(.012f,.012f,.005f),worn);
                // Broadside service hatches differ by the cargo function.
                var servicePanel=Group(t,"Service access");
                servicePanel.localPosition=new Vector3(w*.02f,-h*.17f,s*(d*.5f+.061f));
                if(s<0)servicePanel.localRotation=Quaternion.Euler(0,180,0);
                CargoServicePanel(servicePanel,service,paint);
                // Edge abrasions expose the metal only on selected short sections.
                for(int i=0;i<4;i++)
                {
                    float x=-w*.42f+i*w*.24f;
                    CargoPart(t,new Vector3(x,h*.5f+.004f,s*d*.41f),new Vector3(.19f,.009f,.025f),worn);
                }
            }
            // A readable two-digit original sector stencil sits below the factory plate.
            foreach(int side in new[]{-1,1})
            {
                var stencil=Group(t,"Sector stencil");
                stencil.localPosition=new Vector3(w*.255f,-h*.10f,side*(d*.5f+.076f));
                if(side<0) stencil.localRotation=Quaternion.Euler(0,180,0);
                SectorDigit(stencil,serial/10,-.105f,0,.16f);
                SectorDigit(stencil,serial%10,.105f,0,.16f);
                CargoPart(stencil,new Vector3(0,-.168f,.001f),new Vector3(.39f,.013f,.006f),"#c4bda5");
                for(int k=0;k<3;k++) CargoPart(stencil,new Vector3(-.12f+k*.12f,-.198f,.001f),new Vector3(.067f,.007f,.005f),"#8f998d");
            }
            for(int rib=0;rib<Mathf.RoundToInt(w/.38f);rib++)
            {
                float x=-w*.5f+.19f+rib*.38f;
                CargoPart(t,new Vector3(x,h*.5f+.008f,0),new Vector3(.13f,.020f,d-.28f),paint,false,PrimitiveType.Cube,4);
            }
            foreach(int end in new[]{-1,1})
            {
                float x=end*(w*.5f+.025f);
                // Hooded marker lamp and protective conduit above the locking bars.
                var lamp=new Vector3(x+end*.038f,h*.37f,-d*.29f);
                CargoPart(t,lamp,new Vector3(.083f,.13f,.28f),shadow);
                CargoPart(t,lamp+Vector3.right*end*.046f,new Vector3(.018f,.055f,.19f),"#d2b77c",true);
                CargoPart(t,lamp+Vector3.up*.082f,new Vector3(.15f,.025f,.33f),frame);
                CargoPart(t,new Vector3(x+end*.056f,h*.02f,-d*.29f),new Vector3(.025f,h*.61f,.023f),frame);
                CargoPart(t,new Vector3(x+end*.074f,-h*.22f,-d*.29f),new Vector3(.034f,.15f,.12f),worn);
                CargoPart(t,new Vector3(x+end*.096f,-h*.22f,-d*.29f),new Vector3(.009f,.11f,.083f),shadow);
                // Recessed double cargo doors at each end.
                CargoPart(t,new Vector3(x,0,0),new Vector3(.041f,h-.24f,d-.20f),frame,false,PrimitiveType.Cube,4);
                foreach(int side in new[]{-1,1})
                {
                    float z=side*d*.23f;
                    CargoPart(t,new Vector3(x+end*.025f,0,z),new Vector3(.031f,h-.31f,d*.43f),paint,false,PrimitiveType.Cube,4);
                    CargoPart(t,new Vector3(x+end*.045f,0,z),new Vector3(.025f,h-.37f,.045f),worn);
                    for(int latch=-1;latch<=1;latch+=2)
                    {
                        CargoPart(t,new Vector3(x+end*.061f,latch*h*.29f,z),new Vector3(.060f,.089f,.100f),frame);
                        CargoPart(t,new Vector3(x+end*.084f,latch*h*.29f,z),new Vector3(.021f,.035f,.13f),worn);
                    }
                    CargoPart(t,new Vector3(x+end*.077f,-h*.10f,z+side*.062f),new Vector3(.024f,.046f,.21f),worn);
                    // Tamper seal loops through the door handle; short exposed rail edges are polished.
                    CargoPart(t,new Vector3(x+end*.096f,-h*.15f,z+side*.091f),new Vector3(.021f,.11f,.032f),"#bd8c48");
                    CargoPart(t,new Vector3(x+end*.114f,-h*.21f,z+side*.091f),new Vector3(.011f,.09f,.10f),"#a56c46");
                    for(int hinge=-1;hinge<=1;hinge+=2)
                        CargoPart(t,new Vector3(x+end*.049f,hinge*h*.30f,side*(d*.5f-.15f)),new Vector3(.077f,.116f,.097f),frame);
                }
                CargoPart(t,new Vector3(x+end*.045f,0,0),new Vector3(.022f,h-.26f,.022f),shadow);

            }
        }
        static readonly Dictionary<string,Material> CargoFinishes=new Dictionary<string,Material>();
        GameObject CargoPart(Transform root,Vector3 pos,Vector3 size,string tint,bool glow=false,PrimitiveType shape=PrimitiveType.Cube,int detail=0)
        {
            var obj=Part(root,pos,size,tint,glow,shape,detail);
            if(!glow)
            {
                if(!CargoFinishes.TryGetValue(tint,out var finish))
                {
                    finish=new Material(Resources.Load<Shader>("Cargo"));
                    finish.color=ColorOf(tint); CargoFinishes.Add(tint,finish);
                }
                obj.GetComponent<Renderer>().sharedMaterial=finish;
            }
            return obj;
        }

        void RecoveryInsignia(Transform root,int service)
        {
            string pale="#ded6b9",navy="#31484b",ochre="#c39e61";
            // Two separated half-hexagons enclose a bell-shaped recovery beacon.
            for(int side=-1;side<=1;side+=2)
            {
                var chevron=CargoPart(root,new Vector3(side*.213f,.026f,.004f),new Vector3(.081f,.25f,.010f),pale).transform;
                chevron.localRotation=Quaternion.Euler(0,0,-side*28);
                var lower=CargoPart(root,new Vector3(side*.213f,-.166f,.004f),new Vector3(.081f,.25f,.010f),pale).transform;
                lower.localRotation=Quaternion.Euler(0,0,side*28);
                CargoPart(root,new Vector3(side*.11f,.171f,.004f),new Vector3(.18f,.055f,.010f),pale);
                CargoPart(root,new Vector3(side*.11f,-.308f,.004f),new Vector3(.18f,.055f,.010f),pale);
            }
            CargoPart(root,new Vector3(0,-.085f,.012f),new Vector3(.18f,.195f,.013f),ochre);
            CargoPart(root,new Vector3(0,.033f,.012f),new Vector3(.105f,.06f,.013f),ochre);
            CargoPart(root,new Vector3(0,-.208f,.012f),new Vector3(.257f,.038f,.013f),ochre);
            CargoPart(root,new Vector3(0,-.251f,.012f),new Vector3(.026f,.029f,.013f),pale);
            CargoPart(root,new Vector3(0,-.085f,.021f),new Vector3(.031f,.121f,.008f),navy);
            CargoPart(root,new Vector3(.37f,-.075f,.005f),new Vector3(.020f,.51f,.009f),pale);
            // Original logistics categories use practical cargo symbols.
            var icon=Group(root,"Cargo type");icon.localPosition=new Vector3(.61f,-.06f,0);
            if(service==0)
            {
                CargoPart(icon,Vector3.zero,new Vector3(.23f,.26f,.012f),pale);
                CargoPart(icon,new Vector3(0,0,.009f),new Vector3(.057f,.19f,.008f),navy);
                CargoPart(icon,new Vector3(0,0,.010f),new Vector3(.18f,.055f,.008f),navy);
            }
            else if(service==1)
            {
                for(int n=0;n<3;n++)
                    CargoPart(icon,new Vector3(-.07f+n*.072f,-.06f+n*.05f,.005f),new Vector3(.037f,.12f+n*.10f,.009f),pale);
                CargoPart(icon,new Vector3(0,-.15f,.005f),new Vector3(.25f,.024f,.009f),pale);
            }
            else
            {
                CargoPart(icon,new Vector3(0,-.015f,.005f),new Vector3(.23f,.25f,.009f),pale);
                CargoPart(icon,new Vector3(0,-.015f,.012f),new Vector3(.17f,.19f,.007f),navy);
                CargoPart(icon,new Vector3(0,.126f,.004f),new Vector3(.09f,.035f,.010f),pale);
                var bolt=CargoPart(icon,new Vector3(0,-.015f,.019f),new Vector3(.05f,.15f,.008f),ochre).transform;
                bolt.localRotation=Quaternion.Euler(0,0,-21);
            }
        }

        void CargoServicePanel(Transform root,int service,string paint)
        {
            CargoPart(root,Vector3.zero,new Vector3(.62f,.64f,.026f),"#354b4c");
            CargoPart(root,new Vector3(0,0,.020f),new Vector3(.56f,.58f,.016f),paint);
            if(service==0)
            {
                CargoPart(root,new Vector3(0,.11f,.034f),new Vector3(.31f,.16f,.013f),"#bcbeb1");
                CargoPart(root,new Vector3(0,.11f,.045f),new Vector3(.11f,.095f,.010f),"#546e62");
                CargoPart(root,new Vector3(.17f,-.15f,.036f),new Vector3(.12f,.035f,.025f),"#a6afa5");
            }
            else
            {
                for(int n=0;n<7;n++)
                {
                    CargoPart(root,new Vector3(0,.19f-n*.055f,.036f),new Vector3(.39f,.033f,.018f),"#213637");
                    CargoPart(root,new Vector3(0,.205f-n*.055f,.046f),new Vector3(.40f,.012f,.036f),"#778b85");
                }
            }
            foreach(int s in new[]{-1,1})foreach(int e in new[]{-1,1})
                CargoPart(root,new Vector3(s*.244f,e*.249f,.037f),new Vector3(.019f,.019f,.008f),"#b5b9a8");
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
                CargoPart(parent,new Vector3(x+p[i].x*size,y+p[i].y*size,0),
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
