using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        Vector3 TorsoSection(Vector4 section,int point,int count)
        {
            float a=point*Mathf.PI*2/count,s=Mathf.Sin(a);
            return new Vector3(Mathf.Cos(a)*section.y,section.x,s*(s<0?section.z:section.w));
        }

        void TorsoForm(Vector4[] sections,Color fabric)
        {
            const int sides=32;
            for(int row=0;row<sections.Length-1;row++)
                for(int n=0;n<sides;n++)
                    Face(TorsoSection(sections[row],n,sides),TorsoSection(sections[row],n+1,sides),
                        TorsoSection(sections[row+1],n+1,sides),TorsoSection(sections[row+1],n,sides),fabric);
            var bottom=new Vector3(0,sections[0].x,0);
            var top=new Vector3(0,sections[sections.Length-1].x,0);
            for(int n=0;n<sides;n++)
            {
                Face(bottom,TorsoSection(sections[0],n+1,sides),TorsoSection(sections[0],n,sides),bottom,fabric);
                Face(top,TorsoSection(sections[sections.Length-1],n,sides),TorsoSection(sections[sections.Length-1],n+1,sides),top,fabric);
            }
        }

        Vector3 TorsoVestPoint(float u,float v,float width)
        {
            float y=Mathf.Lerp(-.166f,.112f,v);
            float half=width*Mathf.Lerp(.89f,1,v);
            // The panel follows the sternum, ribs and waist instead of standing off as a box.
            float z=-.181f+.038f*u*u+.011f*Mathf.Pow(1-v,2);
            return new Vector3(u*half,y,z);
        }

        void TorsoCarrier(float width,Color textile,Color trim)
        {
            const int across=10,rows=5;
            for(int row=0;row<rows;row++)
                for(int col=0;col<across;col++)
                {
                    float a=-1+2*col/(float)across,b=-1+2*(col+1)/(float)across;
                    float c=row/(float)rows,d=(row+1)/(float)rows;
                    Face(TorsoVestPoint(a,c,width),TorsoVestPoint(b,c,width),TorsoVestPoint(b,d,width),TorsoVestPoint(a,d,width),textile);
                }
            foreach(int side in new[]{-1,1})
            {
                for(int row=0;row<rows;row++)
                {
                    var a=TorsoVestPoint(side,row/(float)rows,width);
                    var b=TorsoVestPoint(side,(row+1)/(float)rows,width);
                    Face(a,b,b+Vector3.forward*.019f,a+Vector3.forward*.019f,trim);
                    Shell(a-Vector3.forward*.001f,b-Vector3.forward*.001f,.004f,.004f,trim,1,6);
                }
                var lower=TorsoVestPoint(side,0,width);
                var upper=TorsoVestPoint(side,1,width);
                Shell(lower,new Vector3(side*.15f,-.15f,.032f),.041f,.013f,trim,1,10);
                Shell(upper,new Vector3(side*.124f,.155f,-.018f),.044f,.015f,trim,1,10);
                Shell(new Vector3(side*.124f,.155f,-.018f),new Vector3(side*.126f,.101f,.118f),.043f,.015f,trim,1,10);
            }
        }

        void TorsoBackpack(Operator role,Color textile,Color strap,Color focus)
        {
            bool heavy=role.id=="rock",tech=role.id=="tech",medic=role.id=="medic",swift=role.id=="swift";
            float width=swift?.175f:heavy?.252f:.226f;
            float depth=swift?.080f:tech?.157f:.116f;
            float center=.126f+depth*.5f;
            Shell(new Vector3(0,-.166f,center),new Vector3(0,.129f,center),width,depth,textile,.95f,20);
            Shell(new Vector3(0,.098f,center+.004f),new Vector3(0,.156f,center+.004f),width*.94f,depth*.97f,strap,.80f,16);
            foreach(int side in new[]{-1,1})
            {
                float x=side*width*.31f;
                Shell(new Vector3(x,-.158f,center+depth*.51f),new Vector3(x,.121f,center+depth*.51f),.018f,.009f,strap,1,8);
                Plate(x,.026f,center+depth*.56f,.027f,.047f,.011f,graphite);
                Plate(x,.026f,center+depth*.568f,.014f,.025f,.005f,focus);
                Shell(new Vector3(side*.139f,.118f,.110f),new Vector3(side*.156f,-.136f,.101f),.031f,.014f,strap,.91f,10);
            }
            Shell(new Vector3(-.038f,.146f,center),new Vector3(-.038f,.175f,center),.015f,.016f,strap,1,8);
            Shell(new Vector3(-.038f,.175f,center),new Vector3(.038f,.175f,center),.015f,.016f,strap,1,8);
            Shell(new Vector3(.038f,.175f,center),new Vector3(.038f,.146f,center),.015f,.016f,strap,1,8);
            if(swift)
            {
                // Compact hydration bladder and the drinking hose routed over the left shoulder.
                Plate(0,-.020f,center+depth*.53f,.089f,.121f,.015f,strap);
                Shell(new Vector3(-.071f,.141f,.130f),new Vector3(-.111f,.184f,.015f),.009f,.009f,rubber,1,10);
                Shell(new Vector3(-.111f,.184f,.015f),new Vector3(-.117f,.078f,-.122f),.009f,.009f,rubber,1,10);
                Plate(-.117f,.075f,-.128f,.016f,.032f,.014f,focus);
            }
            else if(medic)
            {
                Plate(0,-.025f,center+depth*.52f,.133f,.167f,.026f,strap);
                Plate(0,-.025f,center+depth*.52f+.018f,.077f,.021f,.007f,Paint("#c8cdb8",.07f));
                Plate(0,-.025f,center+depth*.52f+.019f,.021f,.077f,.007f,Paint("#c8cdb8",.07f));
                foreach(int s in new[]{-1,1})
                {
                    Shell(new Vector3(s*.126f,-.093f,.172f),new Vector3(s*.126f,.037f,.172f),.046f,.052f,textile,1,12);
                    Shell(new Vector3(s*.126f,.032f,.172f),new Vector3(s*.126f,.052f,.172f),.048f,.055f,focus,.88f,12);
                }
            }
            else if(tech)
            {
                Plate(0,-.012f,.296f,.150f,.189f,.026f,graphite);
                for(int j=0;j<4;j++)Plate(0,.048f-j*.025f,.313f,.107f,.009f,.009f,steel);
                foreach(int s in new[]{-1,1})
                {
                    Shell(new Vector3(s*.081f,-.110f,.273f),new Vector3(s*.081f,.086f,.273f),.028f,.029f,strap,1,12);
                    Shell(new Vector3(s*.081f,.071f,.273f),new Vector3(s*.081f,.105f,.273f),.032f,.033f,focus,1,12);
                }
            }
            else if(heavy)
            {
                // The shield carrier is broad and close to the spine, with a rolled lower cover.
                Plate(0,.007f,.255f,.194f,.226f,.018f,graphite);
                Shell(new Vector3(-.119f,-.192f,.165f),new Vector3(.119f,-.192f,.165f),.086f,.089f,textile,1,20);
                foreach(int s in new[]{-1,1})
                    Shell(new Vector3(s*.080f,-.160f,.214f),new Vector3(s*.080f,-.224f,.201f),.017f,.009f,strap,1,8);
            }
            else
            {
                // The recovery operator carries a radio and a folded marking panel.
                Plate(.143f,-.018f,.134f,.055f,.147f,.071f,graphite);
                Shell(new Vector3(.143f,.039f,.145f),new Vector3(.165f,.283f,.156f),.0055f,.0055f,rubber,.65f,10);
                Plate(.143f,.021f,.175f,.026f,.016f,.007f,focus);
                Plate(0,-.074f,.254f,.117f,.083f,.016f,textile);
                Plate(0,-.074f,.265f,.106f,.015f,.005f,focus);
            }
        }

        public void OperatorTorso(Operator role)
        {
            var fabric=Paint("#39443e",.065f);
            var folded=Paint("#465048",.075f);
            var carrier=Paint("#4b554d",.11f);
            var webbing=Paint("#28332e",.08f);
            var stitch=Paint("#6d7362",.12f);
            var metal=Paint("#66746d",.42f);
            var focus=Color.Lerp(Paint(role.color,.13f),Paint("#5d6c5b",.13f),.30f);
            bool heavy=role.id=="rock",swift=role.id=="swift";
            float shoulder=heavy?.197f:swift?.177f:.186f;
            TorsoForm(new[]{
                new Vector4(-.436f,.151f,.108f,.116f),
                new Vector4(-.352f,.164f,.124f,.128f),
                new Vector4(-.224f,.145f,.114f,.115f),
                new Vector4(-.126f,.154f,.130f,.120f),
                new Vector4(-.015f,.177f,.141f,.123f),
                new Vector4(.087f,shoulder,.130f,.120f),
                new Vector4(.130f,shoulder*.82f,.099f,.098f),
                new Vector4(.178f,.073f,.071f,.074f)
            },fabric);
            // Separate trapezius panels lead into the fixed shoulder joint positions.
            foreach(int side in new[]{-1,1})
            {
                Shell(new Vector3(side*.057f,.162f,0),new Vector3(side*.185f,.113f,.003f),.100f,.137f,fabric,1.09f,20);
                Shell(new Vector3(side*.161f,-.014f,-.025f),new Vector3(side*.149f,-.175f,-.018f),.042f,.133f,folded,.72f,16);
                for(int j=0;j<4;j++)
                {
                    float y=-.11f-j*.032f;
                    Shell(new Vector3(side*.105f,y,-.097f),new Vector3(side*.151f,y-.012f,-.067f),.006f,.009f,folded,.65f,8);
                }
            }
            // A soft stand collar exposes a small natural neck opening beneath the head.
            Shell(new Vector3(0,.143f,0),new Vector3(0,.214f,0),.151f,.149f,webbing,.91f,24);
            Shell(new Vector3(0,.207f,0),new Vector3(0,.237f,0),.130f,.129f,fabric,.94f,24);
            TorsoCarrier(heavy?.151f:.140f,carrier,webbing);
            // Laser-cut mounting rows follow the front panel's receding curvature.
            for(int row=0;row<3;row++)
                for(int col=-2;col<=2;col++)
                {
                    float u=col*.33f;
                    var p=TorsoVestPoint(u,.48f-row*.12f,heavy?.151f:.140f);
                    Plate(p.x,p.y,p.z-.004f,.033f,.009f,.006f,webbing);
                    Plate(p.x,p.y+.006f,p.z-.006f,.025f,.0025f,.003f,stitch);
                }
            // Three close-fitting magazine sleeves leave the rifle and hands clear.
            for(int n=-1;n<=1;n++)
            {
                float x=n*.073f,z=-.160f+.009f*Mathf.Abs(n);
                Shell(new Vector3(x,-.177f,z),new Vector3(x,-.062f,z),.063f,.043f,webbing,.94f,12);
                Shell(new Vector3(x,-.086f,z-.003f),new Vector3(x,-.054f,z-.003f),.067f,.045f,carrier,.94f,12);
                Plate(x,-.111f,z-.025f,.019f,.054f,.006f,webbing);
                Plate(x,-.093f,z-.030f,.024f,.018f,.006f,metal);
            }
            // Waist webbing wraps the anatomical waist; the central buckle is shallow.
            TorsoForm(new[]{new Vector4(-.245f,.160f,.127f,.128f),new Vector4(-.202f,.160f,.127f,.128f)},webbing);
            Plate(0,-.223f,-.135f,.061f,.045f,.018f,metal);
            Plate(0,-.223f,-.147f,.036f,.025f,.007f,webbing);
            foreach(int side in new[]{-1,1})
            {
                Shell(new Vector3(side*.143f,-.197f,.003f),new Vector3(side*.165f,-.302f,.016f),.054f,.126f,webbing,.86f,12);
                Plate(side*.172f,-.235f,-.035f,.026f,.045f,.014f,focus);
                Plate(side*.085f,-.223f,-.124f,.018f,.046f,.011f,carrier);
            }
            // A small copper bell badge, a cloth name patch and shoulder release hardware.
            Plate(-.066f,.057f,-.184f,.079f,.038f,.007f,webbing);
            Plate(-.066f,.059f,-.190f,.017f,.019f,.006f,focus);
            Plate(-.066f,.046f,-.191f,.025f,.005f,.006f,metal);
            Plate(.064f,.065f,-.184f,.081f,.025f,.007f,webbing);
            for(int n=0;n<3;n++)Plate(.043f+n*.018f,.065f,-.190f,.010f,.004f,.003f,stitch);
            foreach(int side in new[]{-1,1})
            {
                Plate(side*.121f,.106f,-.121f,.036f,.031f,.014f,metal);
                Plate(side*.121f,.106f,-.131f,.017f,.014f,.007f,webbing);
                Plate(side*.124f,.078f,-.144f,.032f,.009f,.008f,focus);
            }
            TorsoBackpack(role,carrier,webbing,focus);
        }
    }
}
