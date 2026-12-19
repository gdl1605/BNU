using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Reusable closed hard-surface meshes. The moving sensors and fans are attached by RaidView.
        void PropRivet(Vector3 p,Vector3 direction,float radius=.018f)
        {
            var d=direction.normalized;
            Shell(p,p+d*.009f,radius*2,radius*2,edge,1,8);
            Shell(p+d*.0091f,p+d*.010f,radius*.8f,radius*.8f,dark,1,6);
        }

        void PropRing(Vector3 p,float radius,float depth,Color c,float bore=.85f,int sides=16)
        {
            Shell(p-Vector3.up*(depth*.5f),p+Vector3.up*(depth*.5f),radius*2,radius*2,c,1,sides,bore);
        }

        public void Case(Transform root,Cache cache)
        {
            bool premium=cache.core || cache.loot.pool=="rare";
            Color stripe=Paint(cache.core?"#d986ff":premium?"#efbc5d":"#ed823e",.46f);
            Color indicator=Paint(cache.core?"#e0a2ff":premium?"#ffdb89":"#6de2d3",1);
            Color shell=Paint(premium?"#233c4a":"#2b3540",.44f);
            Color rim=Paint("#607581",.64f);
            // The two shells have distinct bevels, separated by a recessed rubber seal.
            Plate(0,.432f,0,1.59f,.736f,1.00f,shell);
            Plate(0,.770f,0,1.645f,.044f,1.045f,rubber);
            Plate(0,.862f,0,1.65f,.146f,1.06f,rim);
            Plate(0,.945f,0,1.404f,.034f,.836f,shell);
            Plate(0,.122f,0,1.64f,.117f,1.045f,rubber);
            for(int s=-1;s<=1;s+=2)
            {
                // Reinforced straps wrap over the lid and descend down both facades.
                Plate(s*.567f,.515f,0,.102f,.807f,1.072f,dark);
                Plate(s*.567f,.957f,0,.110f,.034f,1.008f,steel);
                Plate(s*.567f,.964f,0,.061f,.039f,.955f,stripe);
                for(int facing=-1;facing<=1;facing+=2)
                {
                    float z=facing*.552f;
                    Plate(s*.566f,.659f,z,.181f,.235f,.035f,graphite);
                    Plate(s*.566f,.678f,z+facing*.021f,.122f,.151f,.017f,rim);
                    Plate(s*.566f,.693f,z+facing*.034f,.069f,.078f,.011f,dark);
                    Plate(s*.566f,.614f,z+facing*.035f,.082f,.029f,.012f,stripe);
                    PropRivet(new Vector3(s*.566f,.752f,z+facing*.016f),Vector3.forward*facing,.012f);
                    // Corner feet and wear plates have inset dark centres.
                    Plate(s*.720f,.175f,facing*.436f,.203f,.193f,.214f,rim);
                    Plate(s*.721f,.168f,facing*.455f,.137f,.116f,.208f,rubber);
                }
                // Floating side carrying handle, with a real gap under the rubber grip.
                Shell(new Vector3(s*.808f,.529f,-.192f),new Vector3(s*.866f,.581f,-.192f),.064f,.064f,rim);
                Shell(new Vector3(s*.808f,.529f,.192f),new Vector3(s*.866f,.581f,.192f),.064f,.064f,rim);
                Shell(new Vector3(s*.866f,.581f,-.205f),new Vector3(s*.866f,.581f,.205f),.072f,.064f,rubber);
                // Lid hinges sit on the rear, with visible hinge pins.
                Shell(new Vector3(s*.49f-.081f,.799f,.551f),new Vector3(s*.49f+.081f,.799f,.551f),.068f,.068f,steel,1,12);
            }
            Plate(0,.583f,-.527f,.714f,.365f,.036f,graphite);
            Plate(-.126f,.608f,-.551f,.353f,.192f,.017f,dark);
            Plate(-.126f,.610f,-.563f,.299f,.143f,.008f,Paint("#123a40",.48f));
            Plate(-.200f,.626f,-.570f,.133f,.016f,.004f,indicator);
            Plate(-.225f,.592f,-.570f,.082f,.009f,.004f,indicator);
            Plate(-.106f,.593f,-.570f,.065f,.009f,.004f,edge);
            Plate(.202f,.625f,-.553f,.158f,.036f,.020f,stripe);
            Plate(.199f,.558f,-.554f,.153f,.026f,.018f,rubber);
            Plate(.246f,.559f,-.567f,.027f,.027f,.010f,indicator);
            Plate(0,.302f,-.523f,.622f,.102f,.022f,dark);
            for(int i=0;i<3;i++)
                Plate(-.202f+i*.095f,.304f,-.539f,.053f,.039f,.008f,i==2?indicator:stripe);
            // Lid panel and stamped barcode are visible when approaching from above.
            Plate(.013f,.969f,-.025f,.627f,.013f,.354f,graphite);
            Plate(.012f,.978f,-.025f,.496f,.009f,.258f,stripe);
            for(int i=0;i<7;i++) Plate(-.174f+i*.053f,.985f,-.045f,.012f,.004f,.166f,dark);
            Bake(root);
        }

        public void Airframe(Transform root,string type)
        {
            bool heavy=type=="heavy", hunter=type=="hunter";
            var panel=Paint(heavy?"#803c2a":hunter?"#51376b":"#34434c",.58f);
            var trim=Paint(heavy?"#e77638":hunter?"#bc7dff":"#ba8751",.64f);
            var lamp=Paint(hunter?"#d398ff":"#ff9a57",1);
            // A tapered upper hull, central equipment bay and bevelled lower keel.
            Shell(new Vector3(0,-.229f,-.074f),new Vector3(0,.134f,-.074f),1.235f,.914f,graphite,1.04f,12);
            Shell(new Vector3(0,.126f,-.085f),new Vector3(0,.271f,-.085f),1.225f,.890f,panel,.76f,12);
            Shell(new Vector3(0,-.232f,-.096f),new Vector3(0,-.302f,-.096f),.977f,.677f,rubber,.55f,12);
            Plate(0,.272f,-.091f,.522f,.027f,.553f,steel);
            Plate(0,.292f,-.090f,.334f,.018f,.419f,dark);
            for(int s=-1;s<=1;s+=2)
            {
                Plate(s*.348f,.164f,-.107f,.154f,.081f,.516f,panel,.83f);
                Plate(s*.368f,.210f,-.109f,.045f,.014f,.372f,trim);
                Plate(s*.383f,-.155f,.115f,.220f,.079f,.273f,rubber);
                // Every arm is triangulated, leaving air between the paired spars.
                for(int fore=-1;fore<=1;fore+=2)
                {
                    var motor=new Vector3(s*1.02f,.16f,fore*.72f);
                    Shell(new Vector3(s*.38f,.035f,fore*.21f),motor,.123f,.098f,steel,.84f);
                    Shell(new Vector3(s*.35f,-.109f,fore*.12f),motor-Vector3.up*.045f,.070f,.054f,dark,.85f);
                    Shell(new Vector3(s*.40f,.097f,fore*.22f),motor+Vector3.up*.038f,.046f,.024f,trim,.7f);
                    PropRing(motor,.168f,.186f,graphite,.63f,12);
                    // Open shrouds frame the independently animated rotors at y=.38.
                    PropRing(motor+Vector3.up*.153f,.506f,.083f,panel,.93f,20);
                    PropRing(motor+Vector3.up*.199f,.510f,.018f,steel,.95f,20);
                    if(heavy)
                    {
                        Shell(motor+new Vector3(-.34f,-.02f,0),motor+new Vector3(.34f,-.02f,0),.067f,.052f,rubber);
                        Plate(s*1.02f,.16f,fore*.72f+.45f,.233f,.107f,.074f,panel);
                    }
                }
                // Navigation lights sit on the leading edge of the shoulder armour.
                Plate(s*.43f,.029f,.339f,.108f,.043f,.041f,lamp);
                Plate(s*.425f,-.129f,-.422f,.104f,.052f,.058f,steel);
                for(int j=0;j<3;j++)
                {
                    Plate(s*.525f,.061f,-.265f+j*.111f,.058f,.079f,.055f,dark);
                    Plate(s*.553f,.077f,-.265f+j*.111f,.014f,.019f,.037f,edge);
                }
                // Folding landing skids below the hull.
                Shell(new Vector3(s*.423f,-.196f,-.26f),new Vector3(s*.553f,-.504f,-.226f),.066f,.057f,steel);
                Shell(new Vector3(s*.420f,-.17f,.255f),new Vector3(s*.553f,-.504f,.276f),.066f,.057f,steel);
                Plate(s*.555f,-.514f,.022f,.083f,.061f,.657f,rubber);
            }
            // Layered eye shroud leaves the live warning sensor exposed at z=.49.
            Tube(0,0,.390f,.513f,.169f,graphite,.78f);
            Tube(0,0,.473f,.473f,.025f,steel,.84f);
            Tube(0,0,.490f,.433f,.015f,trim,.89f);
            Tube(.279f,-.132f,.399f,.087f,.067f,steel);
            Tube(.279f,-.132f,.437f,.059f,.017f,Paint("#6be6e0",1));
            // Rear cooling fins give the silhouette a directional tail.
            Plate(0,.047f,-.501f,.413f,.171f,.224f,graphite,.68f);
            for(int j=-2;j<=2;j++)
                Plate(j*.077f,.132f,-.529f,.025f,.110f,.224f,steel);
            if(heavy)
            {
                // The heavy has a low armoured brow and a ventral power module.
                Plate(0,.199f,.278f,.912f,.115f,.243f,panel,.77f);
                Plate(0,-.292f,-.126f,.676f,.134f,.439f,panel);
                for(int j=-2;j<=2;j++) Plate(j*.102f,-.366f,-.126f,.041f,.029f,.310f,trim);
            }
            else if(hunter)
            {
                // Pursuers carry swept stabiliser fins and paired spectrum antennae.
                for(int s=-1;s<=1;s+=2)
                {
                    Shell(new Vector3(s*.274f,.177f,-.326f),new Vector3(s*.635f,.463f,-.57f),.11f,.033f,panel,.19f);
                    Shell(new Vector3(s*.213f,.263f,-.198f),new Vector3(s*.259f,.561f,-.241f),.017f,.017f,steel,.48f);
                    Plate(s*.259f,.556f,-.241f,.028f,.039f,.028f,lamp);
                }
            }
            else
            {
                Plate(0,.309f,-.257f,.174f,.074f,.151f,panel);
                Plate(0,.346f,-.281f,.091f,.013f,.058f,Paint("#61d7cb",1));
            }
            Bake(root);
        }
    }
}
