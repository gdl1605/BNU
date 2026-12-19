using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        void SurveyTopBolt(float x,float z)
        {
            var p=new Vector3(x,.370f,z);
            Shell(p,p+Vector3.up*.009f,.027f,.027f,steel,1,12);
            Shell(p+Vector3.up*.009f,p+Vector3.up*.010f,.012f,.012f,dark,1,6);
        }
        public void SurveyCase(Transform root)
        {
            Color casing=Paint("#34464c",.48f),rim=Paint("#788a87",.66f),seal=Paint("#d9963e",.36f),
                gold=Paint("#e4b257",.67f),lamp=Paint("#ffc36c",1),slate=Paint("#1b3037",.24f);
            // Chamfered shallow shells sit on recessed feet; the amber gasket is a real separated layer.
            Plate(0,.043f,0,.854f,.086f,.554f,rubber);
            Plate(0,.165f,0,.856f,.207f,.552f,casing);
            Plate(0,.270f,0,.880f,.021f,.579f,seal);
            Plate(0,.306f,0,.890f,.057f,.587f,rim);
            Plate(0,.345f,0,.844f,.035f,.543f,casing);
            Plate(0,.364f,0,.683f,.015f,.424f,graphite);
            Plate(0,.373f,0,.624f,.010f,.377f,slate);
            for(int side=-1;side<=1;side+=2)
            {
                for(int end=-1;end<=1;end+=2)
                {
                    // Modular bumper corners have ribbed rubber pads under a screwed steel cap.
                    Plate(side*.377f,.105f,end*.245f,.160f,.172f,.130f,rubber);
                    Plate(side*.380f,.214f,end*.248f,.151f,.105f,.133f,rim);
                    Plate(side*.394f,.212f,end*.285f,.096f,.067f,.033f,casing);
                    Plate(side*.382f,.341f,end*.245f,.151f,.049f,.133f,rim);
                    Plate(side*.380f,.352f,end*.245f,.094f,.030f,.088f,casing);
                    for(int rib=0;rib<3;rib++)
                        Plate(side*.384f,.067f+rib*.026f,end*.285f,.104f,.008f,.014f,graphite);
                    SurveyTopBolt(side*.379f,end*.245f);
                    // Front and rear latches remain distinct from the waterproof seal.
                    Plate(side*.258f,.249f,end*.294f,.095f,.105f,.027f,graphite);
                    Plate(side*.258f,.264f,end*.300f,.067f,.058f,.016f,rim);
                    Plate(side*.258f,.278f,end*.305f,.040f,.025f,.008f,seal);
                    PropRivet(new Vector3(side*.258f,.222f,end*.298f),Vector3.forward*end,.007f);
                }
                // Recessed carry ears have a genuine gap under the crossbar, entirely within the chassis width.
                var a=new Vector3(side*.427f,.20f,-.126f);
                var b=new Vector3(side*.447f,.235f,-.126f);
                var c=new Vector3(side*.447f,.235f,.126f);
                var d=new Vector3(side*.427f,.20f,.126f);
                Shell(a,b,.022f,.025f,rim,1,12);Shell(b,c,.027f,.025f,rubber,1,12);Shell(c,d,.022f,.025f,rim,1,12);
                Plate(side*.429f,.169f,0,.012f,.08f,.211f,graphite);
                for(int groove=0;groove<4;groove++)
                    Plate(side*.449f,.235f,-.078f+groove*.052f,.012f,.032f,.008f,rim);
                // Long side ventilation recesses are gasket-sealed, with captive end screws.
                Plate(side*.434f,.145f,0,.014f,.059f,.188f,dark);
                for(int vent=0;vent<5;vent++)
                    Plate(side*.444f,.147f,-.07f+vent*.035f,.005f,.034f,.013f,casing);
                PropRivet(new Vector3(side*.44f,.146f,-.105f),Vector3.right*side,.005f);
                PropRivet(new Vector3(side*.44f,.146f,.105f),Vector3.right*side,.005f);
            }
            foreach(int face in new[]{-1,1})
            {
                // Each visible face carries the same amber classification marks, with an inset status terminal.
                float z=face*.282f;
                Plate(0,.17f,z,.370f,.093f,.023f,graphite);
                Plate(-.054f,.178f,z+face*.015f,.205f,.053f,.009f,slate);
                Plate(-.09f,.19f,z+face*.022f,.091f,.008f,.004f,lamp);
                Plate(-.107f,.171f,z+face*.022f,.056f,.005f,.004f,edge);
                Plate(-.024f,.171f,z+face*.022f,.048f,.005f,.004f,gold);
                for(int bar=0;bar<3;bar++)Plate(.091f+bar*.025f,.181f,z+face*.018f,.012f,.027f,.008f,bar==2?lamp:seal);
                Plate(0,.099f,z,.218f,.014f,.012f,seal);
                for(int notch=0;notch<8;notch++)
                    Plate(-.069f+notch*.018f,.128f,z+face*.014f,notch%3==0?.009f:.004f,.011f,.003f,edge);
            }
            // Gold microcircuit icon is embossed into the recessed lid, readable when looking down from above.
            Plate(-.079f,.386f,0,.181f,.008f,.181f,gold);
            Plate(-.079f,.391f,0,.147f,.004f,.147f,graphite);
            Plate(-.079f,.395f,0,.103f,.004f,.103f,gold);
            for(int side=-1;side<=1;side+=2)
                for(int pin=0;pin<5;pin++)
                {
                    float v=-.055f+pin*.0275f;
                    Plate(-.079f+side*.109f,.387f,v,.032f,.005f,.010f,gold);
                    Plate(-.079f+v,.387f,side*.109f,.010f,.005f,.032f,gold);
                }
            // Antenna glyph uses open arcs instead of a solid badge, beside a ruled survey map.
            var mast=new Vector3(.193f,.392f,-.018f);
            Shell(mast-Vector3.forward*.057f,mast+Vector3.forward*.042f,.009f,.009f,gold,1,8);
            for(int ring=0;ring<2;ring++)
            {
                float r=.036f+ring*.024f;
                for(int seg=0;seg<12;seg++)
                {
                    float a=(-65+seg*130f/12)*Mathf.Deg2Rad,b=(-65+(seg+1)*130f/12)*Mathf.Deg2Rad;
                    var p=mast+new Vector3(Mathf.Cos(a)*r,0,Mathf.Sin(a)*r);
                    var q=mast+new Vector3(Mathf.Cos(b)*r,0,Mathf.Sin(b)*r);
                    Shell(p,q,.004f,.004f,gold,1,6);
                }
            }
            for(int row=0;row<3;row++)
                Plate(.12f,.387f,-.14f+row*.016f,.13f-row*.019f,.003f,.004f,edge);
            Plate(0,.384f,.161f,.426f,.004f,.012f,seal);
            for(int j=0;j<4;j++)
                Plate(-.24f+j*.028f,.386f,-.149f,.012f,.004f,.047f,j==0?lamp:rim);
            Bake(root);
        }
    }
}
