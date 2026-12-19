using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Added before the base mesh is baked. Upgrades share its material and draw call.
        public void FitMods(string model,float length,int tier)
        {
            if(tier<1) return;
            var olive=Paint("#6d7155",.1f);
            var strap=Paint("#333e35",.07f);
            var titanium=Paint("#899397",.71f);
            var copper=Paint("#b37b4a",.63f);
            var marking=Paint("#c7bb91",.16f);
            bool heavy=model=="lmg", scatter=model=="scatter", cell=model=="rail";
            // Quick-pull loops have an open centre, a cloth reinforcement and a rubber grip.
            if(scatter)
            {
                // Four restrained colour-coded loading tubes sit along the left receiver.
                Plate(-.127f,-.004f,.316f,.036f,.079f,.239f,strap);
                for(int j=0;j<4;j++)
                {
                    float z=.224f+j*.052f;
                    Shell(new Vector3(-.149f,-.035f,z),new Vector3(-.149f,.032f,z),.035f,.035f,copper,1,20);
                    Shell(new Vector3(-.149f,.028f,z),new Vector3(-.149f,.038f,z),.038f,.038f,titanium,1,20);
                    Shell(new Vector3(-.149f,-.039f,z),new Vector3(-.149f,-.026f,z),.038f,.038f,olive,1,16);
                    Plate(-.172f,-.002f,z,.009f,.025f,.017f,rubber);
                }
                ModLoop(new Vector3(0,-.315f,.491f),.046f,.039f,strap);
            }
            else if(heavy)
            {
                // The drum gets protected end caps, a visible webbing loop and amber witness marks.
                foreach(int side in new[]{-1,1})
                {
                    Shell(new Vector3(side*.173f,-.184f,.441f),new Vector3(side*.185f,-.184f,.441f),.244f,.244f,olive,1,28,.84f);
                    for(int j=0;j<3;j++)
                        Plate(side*.188f,-.205f+j*.025f,.445f,.008f,.009f,.075f,marking);
                }
                ModLoop(new Vector3(0,-.345f,.452f),.071f,.045f,strap);
                Plate(0,-.307f,.452f,.129f,.028f,.08f,olive);
            }
            else
            {
                float y=model=="smg"?-.356f:cell?-.246f:-.275f;
                float z=model=="smg"?.507f:cell?.436f:.474f;
                float w=cell?.187f:.119f;
                Plate(0,y,z,w,.038f,.147f,strap);
                Plate(0,y-.024f,z,w+.008f,.013f,.149f,olive);
                ModLoop(new Vector3(0,y-.059f,z+.006f),w*.34f,.032f,strap);
                foreach(int side in new[]{-1,1})
                {
                    Plate(side*(w*.5f+.006f),y+.008f,z,.011f,.04f,.095f,olive);
                    for(int j=0;j<4;j++)
                        Plate(side*(w*.5f+.013f),y+.008f,z-.034f+j*.021f,.004f,.016f,.006f,marking);
                }
            }
            // A fastener and short identification stripe stay readable in the held view.
            foreach(int side in new[]{-1,1})
            {
                Plate(side*.108f,.014f,.205f,.015f,.043f,.068f,strap);
                Plate(side*.118f,.016f,.204f,.006f,.012f,.043f,olive);
                Shell(new Vector3(side*.112f,-.003f,.205f),new Vector3(side*.122f,-.003f,.205f),.009f,.009f,titanium,1,12);
            }
            // The matching fitted collar is visible above the magazine in the normal held view.
            foreach(int side in new[]{-1,1}) {
                Plate(side*.11f,-.015f,.404f,.017f,.057f,.089f,olive);
                Plate(side*.122f,-.013f,.402f,.005f,.043f,.065f,strap);
                for(int j=0;j<3;j++)
                    Plate(side*.126f,-.013f,.38f+j*.022f,.004f,.027f,.007f,marking);
            }
            if(tier<2) return;
            // Machined recoil buffer, broad side fins and retained mounting bolts.
            foreach(int side in new[]{-1,1})
            {
                Plate(side*.099f,.047f,.36f,.021f,.071f,.22f,graphite);
                for(int j=0;j<6;j++)
                {
                    float z=.274f+j*.033f;
                    Plate(side*.115f,.047f,z,.031f,.083f,.012f,titanium,.88f);
                    Plate(side*.134f,.049f,z,.006f,.057f,.008f,steel);
                }
                for(int j=0;j<2;j++)
                    Shell(new Vector3(side*.115f,.052f,.257f+j*.205f),new Vector3(side*.137f,.052f,.257f+j*.205f),.017f,.017f,dark,1,12);
            }
            Plate(0,.042f,.106f,.13f,.049f,.092f,steel);
            Plate(0,.071f,.106f,.114f,.012f,.083f,rubber);
            if(tier==2)
            {
                // The muzzle brake is a small open cage. Its honeycomb face has seven through-holes.
                float radius=scatter?.081f:.071f;
                Tube(0,.005f,length+.035f,radius*2,.106f,graphite,.82f);
                Tube(0,.005f,length+.083f,radius*2.04f,.014f,titanium,.88f);
                Tube(0,.005f,length-.012f,radius*1.92f,.017f,steel,.78f);
                for(int j=0;j<6;j++)
                {
                    float a=j*Mathf.PI/3;
                    var center=new Vector3(Mathf.Cos(a)*radius*.58f,.005f+Mathf.Sin(a)*radius*.58f,length+.089f);
                    Shell(center-Vector3.forward*.005f,center+Vector3.forward*.005f,radius*.48f,radius*.48f,titanium,1,6,.67f);
                    var spoke=new Vector3(Mathf.Cos(a)*radius*.91f,.005f+Mathf.Sin(a)*radius*.91f,length-.004f);
                    Shell(spoke,spoke+Vector3.forward*.083f,.012f,.012f,steel,1,10);
                }
                Shell(new Vector3(0,.005f,length+.084f),new Vector3(0,.005f,length+.095f),radius*.45f,radius*.45f,titanium,1,6,.7f);
                return;
            }
            // Tier three uses a graphite insulated suppressor in place of the brake.
            var graphiteCoat=Paint("#3a4145",.24f);
            var insulation=Paint("#474d43",.09f);
            var gold=Paint("#b69a59",.64f);
            float diameter=scatter?.166f:heavy?.151f:.139f;
            Tube(0,.005f,length+.073f,diameter,.214f,graphiteCoat,.45f);
            Tube(0,.005f,length-.026f,diameter*1.025f,.024f,steel,.70f);
            Tube(0,.005f,length+.168f,diameter*1.02f,.022f,graphite,.5f);
            Tube(0,.005f,length+.18f,diameter*.9f,.008f,steel,.58f);
            for(int j=0;j<6;j++)
                Tube(0,.005f,length+.007f+j*.023f,diameter*1.035f,.018f,j%2==0?insulation:strap,.88f);
            // Two gold bands and a riveted matte nameplate visibly identify the final tier.
            Tube(0,.005f,length+.141f,diameter*1.05f,.013f,gold,.86f);
            Tube(0,.005f,length-.023f,diameter*1.035f,.009f,gold,.88f);
            foreach(int side in new[]{-1,1})
            {
                Plate(side*diameter*.535f,.005f,length+.077f,.009f,.036f,.073f,graphite);
                Plate(side*diameter*.57f,.005f,length+.077f,.004f,.027f,.064f,gold);
                for(int j=0;j<4;j++)
                    Plate(side*diameter*.58f,.005f,length+.055f+j*.014f,.003f,.01f,.003f,dark);
                Plate(side*.108f,.049f,.317f,.009f,.014f,.068f,gold);
            }
        }

        void ModLoop(Vector3 center,float halfWidth,float halfHeight,Color tint)
        {
            for(int j=0;j<20;j++)
            {
                float a=j*Mathf.PI/10,b=(j+1)*Mathf.PI/10;
                var p=center+new Vector3(Mathf.Cos(a)*halfWidth,Mathf.Sin(a)*halfHeight,0);
                var q=center+new Vector3(Mathf.Cos(b)*halfWidth,Mathf.Sin(b)*halfHeight,0);
                Shell(p,q,.012f,.016f,tint,1,10);
                if(j%4==1) Shell(p+Vector3.back*.008f,q+Vector3.back*.008f,.002f,.002f,Paint("#8f967f",.08f),1,6);
            }
        }
    }
}
