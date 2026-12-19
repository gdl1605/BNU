using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        public void FullBody(Transform root,Operator role)
        {
            sleeve=Color.Lerp(Paint(role.color,.09f),Paint("#46534c",.09f),.66f);
            var visor=Paint("#114654",.91f);
            var bright=Paint("#5bb1b6",.8f);
            float width=role.id=="rock"?.54f:role.id=="swift"?.434f:.48f;
            Shell(new Vector3(0,-.29f,0),new Vector3(0,.196f,0),width*.81f,.275f,rubber,1.24f,12);
            Plate(0,.002f,.162f,width*.86f,.442f,.182f,graphite);
            Shell(new Vector3(0,-.198f,-.032f),new Vector3(0,.17f,-.032f),width*.93f,.304f,cloth,1.04f);
            Plate(0,.052f,-.171f,width*.74f,.251f,.061f,graphite);
            Plate(0,.052f,-.205f,width*.65f,.215f,.019f,steel);
            Plate(0,.111f,-.205f,.25f,.056f,.015f,dark);
            for(int i=0;i<3;i++) Plate(-.081f+i*.028f,.111f,-.216f,.016f,.026f,.005f,glow);
            for(int i=-2;i<=2;i++)
            {
                Plate(i*.081f,-.172f,-.164f,.073f,.172f,.098f,rubber);
                Plate(i*.081f,-.14f,-.215f,.064f,.058f,.011f,steel);
                Plate(i*.081f,-.189f,-.22f,.018f,.058f,.009f,dark);
            }
            for(int i=0;i<4;i++) Plate(0,.057f-i*.036f,-.206f,width*.57f,.012f,.012f,steel);
            Shell(new Vector3(0,.16f,0),new Vector3(0,.316f,-.013f),.21f,.205f,dark,.83f,16);
            for(int i=0;i<3;i++) Shell(new Vector3(0,.18f+i*.022f,0),new Vector3(0,.222f+i*.022f,0),
                .355f-i*.017f,.279f-i*.016f,i==1?sleeve:cloth,.79f,12);
            // Ballistic helmet, curved visor, respirator and ear assemblies.
            Shell(new Vector3(0,.265f,-.03f),new Vector3(0,.44f,-.03f),.189f,.206f,rubber,1.26f,14);
            Shell(new Vector3(0,.335f,-.045f),new Vector3(0,.415f,-.045f),.243f,.282f,visor,1.04f,24);
            Shell(new Vector3(0,.388f,-.053f),new Vector3(0,.406f,-.053f),.247f,.275f,bright,1,24);
            Shell(new Vector3(0,.406f,-.031f),new Vector3(0,.478f,-.031f),.282f,.329f,graphite,.9f,16);
            Shell(new Vector3(0,.475f,-.031f),new Vector3(0,.528f,-.031f),.254f,.298f,steel,.72f,14);
            Shell(new Vector3(0,.525f,-.031f),new Vector3(0,.542f,-.031f),.183f,.212f,graphite,.52f,12);
            Plate(0,.426f,-.177f,.21f,.026f,.059f,steel);
            Plate(0,.459f,-.19f,.072f,.064f,.04f,dark);
            Plate(0,.462f,-.218f,.037f,.028f,.022f,sleeve);
            Shell(new Vector3(0,.257f,-.109f),new Vector3(0,.35f,-.124f),.107f,.11f,graphite,1.22f);
            for(int i=0;i<3;i++) Plate(0,.286f+i*.016f,-.174f,.064f,.008f,.012f,dark);
            foreach(int s in new[]{-1,1})
            {
                Plate(.126f*s,.391f,-.022f,.054f,.136f,.112f,dark);
                Plate(.143f*s,.385f,-.051f,.034f,.092f,.086f,steel);
                Plate(.132f*s,.38f,-.097f,.029f,.061f,.012f,sleeve);
                Shell(new Vector3(.122f*s,.369f,-.071f),new Vector3(.063f*s,.294f,-.145f),.048f,.041f,steel);
                Tube(.073f*s,.305f,-.149f,.053f,.029f,dark);
                Tube(.073f*s,.305f,-.167f,.031f,.011f,steel);
                Plate(.175f*s,.05f,-.134f,.055f,.328f,.063f,dark);
                Plate(.175f*s,.092f,-.17f,.058f,.071f,.023f,steel);
                var shoulder=new Vector3(s*width*.49f,.104f,0);
                var elbow=new Vector3(s*.34f,-.152f,-.093f);
                var hand=s<0?new Vector3(-.219f,-.055f,-.321f):new Vector3(.123f,-.143f,-.307f);
                Shell(shoulder,elbow,.175f,.17f,sleeve,.82f,20);
                Shell(shoulder+Vector3.up*.068f,Vector3.Lerp(shoulder,elbow,.35f),.205f,.218f,graphite,1.04f);
                Shell(Vector3.Lerp(shoulder,elbow,.29f),Vector3.Lerp(shoulder,elbow,.38f),.218f,.23f,sleeve,1.04f);
                Shell(elbow,hand,.146f,.15f,cloth,.64f,20);
                Shell(Vector3.Lerp(elbow,hand,.2f),Vector3.Lerp(elbow,hand,.7f),.168f,.153f,graphite,.78f);
                Shell(Vector3.Lerp(elbow,hand,.78f),hand,.104f,.118f,rubber,1,10);
                Plate(hand.x,hand.y,hand.z,.112f,.114f,.092f,rubber);
                for(int j=0;j<4;j++) Plate(hand.x+.026f*j-.038f,hand.y+.019f,-.369f,.023f,.081f,.031f,cloth);
            }
            if (role.id=="tech" || role.id=="guide")
            {
                Plate(.217f,.194f,.108f,.088f,.149f,.086f,steel);
                Shell(new Vector3(.217f,.21f,.11f),new Vector3(.301f,.49f,.13f),.018f,.018f,dark,.55f);
            }
            if(role.id=="swift") for(int i=-1;i<=1;i++) Tube(i*.049f,.448f,-.225f,.042f,.058f,glow);
            if(role.id=="medic") {
                Plate(.258f,.115f,-.113f,.092f,.029f,.014f,glow);
                Plate(.258f,.115f,-.113f,.029f,.092f,.014f,glow);
            }
            if(role.id=="rock") Plate(0,.25f,-.19f,.304f,.094f,.049f,steel);
            // Stitching, soft seams and nonmetallic cloth make the plate carrier sit on a body.
            foreach(int sign in new[]{-1,1}) {
                for(int j=0;j<12;j++) {
                    float y=.136f-j*.022f;
                    Plate(sign*(width*.36f),y,-.206f,.0025f,.009f,.004f,Paint("#727c6e",.09f));
                }
                Shell(new Vector3(sign*.092f,.204f,-.096f),new Vector3(sign*.139f,.156f,-.17f),.013f,.01f,cloth,1,14);
                // Helmet suspension and cheek pieces sit around the face rather than filling it.
                Shell(new Vector3(sign*.126f,.381f,-.127f),new Vector3(sign*.074f,.285f,-.16f),.013f,.012f,rubber,1,16);
                Tube(sign*.1f,.414f,-.18f,.008f,.006f,edge);
                Plate(sign*.249f,.112f,-.107f,.037f,.068f,.006f,Paint("#b8bda7",.08f));
                for(int j=0;j<4;j++) Plate(sign*.249f,.134f-j*.012f,-.111f,.025f,.002f,.003f,cloth);
            }
            UniformDetail(role,width);
            Bake(root);
        }

        // Each limb follows its own anatomical axis. Fold cuffs and straps sit on that axis.
        void UniformLeg(int side,Operator role)
        {
            bool heavy=role.id=="rock";
            float x=side*.117f, step=side<0?-.055f:.031f;
            var hip=new Vector3(x,-.29f,.006f);
            var knee=new Vector3(side*.149f,-.735f,step-.027f);
            var ankle=new Vector3(side*.171f,-1.162f,step+.013f);
            var upper=(knee-hip).normalized;
            var lower=(ankle-knee).normalized;
            float size=heavy?.245f:.208f;
            var fabric=Color.Lerp(sleeve,cloth,.71f);
            Shell(hip,knee,size,.252f,fabric,.77f,16);
            Shell(knee,ankle,size*.78f,.184f,fabric,.69f,16);
            // Raised, irregular diagonal folds break up the silhouette of the textile.
            for(int j=0;j<4;j++)
            {
                var p=Vector3.Lerp(hip,knee,.22f+j*.174f);
                Shell(p-upper*.012f,p+upper*.018f,size*(.94f-j*.042f),.246f-j*.013f,
                    j%2==0?Color.Lerp(fabric,edge,.10f):cloth,.96f,16);
            }
            for(int j=0;j<5;j++)
            {
                var p=Vector3.Lerp(knee,ankle,.20f+j*.15f);
                Shell(p-lower*.007f,p+lower*.017f,size*(.78f-j*.033f),.179f-j*.008f,
                    j%2==0?fabric:cloth,.94f,14);
            }
            // Separate side cargo pocket, closure flap and woven retention strap.
            Plate(side*.229f,-.477f,step+.009f,.103f,.211f,.156f,rubber,.9f);
            Plate(side*.245f,-.393f,step-.012f,.105f,.048f,.154f,fabric);
            Plate(side*.259f,-.44f,step-.078f,.044f,.071f,.017f,graphite);
            Plate(side*.259f,-.452f,step-.09f,.027f,.026f,.009f,steel);
            for(int j=0;j<3;j++)
                Shell(new Vector3(side*.27f,-.505f+j*.029f,step-.055f),
                    new Vector3(side*.27f,-.506f+j*.029f,step+.055f),.005f,.006f,edge,1,8);
            Shell(knee+Vector3.up*.055f,knee+Vector3.down*.058f,.197f,.221f,dark,1,14);
            Plate(knee.x,knee.y,step-.127f,heavy?.183f:.151f,.191f,.062f,graphite,.91f);
            Plate(knee.x,knee.y+.008f,step-.162f,heavy?.15f:.121f,.139f,.026f,steel,.89f);
            Plate(knee.x,knee.y+.049f,step-.178f,.078f,.011f,.008f,sleeve);
            for(int s=-1;s<=1;s+=2)
                Tube(knee.x+s*.047f,knee.y-.047f,step-.18f,.012f,.007f,edge);
            // Ankle flex bellows, shaped protective boot and segmented outsole.
            Shell(ankle+Vector3.up*.037f,ankle-Vector3.up*.09f,.159f,.183f,rubber,.9f,14);
            for(int j=0;j<3;j++)
                Shell(ankle+Vector3.up*(.023f-j*.024f),ankle+Vector3.up*(.009f-j*.024f),
                    .168f,.193f,j%2==0?graphite:dark,1,14);
            var boot=new Vector3(ankle.x,-1.249f,step-.054f);
            Shell(boot+new Vector3(0,0,.12f),boot+new Vector3(0,0,-.16f),.178f,.119f,rubber,.89f,14);
            Shell(boot+new Vector3(0,.012f,-.052f),boot+new Vector3(0,.004f,-.175f),.177f,.105f,graphite,.79f,16);
            Plate(boot.x,-1.307f,boot.z-.018f,.189f,.025f,.309f,dark,.94f);
            Plate(boot.x,-1.288f,boot.z-.019f,.185f,.019f,.305f,steel,.95f);
            for(int j=0;j<6;j++)
            {
                float z=boot.z+.095f-j*.05f;
                Plate(boot.x,-1.317f,z,.186f,.007f,.023f,rubber,.97f);
                // Crossed laces follow the pitched instep.
                if(j<4)
                {
                    float y=-1.187f-j*.012f;
                    Shell(new Vector3(boot.x-.05f,y,z-.027f),new Vector3(boot.x+.05f,y-.012f,z-.052f),.008f,.008f,edge,1,8);
                    Shell(new Vector3(boot.x+.05f,y,z-.027f),new Vector3(boot.x-.05f,y-.012f,z-.052f),.008f,.008f,cloth,1,8);
                }
            }
            Plate(ankle.x+side*.081f,-1.186f,step+.006f,.011f,.088f,.078f,graphite);
            Plate(ankle.x+side*.089f,-1.185f,step+.008f,.009f,.048f,.034f,sleeve);
            // Combat holster stays on the outside of the right thigh.
            if(side>0)
            {
                Plate(.249f,-.482f,-.084f,.109f,.24f,.095f,dark,.88f);
                Plate(.248f,-.365f,-.087f,.078f,.095f,.078f,graphite,.91f);
                Plate(.254f,-.352f,-.136f,.085f,.029f,.048f,steel);
                for(int j=0;j<2;j++)
                    Shell(new Vector3(.138f,-.446f-j*.114f,-.012f),new Vector3(.139f,-.474f-j*.114f,-.012f),
                        .257f,.235f,cloth,1,14);
            }
        }

        void UniformDetail(Operator role,float width)
        {
            var olive=Paint("#5e6858",.12f);
            var patch=Paint(role.id=="medic"?"#dce8df":"#bfc8b8",.12f);
            // Rounded pelvis and a contoured utility belt connect jacket and legs.
            Shell(new Vector3(0,-.19f,.007f),new Vector3(0,-.365f,.009f),width*.83f,.261f,cloth,.9f,16);
            Shell(new Vector3(0,-.256f,0),new Vector3(0,-.304f,0),width*.90f,.308f,dark,.98f,20);
            Plate(0,-.283f,-.163f,.104f,.055f,.021f,steel);
            Plate(0,-.283f,-.178f,.064f,.028f,.008f,graphite);
            for(int j=-2;j<=2;j++)
            {
                if(j==0)continue;
                Plate(j*.073f,-.282f,-.157f,.014f,.067f,.021f,olive);
            }
            UniformLeg(-1,role);UniformLeg(1,role);
            // Broad harness webbing, stitched trim and quick-release shoulder buckles.
            foreach(int s in new[]{-1,1})
            {
                Shell(new Vector3(s*.177f,.17f,-.115f),new Vector3(s*.145f,-.16f,-.202f),.038f,.023f,olive,1,10);
                Plate(s*.152f,.075f,-.217f,.048f,.066f,.02f,steel);
                Plate(s*.152f,.075f,-.229f,.026f,.035f,.009f,dark);
                for(int j=0;j<5;j++)
                    Plate(s*.168f,.128f-j*.052f,-.229f,.006f,.019f,.004f,edge);
                Plate(s*(width*.48f),.13f,-.11f,.074f,.065f,.041f,sleeve);
                Tube(s*.101f,.406f,-.181f,.012f,.009f,edge);
                // Segmented seams along the shoulders and sleeves.
                var a=new Vector3(s*width*.51f,.102f,-.078f);
                var b=new Vector3(s*.33f,-.116f,-.151f);
                Shell(a,b,.013f,.012f,olive,1,8);
                for(int j=0;j<4;j++)
                {
                    var p=Vector3.Lerp(a,b,.28f+j*.18f);
                    Shell(p,p+new Vector3(s*.028f,-.011f,.004f),.011f,.008f,edge,1,8);
                }
                Plate(s*.322f,-.074f,-.163f,.058f,.074f,.015f,graphite);
                for(int j=0;j<3;j++) Plate(s*.322f,-.055f-j*.018f,-.174f,.044f,.004f,.003f,sleeve);
            }
            // Back panel remains detailed when the viewer rotates the operator.
            Plate(0,.016f,.247f,width*.64f,.376f,.16f,rubber,.93f);
            Plate(0,.032f,.335f,width*.56f,.303f,.022f,graphite);
            for(int j=0;j<6;j++)
                Plate(0,.143f-j*.045f,.352f,width*.47f,.013f,.012f,steel);
            foreach(int s in new[]{-1,1})
            {
                Shell(new Vector3(s*.128f,.19f,.225f),new Vector3(s*.138f,-.18f,.27f),.026f,.024f,olive,1,8);
                Plate(s*.164f,-.048f,.287f,.074f,.22f,.11f,cloth);
                Plate(s*.165f,-.035f,.348f,.061f,.045f,.012f,sleeve);
            }
            // Different equipment changes silhouettes as well as uniform colours.
            if(role.id=="rock")
            {
                Plate(0,-.033f,-.233f,.307f,.307f,.061f,graphite,.93f);
                Plate(0,-.034f,-.269f,.254f,.245f,.022f,steel,.96f);
                Plate(0,-.254f,-.201f,.234f,.154f,.057f,graphite,.84f);
                foreach(int s in new[]{-1,1})
                {
                    Plate(s*.298f,.13f,-.023f,.126f,.19f,.254f,steel,.91f);
                    Plate(s*.30f,.179f,-.126f,.104f,.033f,.03f,sleeve);
                    Plate(s*.116f,.358f,-.183f,.051f,.164f,.056f,graphite);
                }
                Plate(0,.432f,-.207f,.207f,.022f,.066f,graphite);
            }
            else if(role.id=="swift")
            {
                for(int j=-1;j<=1;j++)
                {
                    Tube(j*.065f,.446f,-.215f,.057f,.069f,dark);
                    Tube(j*.065f,.446f,-.254f,.042f,.009f,glow);
                }
                // Soft neck scarf and lightweight asymmetric shoulder guards.
                Shell(new Vector3(0,.212f,-.011f),new Vector3(0,.277f,-.011f),.281f,.264f,olive,.94f,18);
                Shell(new Vector3(.12f,.22f,.11f),new Vector3(.24f,-.012f,.187f),.091f,.037f,olive,.55f,12);
                Plate(-.212f,-.334f,.079f,.096f,.22f,.111f,graphite,.76f);
                for(int j=0;j<4;j++)Plate(-.213f,-.292f-j*.03f,.141f,.059f,.009f,.01f,sleeve);
            }
            else if(role.id=="medic")
            {
                Plate(0,-.01f,.357f,.224f,.235f,.08f,patch,.93f);
                Plate(0,.012f,.402f,.122f,.029f,.009f,sleeve);
                Plate(0,.012f,.402f,.029f,.122f,.009f,sleeve);
                Plate(.255f,-.329f,-.015f,.12f,.23f,.14f,patch,.91f);
                for(int j=0;j<3;j++)
                {
                    Tube(-.155f+j*.048f,-.118f,-.242f,.032f,.058f,patch);
                    Tube(-.155f+j*.048f,-.118f,-.274f,.031f,.016f,glow);
                }
                Plate(0,.452f,-.218f,.074f,.016f,.007f,patch);
                Plate(0,.452f,-.218f,.016f,.056f,.007f,patch);
            }
            else if(role.id=="tech")
            {
                Plate(0,.047f,.379f,.229f,.275f,.089f,graphite);
                for(int j=-1;j<=1;j++)
                {
                    Plate(j*.069f,.034f,.431f,.049f,.198f,.026f,steel);
                    Plate(j*.069f,.096f,.45f,.027f,.031f,.009f,sleeve);
                }
                Shell(new Vector3(-.197f,.119f,.31f),new Vector3(-.197f,.397f,.31f),.051f,.051f,steel,1,16);
                Shell(new Vector3(-.197f,.398f,.31f),new Vector3(-.197f,.514f,.31f),.014f,.014f,dark,1,12);
                for(int j=0;j<3;j++)
                {
                    Plate(-.208f,-.311f-j*.034f,-.064f,.105f,.028f,.116f,steel);
                    Plate(-.233f,-.31f-j*.034f,-.126f,.017f,.023f,.013f,sleeve);
                }
                Tube(.084f,.465f,-.22f,.067f,.069f,graphite);
                Tube(.084f,.465f,-.258f,.043f,.008f,amber);
            }
            else
            {
                // Radio handset, rescue shears and a compact field-navigation panel.
                Plate(.218f,.119f,.294f,.096f,.212f,.103f,graphite);
                Shell(new Vector3(.219f,.213f,.293f),new Vector3(.238f,.527f,.292f),.012f,.012f,dark,.72f,12);
                Plate(-.176f,-.006f,-.246f,.064f,.086f,.029f,graphite);
                Plate(-.176f,.008f,-.264f,.048f,.027f,.008f,glow);
                for(int j=0;j<3;j++)Plate(-.176f,-.019f-j*.012f,-.264f,.036f,.004f,.005f,steel);
                Shell(new Vector3(-.188f,-.31f,-.094f),new Vector3(-.18f,-.456f,-.096f),.034f,.032f,steel,.69f,12);
            }
        }
    }
}
