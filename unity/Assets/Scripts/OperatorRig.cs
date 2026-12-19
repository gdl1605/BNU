using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    // One vertex-coloured mesh, assembled from tapered, chamfered cross sections.
    public sealed partial class OperatorRig
    {
        readonly List<Vector3> vertices=new List<Vector3>();
        readonly List<Color> colors=new List<Color>();
        readonly List<int> triangles=new List<int>();
        readonly Mesh mesh=new Mesh {name="Jingshi · view model",indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};
        readonly Material surface=new Material(Resources.Load<Shader>("Rig"));
        readonly Color graphite=Paint("#202c37"), steel=Paint("#526677"), edge=Paint("#93a8af"),
            dark=Paint("#101923"), rubber=Paint("#17222a",.08f), cloth=Paint("#353f41",.06f),
            glow=Paint("#76f8e6",1), amber=Paint("#ff9749",1);
        Color accent,sleeve;
        bool firearm;
        public Vector3 SightCenter { get; private set; } = new Vector3(0,.17f,.38f);
        public Vector3 EyePiece { get; private set; } = new Vector3(0,.17f,.318f);
        public Vector2 EyeOpening { get; private set; } = new Vector2(.092f,.077f);
        public bool Telescopic { get; private set; }
        int supportingStart=-1, firingStart=-1;
        public void AnimateReload(float progress)
        {
            surface.SetFloat("_Reload",Mathf.Clamp01(progress));
        }
        static Color Paint(string html,float metal=.56f)
        {
            ColorUtility.TryParseHtmlString(html,out var c); c.a=metal; return c;
        }
        void Face(Vector3 a,Vector3 b,Vector3 c,Vector3 d,Color paint)
        {
            int i=vertices.Count;
            vertices.Add(a);vertices.Add(b);vertices.Add(c);vertices.Add(d);
            for(int j=0;j<4;j++) colors.Add(paint);
            triangles.Add(i);triangles.Add(i+1);triangles.Add(i+2);
            triangles.Add(i);triangles.Add(i+2);triangles.Add(i+3);
        }

        // Face-normal chamfers catch light on edges. bore leaves both ends open for the optic.
        void Shell(Vector3 start,Vector3 end,float w,float h,Color color,float taper=1,int sides=8,float bore=0)
        {
            var axis=(end-start).normalized;
            var rot=Quaternion.LookRotation(axis,Mathf.Abs(axis.y)>.95f?Vector3.forward:Vector3.up);
            var inset=axis*Mathf.Min((end-start).magnitude*.2f,Mathf.Min(w,h)*.085f);
            Vector3 Point(int i)
            {
                float angle=(i+.5f)*Mathf.PI*2/sides;
                float sx=Mathf.Cos(angle),sy=Mathf.Sin(angle);
                if (sides==8) {
                    sx=Mathf.Clamp(sx*1.92f,-1,1);
                    sy=Mathf.Clamp(sy*1.92f,-1,1);
                }
                return rot*new Vector3(sx*w*.5f,sy*h*.5f,0);
            }
            for(int i=0;i<sides;i++)
            {
                var a=Point(i);var b=Point(i+1);
                var p=start+a*.9f;var q=start+b*.9f;
                var u=end+a*(taper*.9f);var v=end+b*(taper*.9f);
                Face(p,q,start+b+inset,start+a+inset,color);
                Face(start+a+inset,start+b+inset,end+b*taper-inset,end+a*taper-inset,color);
                Face(end+a*taper-inset,end+b*taper-inset,v,u,color);
                Face(q,p,start+a*bore,start+b*bore,color);
                Face(u,v,end+b*(bore*taper),end+a*(bore*taper),color);
                if(bore>0) Face(start+b*bore,start+a*bore,end+a*(bore*taper),end+b*(bore*taper),dark);
            }
        }
        void Plate(float x,float y,float z,float w,float h,float length,Color c,float taper=1)
        {
            Shell(new Vector3(x,y,z-length/2),new Vector3(x,y,z+length/2),w,h,c,taper);
        }
        void Tube(float x,float y,float z,float diameter,float length,Color c,float bore=0)
        {
            Shell(new Vector3(x,y,z-length/2),new Vector3(x,y,z+length/2),diameter,diameter,c,1,40,bore);
        }
        void Bolt(float side,float y,float z)
        {
            var a=new Vector3(side*.085f,y,z);
            Shell(a,a+Vector3.right*(side*.013f),.018f,.018f,edge,1,12);
            Shell(a+Vector3.right*(side*.013f),a+Vector3.right*(side*.014f),.009f,.009f,dark,1,6);
        }

        void Optic(bool longScope,bool sniper)
        {
            Plate(0,.099f,.373f,.119f,.036f,.194f,graphite);
            Plate(0,.115f,.373f,.09f,.028f,.148f,steel);
            if (longScope)
            {
                float back=sniper?.21f:.26f;
                Tube(0,.17f,.394f,.141f,.254f,graphite,.77f);
                Tube(0,.17f,back+.032f,.171f,.083f,rubber,.74f);
                Tube(0,.17f,back-.01f,.164f,.012f,steel,.79f);
                Tube(0,.17f,back-.017f,.15f,.006f,steel,.84f);
                Tube(0,.17f,.52f,.176f,.076f,steel,.71f);
                for (int i=0;i<5;i++) Tube(0,.17f,.30f+.012f*i,.154f,.006f,dark,.76f);
                Shell(new Vector3(0,.228f,.405f),new Vector3(0,.277f,.405f),.068f,.068f,steel,1,16);
                Shell(new Vector3(-.055f,.17f,.405f),new Vector3(-.102f,.17f,.405f),.075f,.075f,graphite,1,32);
                for(int ring=0;ring<2;ring++) {
                    float z=ring==0?back+.037f:.503f;
                    Tube(0,.17f,z,.181f,.031f,rubber,.77f);
                    Tube(0,.17f,z-.015f,.184f,.004f,edge,.8f);
                    for(int j=0;j<28;j++) {
                        float a=j*Mathf.PI/14;
                        Shell(new Vector3(Mathf.Cos(a)*.087f,.17f+Mathf.Sin(a)*.087f,z-.012f),
                              new Vector3(Mathf.Cos(a)*.087f,.17f+Mathf.Sin(a)*.087f,z+.012f),.003f,.003f,steel,1,6);
                    }
                }
                // Machined elevation turret, tick markings and an inset screw head.
                Shell(new Vector3(0,.27f,.405f),new Vector3(0,.289f,.405f),.076f,.076f,rubber,1,32);
                Shell(new Vector3(0,.29f,.405f),new Vector3(0,.293f,.405f),.058f,.058f,steel,1,32);
                for(int j=0;j<24;j++) {
                    float a=j*Mathf.PI/12;
                    var at=new Vector3(Mathf.Cos(a)*.037f,.277f,.405f+Mathf.Sin(a)*.037f);
                    Shell(at,at+Vector3.up*.009f,.0025f,.0025f,j%6==0?edge:graphite,1,6);
                }
                Plate(0,.296f,.405f,.025f,.003f,.003f,dark);
                for(int side=-1;side<=1;side+=2) {
                    Plate(side*.055f,.122f,.445f,.024f,.027f,.074f,rubber);
                    Shell(new Vector3(side*.066f,.128f,.445f),new Vector3(side*.071f,.128f,.445f),.014f,.014f,edge,1,12);
                }
                for(int i=0;i<16;i++) {
                    float t=i*Mathf.PI/8;
                    Plate(.069f*Mathf.Cos(t),.17f+.069f*Mathf.Sin(t),back-.022f,.004f,.004f,.003f,i%4==0?edge:steel);
                }
            }
            else
            {
                // Rounded reflex housing with a continuous empty optical path.
                Shell(new Vector3(0,.17f,.322f),new Vector3(0,.17f,.397f),.119f,.101f,graphite,.94f,16,.81f);
                Shell(new Vector3(0,.17f,.316f),new Vector3(0,.17f,.324f),.12f,.102f,steel,1,16,.86f);
                Shell(new Vector3(0,.17f,.391f),new Vector3(0,.17f,.404f),.115f,.098f,rubber,1,16,.84f);
                Plate(0,.117f,.361f,.089f,.028f,.13f,graphite);
                Plate(0,.103f,.371f,.079f,.013f,.124f,steel);
                foreach(int sign in new[]{-1,1}) {
                    Plate(sign*.059f,.163f,.35f,.012f,.041f,.071f,rubber);
                    Shell(new Vector3(sign*.063f,.165f,.35f),new Vector3(sign*.07f,.165f,.35f),.024f,.024f,steel,1,20);
                    Shell(new Vector3(sign*.071f,.165f,.35f),new Vector3(sign*.073f,.165f,.35f),.011f,.011f,dark,1,8);
                    for(int j=0;j<3;j++) Plate(sign*.062f,.18f,.34f+j*.017f,.003f,.006f,.002f,edge);
                }
                Plate(.047f,.135f,.38f,.016f,.014f,.033f,steel);
                Plate(.05f,.136f,.382f,.019f,.004f,.014f,dark);
                Plate(-.032f,.209f,.32f,.011f,.004f,.003f,edge);
            }
        }

        void Arms()
        {
            supportingStart=vertices.Count;
            // The supporting forearm is pitched across the chest. Fingers wrap under the fore-end.
            Vector3 elbow=new Vector3(-.49f,-.39f,.015f),wrist=new Vector3(-.161f,-.137f,.48f);
            Vector3 along=(wrist-elbow).normalized;
            Shell(elbow,wrist,.192f,.174f,sleeve,.78f,20);
            for(int i=0;i<6;i++)
            {
                var p=wrist-along*(.105f+i*.054f);
                float size=.169f+i*.004f;
                Shell(p,p+along*.034f,size,size*.9f,i%2==0?cloth:sleeve,.87f,14);
            }
            Shell(wrist-.115f*along,wrist-.012f*along,.176f,.156f,rubber,.91f,20);
            Shell(wrist-.096f*along,wrist-.073f*along,.18f,.161f,steel,1,20);
            Shell(wrist,wrist+along*.096f,.148f,.13f,rubber,.96f,12);
            Shell(wrist+along*.04f,new Vector3(-.068f,-.078f,.673f),.151f,.135f,rubber,.89f,12);
            for(int i=0;i<4;i++)
            {
                float z=.544f+i*.039f, x=-.097f+.004f*i;
                var a=new Vector3(x,-.077f,z);
                var b=new Vector3(x+.044f,-.105f,z+.006f);
                var c=new Vector3(.026f,-.089f,z+.004f);
                Shell(a,b,.033f,.032f,cloth,1,16);
                Shell(b,c,.032f,.03f,rubber,.9f,16);
                Shell(c,c+new Vector3(.045f,.042f,0),.029f,.028f,cloth,.83f,16);
                Plate(x-.026f,-.055f,z,.044f,.063f,.032f,graphite);
                Plate(x-.049f,-.049f,z,.007f,.026f,.023f,steel);
            }
            Shell(new Vector3(-.128f,-.096f,.506f),new Vector3(-.1f,.004f,.566f),.074f,.068f,cloth,.86f,12);
            Shell(new Vector3(-.1f,.004f,.566f),new Vector3(-.078f,.022f,.649f),.065f,.054f,rubber,.79f,12);
            Plate(-.123f,-.02f,.58f,.018f,.022f,.052f,graphite);
            for(int j=0;j<3;j++)
            {
                var at=new Vector3(-.174f,-.097f,.525f+j*.052f);
                Plate(at.x,at.y,at.z,.013f,.009f,.034f,edge);
            }
            for(int finger=0;finger<4;finger++) {
                float z=.544f+finger*.039f;
                for(int stitch=0;stitch<5;stitch++)
                    Plate(-.148f,-.033f+stitch*.009f,z-.011f,.0015f,.0035f,.004f,Paint("#9a9b87",.08f));
                Plate(-.132f,-.033f,z,.033f,.012f,.027f,rubber);
            }
            firingStart=vertices.Count;
            // Firing hand and grip stay attached through recoil and reload.
            Shell(new Vector3(.19f,-.29f,-.07f),new Vector3(.072f,-.15f,.19f),.178f,.161f,sleeve,.83f,12);
            Shell(new Vector3(.077f,-.15f,.156f),new Vector3(0,-.141f,.289f),.146f,.133f,rubber,.8f,12);
            for(int i=0;i<3;i++) {
                Plate(-.027f,-.107f-i*.034f,.26f,.084f,.034f,.061f,cloth);
                Plate(-.069f,-.102f-i*.034f,.251f,.013f,.022f,.033f,graphite);
            }
            Shell(new Vector3(.04f,-.101f,.267f),new Vector3(.038f,-.11f,.312f),.029f,.029f,cloth,.91f,12);
            Shell(new Vector3(.038f,-.11f,.312f),new Vector3(.011f,-.143f,.318f),.027f,.026f,rubber,.85f,12);
            Shell(new Vector3(.104f,-.169f,.102f),new Vector3(.083f,-.147f,.147f),.161f,.146f,rubber,.94f,14);
            Plate(.103f,-.124f,.107f,.099f,.02f,.051f,graphite);
            for(int i=0;i<4;i++) Plate(.069f+i*.02f,-.112f,.107f,.008f,.004f,.028f,steel);
        }

        void Mechanism(string model,float length)
        {
            // The broad shapes distinguish each class before the viewer sees its trim.
            bool heavy=model=="lmg", sniper=model=="sniper", scatter=model=="scatter";
            // Cheek pad, adjustable buttstock, grip and an open trigger guard.
            Plate(0,-.011f,-.027f,.113f,.128f,.15f,graphite);
            Plate(0,.055f,-.035f,.128f,.058f,.14f,rubber);
            Plate(0,-.02f,-.115f,.146f,.19f,.031f,rubber);
            for(int i=0;i<5;i++) Plate(0,-.091f+i*.036f,-.134f,.123f,.013f,.012f,cloth);
            Shell(new Vector3(0,-.062f,.237f),new Vector3(0,-.23f,.176f),.092f,.102f,rubber,.84f);
            for(int i=0;i<5;i++) Plate(0,-.107f-i*.023f,.188f-i*.006f,.097f,.01f,.09f,cloth);
            Shell(new Vector3(0,-.09f,.30f),new Vector3(0,-.18f,.307f),.014f,.015f,steel);
            Shell(new Vector3(0,-.18f,.307f),new Vector3(0,-.18f,.225f),.014f,.015f,steel);
            Shell(new Vector3(0,-.09f,.261f),new Vector3(0,-.15f,.277f),.014f,.017f,edge);
            // Beveled plates and physically raised markings break up the receiver finish.
            Plate(-.106f,.011f,.391f,.006f,.033f,.072f,steel);
            for(int j=0;j<5;j++) Plate(-.110f,.01f,.366f+j*.012f,.002f,.011f,.003f,edge);
            Plate(.106f,-.006f,.305f,.004f,.022f,.05f,steel);
            for(int j=0;j<4;j++) Plate(.109f,-.006f,.286f+j*.011f,.002f,.009f,.003f,dark);
            // Receiver seams, selector, chamber, serial plates and recessed fasteners.
            Plate(-.105f,.026f,.36f,.008f,.051f,.071f,rubber);
            Plate(-.111f,.024f,.36f,.006f,.025f,.053f,accent);
            Plate(.103f,.031f,.353f,.016f,.046f,.088f,dark);
            Plate(.112f,.032f,.345f,.006f,.027f,.048f,edge);
            Shell(new Vector3(.092f,.016f,.422f),new Vector3(.131f,.016f,.422f),.021f,.021f,steel,1,12);
            Plate(.131f,.016f,.421f,.017f,.025f,.055f,rubber);
            Plate(-.104f,-.047f,.219f,.01f,.028f,.06f,steel);
            for(int side=-1;side<=1;side+=2)
            {
                for(int i=0;i<4;i++) Bolt(side,-.034f,.247f+i*.055f);
                for(int i=0;i<7;i++) Plate(.079f*side,-.015f,.535f+i*.031f,.008f,.03f,.017f,rubber);
                for(int i=0;i<3;i++) Plate(.087f*side,.043f,.474f+i*.019f,.014f,.007f,.009f,edge);
                Plate(.096f*side,-.041f,.302f,.008f,.011f,.108f,accent);
            }
            if(heavy)
            {
                // Drum magazine and reinforced, fluted front assembly.
                Shell(new Vector3(-.154f,-.184f,.441f),new Vector3(.154f,-.184f,.441f),.27f,.27f,graphite,1,24);
                for(int side=-1;side<=1;side+=2)
                {
                    Shell(new Vector3(.155f*side,-.184f,.441f),new Vector3(.166f*side,-.184f,.441f),.232f,.232f,steel,1,24);
                    Shell(new Vector3(.167f*side,-.184f,.441f),new Vector3(.172f*side,-.184f,.441f),.11f,.11f,rubber,1,16);
                    for(int i=0;i<6;i++) Plate(side*.159f,-.277f+i*.036f,.445f,.013f,.011f,.103f,dark);
                    Shell(new Vector3(.072f*side,.035f,.904f),new Vector3(.146f*side,-.215f,1.017f),.026f,.026f,steel);
                    Plate(.146f*side,-.215f,1.018f,.05f,.024f,.09f,rubber);
                }
                Plate(0,.071f,.627f,.159f,.089f,.31f,steel);
                for(int i=0;i<8;i++) Plate(0,.12f,.5f+i*.031f,.126f,.01f,.012f,rubber);
            }
            else if(sniper)
            {
                // Long receiver, recoil pad and forward bipod folded alongside the barrel.
                Plate(0,.054f,.635f,.135f,.09f,.35f,steel);
                for(int i=0;i<7;i++) Plate(0,.108f,.502f+i*.04f,.082f,.01f,.014f,graphite);
                for(int side=-1;side<=1;side+=2)
                {
                    Shell(new Vector3(.065f*side,-.05f,.712f),new Vector3(.089f*side,-.066f,1.04f),.025f,.025f,steel);
                    Plate(.094f*side,-.069f,1.028f,.041f,.041f,.07f,rubber);
                }
                Shell(new Vector3(.085f,.031f,.31f),new Vector3(.154f,.073f,.294f),.022f,.022f,steel,1,12);
                Shell(new Vector3(.154f,.073f,.294f),new Vector3(.17f,.081f,.29f),.044f,.044f,rubber,1,16);
            }
            else if(scatter)
            {
                // Ribbed pump fore-end, tubular carrier and visible cartridge rims.
                Plate(0,-.048f,.735f,.174f,.13f,.23f,graphite);
                for(int i=0;i<11;i++) Plate(0,-.045f,.631f+i*.019f,.184f,.141f,.009f,rubber);
                for(int i=0;i<4;i++)
                {
                    Tube(-.116f,-.003f,.235f+i*.046f,.036f,.039f,Paint("#b86d3f",.65f));
                    Tube(-.116f,-.003f,.217f+i*.046f,.04f,.007f,edge);
                }
            }
            else if(model=="smg")
            {
                // Compact angular magazine, wire stock and protected muzzle.
                Shell(new Vector3(0,-.14f,.448f),new Vector3(0,-.362f,.508f),.085f,.117f,steel,.88f);
                Plate(0,-.368f,.507f,.103f,.032f,.127f,rubber);
                for(int i=0;i<7;i++) Plate(-.047f,-.188f-i*.025f,.466f+i*.006f,.012f,.009f,.083f,dark);
                for(int side=-1;side<=1;side+=2) Shell(new Vector3(.071f*side,.024f,.138f),new Vector3(.071f*side,.024f,-.177f),.015f,.015f,steel);
                Plate(0,-.015f,-.181f,.166f,.11f,.02f,rubber);
                Tube(0,.005f,.844f,.148f,.159f,graphite,.54f);
                for(int i=0;i<6;i++) Tube(0,.005f,.793f+i*.018f,.153f,.007f,steel,.60f);
            }
            else if(model=="rail")
            {
                // Two exposed magnet rails and a transverse capacitor pack.
                for(int side=-1;side<=1;side+=2)
                {
                    Plate(side*.087f,.014f,.869f,.045f,.1f,.492f,graphite);
                    Plate(side*.103f,.018f,.886f,.012f,.049f,.422f,accent);
                    for(int i=0;i<7;i++) Plate(side*.111f,.018f,.73f+i*.045f,.014f,.06f,.008f,glow);
                }
                Plate(0,-.136f,.433f,.189f,.15f,.195f,steel);
                for(int i=0;i<5;i++) Plate(0,-.19f,.367f+i*.031f,.198f,.034f,.009f,rubber);
                Plate(0,-.202f,.432f,.146f,.014f,.152f,accent);
            }
            else
            {
                // Pulse rifle has a segmented energy cell and forward side lamps.
                for(int i=0;i<5;i++) Plate(-.06f,-.11f-i*.029f,.436f+i*.005f,.013f,.014f,.116f,steel);
                Plate(0,-.282f,.476f,.128f,.029f,.149f,rubber);
                for(int side=-1;side<=1;side+=2)
                {
                    Plate(side*.082f,.025f,.737f,.036f,.073f,.139f,steel);
                    Plate(side*.103f,.027f,.737f,.008f,.035f,.091f,accent);
                    for(int i=0;i<3;i++) Plate(side*.109f,.029f,.703f+i*.029f,.005f,.024f,.011f,i==1?glow:steel);
                }
            }
            // The front opening remains dark through the metal brake rings.
            Tube(0,.005f,length+.006f,.073f,.008f,dark,.6f);
        }

        void FieldHardware(string model)
        {
            var titanium=Paint("#88959a",.72f);
            var ceramic=Paint("#36414b",.21f);
            var bronze=Paint("#8d7b59",.63f);
            // Charging track and a cutout breech with polished internal rails.
            Plate(-.105f,.045f,.348f,.016f,.021f,.16f,rubber);
            Plate(-.114f,.049f,.389f,.017f,.018f,.048f,titanium);
            Shell(new Vector3(-.115f,.05f,.393f),new Vector3(-.148f,.05f,.393f),.018f,.018f,steel,1,16);
            Plate(-.151f,.05f,.393f,.017f,.025f,.041f,rubber);
            Plate(.104f,.032f,.339f,.012f,.039f,.126f,dark);
            Plate(.111f,.028f,.333f,.006f,.013f,.085f,bronze);
            Plate(.111f,.048f,.337f,.006f,.006f,.116f,titanium);
            // Low profile selector and magazine release, with protective raised guards.
            Shell(new Vector3(-.103f,-.038f,.238f),new Vector3(-.118f,-.038f,.238f),.025f,.025f,steel,1,24);
            Shell(new Vector3(-.119f,-.038f,.238f),new Vector3(-.119f,-.018f,.218f),.009f,.01f,rubber,1,10);
            Plate(.11f,-.054f,.397f,.007f,.023f,.028f,titanium);
            Plate(.113f,-.055f,.397f,.009f,.011f,.014f,rubber);
            foreach(int sign in new[]{-1,1}) {
                // Slim protective cheek strips and alternating rough/bright beveled edges.
                Plate(sign*.079f,.054f,.32f,.014f,.016f,.25f,ceramic);
                Plate(sign*.088f,-.015f,.277f,.008f,.039f,.082f,ceramic);
                for(int j=0;j<5;j++) {
                    float z=.243f+j*.04f;
                    Shell(new Vector3(sign*.091f,.064f,z),new Vector3(sign*.098f,.064f,z),.009f,.009f,titanium,1,12);
                }
                // Recessed identification and tiny unlit laser-etched bars.
                Plate(sign*.105f,-.023f,.348f,.004f,.018f,.077f,steel);
                for(int j=0;j<5;j++) Plate(sign*.108f,-.022f,.322f+j*.012f,.002f,.006f,.003f,dark);
                Plate(sign*.056f,-.106f,.22f,.012f,.032f,.071f,rubber);
                // Woven sling attachment sits outside the firing line.
                Shell(new Vector3(sign*.074f,-.031f,.142f),new Vector3(sign*.085f,-.053f,.142f),.013f,.013f,steel,1,14);
                Shell(new Vector3(sign*.085f,-.053f,.142f),new Vector3(sign*.07f,-.063f,.142f),.013f,.013f,steel,1,14);
            }
            if(model=="pulse") {
                // Faceted energy-cell collar and separated hand stop distinguish the default rifle.
                Plate(0,-.097f,.55f,.095f,.049f,.061f,graphite);
                Plate(0,-.117f,.553f,.084f,.018f,.047f,rubber);
                foreach(int sign in new[]{-1,1}) {
                    Plate(sign*.082f,.018f,.705f,.024f,.041f,.076f,steel);
                    Plate(sign*.095f,.018f,.704f,.004f,.012f,.045f,bronze);
                    Plate(sign*.091f,.049f,.571f,.004f,.009f,.061f,ceramic);
                }
            }
        }

        public float Build(Transform root,Gun weapon,Operator role,bool arms=true,int tier=0)
        {
            firearm=true;
            Telescopic=weapon.zoom>=2;
            SightCenter=new Vector3(0,.17f,.38f);
            EyePiece=new Vector3(0,.17f,Telescopic?(weapon.model=="sniper"?.183f:.233f):.318f);
            EyeOpening=Telescopic?new Vector2(.114f,.114f):new Vector2(.092f,.077f);
            string model=weapon.model;
            accent=Paint(weapon.color,.32f);
            sleeve=Color.Lerp(Paint(role.color,.08f),Paint("#45504b",.08f),.67f);
            bool sniper=model=="sniper", scatter=model=="scatter", heavy=model=="lmg", shortGun=model=="smg";
            float length=sniper?1.27f:shortGun?.85f:heavy?1.13f:scatter?1.02f:model=="rail"?1.16f:.99f;
            Plate(0,-.033f,.153f,.182f,.164f,.248f,rubber,.82f);
            Plate(0,0,.337f,.169f,.149f,.387f,graphite);
            Plate(0,.032f,.321f,.163f,.092f,.344f,steel,.96f);
            Plate(0,-.066f,.346f,.138f,.074f,.275f,dark);
            // Open, machined fore-end. Slots are physical gaps around the inner barrel.
            Tube(0,.005f,.636f,.061f,.37f,steel);
            foreach(int side in new[]{-1,1}) {
                Plate(side*.055f,.021f,.642f,.032f,.081f,.32f,graphite,shortGun?.82f:.96f);
                Plate(side*.057f,.045f,.65f,.033f,.027f,.285f,accent);
                for(int j=0;j<6;j++) {
                    float z=.527f+j*.044f;
                    Plate(side*.07f,.016f,z,.012f,.027f,.023f,rubber);
                    Shell(new Vector3(side*.056f,-.032f,z),new Vector3(side*.035f,.043f,z),.017f,.015f,steel,1,8);
                }
            }
            Plate(0,-.043f,.642f,.101f,.026f,.3f,rubber);
            Plate(0,.065f,.643f,.091f,.022f,.318f,graphite);
            Plate(0,.078f,.456f,.081f,.021f,.60f,dark);
            for(int i=0;i<23;i++)
                Plate(0,.089f,.166f+i*.026f,.096f,.012f,.015f,steel);
            for(int side=-1;side<=1;side+=2)
            {
                Plate(.084f*side,.009f,.337f,.018f,.076f,.286f,dark);
                Plate(.095f*side,.008f,.322f,.008f,.051f,.177f,graphite);
                for(int i=0;i<5;i++) Plate(.101f*side,.012f,.258f+i*.031f,.007f,.026f,.014f,i==0?glow:steel);
                for(int i=0;i<8;i++) Plate(.074f*side,.038f,.544f+i*.029f,.011f,.022f,.016f,dark);
                Bolt(side,.01f,.218f); Bolt(side,.015f,.451f);
                Plate(.082f*side,.051f,.212f,.012f,.022f,.076f,accent);
                Plate(.087f*side,-.042f,.373f,.017f,.015f,.222f,steel);
            }
            Shell(new Vector3(0,-.056f,.421f),new Vector3(0,-.282f,.475f),
                heavy?.29f:.104f,heavy?.21f:.136f,graphite,heavy?1:.85f);
            Tube(0,.005f,(length+.742f)/2,.079f,length-.742f,steel);
            Tube(0,.005f,length-.05f,scatter?.135f:.105f,.132f,dark);
            for(int i=0;i<4;i++) Tube(0,.005f,length-i*.025f,.112f,.009f,i==1?accent:steel);
            if(scatter) Tube(0,-.065f,.831f,.076f,.361f,steel);
            if(heavy) for(int i=0;i<7;i++) Tube(0,.005f,.832f+i*.026f,.119f,.016f,graphite);
            if(sniper) Tube(0,.005f,1.164f,.101f,.235f,graphite);
            if(model=="rail") for(int i=0;i<8;i++) Tube(0,.005f,.82f+i*.026f,.098f,.012f,accent);
            Optic(weapon.zoom>=2,sniper);
            Mechanism(model,length);
            FieldHardware(model);
            FitMods(model,length,tier);
            // Reduce receiver bulk while keeping the optical axis and hand contact points fixed.
            for(int i=0;i<vertices.Count;i++) {
                var v=vertices[i];
                if(v.y<.1f && v.y>-.3f) v.x*=.86f;
                vertices[i]=v;
            }
            if (arms) Arms();
            Bake(root);
            return length+(tier==3?.184f:tier==2?.10f:0);
        }

        void Bake(Transform root)
        {
            mesh.SetVertices(vertices); mesh.SetColors(colors); mesh.SetTriangles(triangles,0);
            mesh.RecalculateNormals();
            // Round adjacent tube and fabric sections while retaining machined hard edges.
            var raw=mesh.normals;
            var rounded=new Vector3[raw.Length];
            var welds=new Dictionary<Vector3Int,List<int>>();
            for(int i=0;i<vertices.Count;i++) {
                var v=vertices[i];
                var key=new Vector3Int(Mathf.RoundToInt(v.x*100000),Mathf.RoundToInt(v.y*100000),Mathf.RoundToInt(v.z*100000));
                if(!welds.TryGetValue(key,out var group)) welds.Add(key,group=new List<int>());
                group.Add(i);
            }
            foreach(var group in welds.Values) foreach(int i in group) {
                Vector3 n=Vector3.zero;
                foreach(int j in group) if(Vector3.Dot(raw[i],raw[j])>.819f) n+=raw[j];
                rounded[i]=n.sqrMagnitude>.001f?n.normalized:raw[i];
            }
            mesh.normals=rounded;
            // Attribute whole connected shells, including low pull loops, to the removable magazine.
            // Per-vertex clipping used to leave the upper half of a cap or loop fixed to the receiver.
            var animation=new List<Vector2>(vertices.Count);
            int rigidCount=firearm?(supportingStart>=0?supportingStart:vertices.Count):0;
            var owners=new int[rigidCount];
            for(int i=0;i<rigidCount;i++)owners[i]=i;
            int Owner(int i)
            {
                while(owners[i]!=i){owners[i]=owners[owners[i]];i=owners[i];}
                return i;
            }
            void Join(int a,int b)
            {
                int x=Owner(a),y=Owner(b);if(x!=y)owners[y]=x;
            }
            foreach(var group in welds.Values)
            {
                int first=-1;
                foreach(int i in group)if(i<rigidCount)
                {
                    if(first<0)first=i;else Join(first,i);
                }
            }
            for(int i=0;i<triangles.Count;i+=3)
            {
                int a=triangles[i],b=triangles[i+1],c=triangles[i+2];
                if(a<rigidCount && b<rigidCount && c<rigidCount){Join(a,b);Join(a,c);}
            }
            var shells=new Dictionary<int,Bounds>();
            for(int i=0;i<rigidCount;i++)
            {
                int owner=Owner(i);
                if(shells.TryGetValue(owner,out var bounds)){bounds.Encapsulate(vertices[i]);shells[owner]=bounds;}
                else shells.Add(owner,new Bounds(vertices[i],Vector3.zero));
            }
            var removable=new HashSet<int>();
            foreach(var pair in shells)
            {
                var b=pair.Value;var c=b.center;
                if(c.y<-.116f && c.z>.34f && c.z<.59f && Mathf.Abs(c.x)<.24f &&
                    b.max.y<-.015f && b.min.z>.28f && b.max.z<.625f)removable.Add(pair.Key);
            }
            for(int i=0;i<vertices.Count;i++)
            {
                var v=vertices[i];
                float magazine=i<rigidCount && removable.Contains(Owner(i))?1:0;
                // Distal glove vertices move as a unit, while forearm influence fades toward the fixed elbow.
                float hand=firearm && supportingStart>=0 && i>=supportingStart && i<firingStart?
                    Mathf.SmoothStep(0,1,Mathf.InverseLerp(.055f,.435f,v.z)):0;
                animation.Add(new Vector2(magazine,hand));
            }
            mesh.SetUVs(1,animation);
            mesh.RecalculateBounds();
            root.gameObject.AddComponent<MeshFilter>().sharedMesh=mesh;
            var renderer=root.gameObject.AddComponent<MeshRenderer>();
            renderer.sharedMaterial=surface;
            renderer.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
            vertices.Clear();colors.Clear();triangles.Clear();
        }
        public void Dispose() { Object.Destroy(mesh); Object.Destroy(surface); }
    }
}
