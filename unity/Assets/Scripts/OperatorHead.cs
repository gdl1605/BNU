using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Sections encode height, total width, front radius and rear radius. The face points toward -Z.
        void OHVolume(Vector4[] sections,Color tint,int sides,bool helmet=false,float weave=0)
        {
            int start=vertices.Count;
            for(int ring=0;ring<sections.Length;ring++)for(int j=0;j<sides;j++)
            {
                float a=j*Mathf.PI*2/sides,front=Mathf.Cos(a),side=Mathf.Sin(a);
                var s=sections[ring];
                float fold=1+weave*(Mathf.Sin(a*7.0f+ring*.83f)+.35f*Mathf.Cos(a*11-ring*1.31f));
                float radius=front>=0?s.z:s.w;
                float y=s.x;
                if(helmet)
                {
                    float lower=1f-ring/(float)(sections.Length-1);
                    y+=lower*(.010f*front-.009f*side*side)+.0022f*lower*Mathf.Sin(a*3+.4f);
                }
                vertices.Add(new Vector3(side*s.y*.5f*fold,y,-.035f-front*radius*fold));
                colors.Add(tint);
                if(ring==0)continue;
                int p=start+ring*sides+j,q=start+ring*sides+(j+1)%sides;
                triangles.Add(p-sides);triangles.Add(q-sides);triangles.Add(q);
                triangles.Add(p-sides);triangles.Add(q);triangles.Add(p);
            }
            int low=vertices.Count;vertices.Add(new Vector3(0,sections[0].x,-.035f));colors.Add(tint);
            int high=vertices.Count;vertices.Add(new Vector3(0,sections[sections.Length-1].x,-.035f));colors.Add(tint);
            for(int j=0;j<sides;j++)
            {
                int next=(j+1)%sides,last=start+(sections.Length-1)*sides;
                triangles.Add(low);triangles.Add(start+next);triangles.Add(start+j);
                triangles.Add(high);triangles.Add(last+j);triangles.Add(last+next);
            }
        }
        Vector3 OHFront(float theta,float y,float width,float radius)
        {
            return new Vector3(Mathf.Sin(theta)*width*.5f,y,-.035f-Mathf.Cos(theta)*radius);
        }
        void OHMask(Color tint)
        {
            // Shared vertices make the lower face a continuous cloth surface over nose, cheeks and chin.
            float[] y={.245f,.259f,.281f,.307f,.330f,.346f};
            float[] width={.118f,.145f,.171f,.177f,.151f,.112f};
            float[] depth={.078f,.091f,.111f,.129f,.134f,.123f};
            int first=vertices.Count;const int columns=37;
            for(int row=0;row<y.Length;row++)for(int j=0;j<columns;j++)
            {
                float theta=Mathf.Lerp(-94,94,j/(float)(columns-1))*Mathf.Deg2Rad;
                float crease=.002f*Mathf.Sin(theta*8+row*.83f)*Mathf.Sin(theta*theta*2+.5f);
                var p=OHFront(theta,y[row]+crease,width[row],depth[row]);
                p.z+=.0015f*Mathf.Cos(theta*13+row*.71f);
                vertices.Add(p);colors.Add(tint);
                if(row==0 || j==0)continue;
                int a=first+row*columns+j,b=a-1;
                triangles.Add(a-columns);triangles.Add(b-columns);triangles.Add(b);
                triangles.Add(a-columns);triangles.Add(b);triangles.Add(a);
            }
            // Stitched seams curve around the cheeks instead of crossing the face as straight bars.
            var stitch=Paint("#929880",.07f);
            for(int sign=-1;sign<=1;sign+=2)
            {
                for(int j=0;j<13;j++)
                {
                    float a=sign*(31+j*3.8f)*Mathf.Deg2Rad,b=sign*(32.4f+j*3.8f)*Mathf.Deg2Rad;
                    Shell(OHFront(a,.281f,.174f,.113f)+Vector3.back*.001f,OHFront(b,.282f,.174f,.113f)+Vector3.back*.001f,
                        .0009f,.001f,stitch,1,6);
                }
                Shell(OHFront(sign*.97f,.310f,.177f,.130f),OHFront(sign*1.38f,.331f,.171f,.118f),.004f,.003f,tint,1,12);
            }
        }
        void OHGoggles(Color shell)
        {
            Color glass=Paint("#3e5d60",.83f),fog=Paint("#9bada2",.45f);
            const int cols=49,rows=6;int first=vertices.Count;
            Vector3 Lens(float t,float v)
            {
                float bridge=.012f*Mathf.Exp(-t*t*29);
                float lower=.334f+bridge;
                return OHFront(t,Mathf.Lerp(lower,.397f,v),.197f,.126f+.003f*Mathf.Sin(v*Mathf.PI));
            }
            for(int r=0;r<rows;r++)for(int j=0;j<cols;j++)
            {
                float t=Mathf.Lerp(-66,66,j/(float)(cols-1))*Mathf.Deg2Rad,v=r/(float)(rows-1);
                vertices.Add(Lens(t,v));
                // Condensation gathers at the lower outer lens; the optical center retains its dark tint.
                float condensation=(1-v)*(1-v)*(.065f+.15f*Mathf.Pow(Mathf.Sin(t*3.1f),2));
                colors.Add(Color.Lerp(glass,fog,condensation));
                if(r==0 || j==0)continue;
                int a=first+r*cols+j,b=a-1;
                triangles.Add(a-cols);triangles.Add(b-cols);triangles.Add(b);
                triangles.Add(a-cols);triangles.Add(b);triangles.Add(a);
            }
            for(int j=0;j<32;j++)
            {
                float a=Mathf.Lerp(-67,67,j/32f)*Mathf.Deg2Rad,b=Mathf.Lerp(-67,67,(j+1)/32f)*Mathf.Deg2Rad;
                Shell(Lens(a,0)+Vector3.back*.001f,Lens(b,0)+Vector3.back*.001f,.009f,.008f,rubber,1,10);
                Shell(Lens(a,1)+Vector3.back*.001f,Lens(b,1)+Vector3.back*.001f,.009f,.009f,shell,1,10);
            }
            for(int sign=-1;sign<=1;sign+=2)
            {
                var top=Lens(sign*66*Mathf.Deg2Rad,1);
                var low=Lens(sign*66*Mathf.Deg2Rad,0);
                Shell(low,top,.014f,.013f,rubber,1,16);
                Shell(new Vector3(sign*.094f,.371f,-.082f),new Vector3(sign*.101f,.367f,.024f),.019f,.018f,cloth,1,14);
                Plate(sign*.10f,.367f,-.055f,.013f,.027f,.033f,graphite);
            }
            // Sparse clear beads sit on the frame, not across the wearer's sight line.
            for(int j=0;j<7;j++)
            {
                float theta=(-51+j*17)*Mathf.Deg2Rad;
                var p=Lens(theta,.985f)+Vector3.back*.004f;
                Shell(p,p+new Vector3(.0004f,-.002f,-.001f),.0025f,.0031f,Paint("#9cb8b6",.85f),.65f,12);
            }
        }
        public void OperatorHead(Operator role)
        {
            bool heavy=role.id=="rock",scout=role.id=="swift",medic=role.id=="medic",engineer=role.id=="tech";
            var soft=Paint("#263031",.055f);
            var helmet=Paint(medic?"#b5baaa":scout?"#636f5c":heavy?"#505e5c":"#6e7669",.29f);
            var border=Paint("#8c9788",.45f);
            var identity=Color.Lerp(Paint(role.color,.16f),Paint("#969b80",.16f),.28f);
            // Neck and cranium retain human widths beneath the equipment. No shoulder or torso geometry is added.
            OHVolume(new[]{new Vector4(.183f,.116f,.060f,.058f),new Vector4(.222f,.121f,.061f,.059f),
                new Vector4(.254f,.128f,.062f,.059f),new Vector4(.278f,.144f,.073f,.066f),
                new Vector4(.311f,.165f,.092f,.078f),new Vector4(.366f,.170f,.107f,.087f),
                new Vector4(.413f,.169f,.102f,.089f),new Vector4(.457f,.146f,.083f,.082f)},soft,44,false,.012f);
            OHMask(soft);
            // An irregular low-cut shell follows brow, temples and occiput with a smoothly curved asymmetric crown.
            float spread=heavy?1.055f:scout?.967f:1;
            OHVolume(new[]{new Vector4(.405f,.203f*spread,.126f,.109f),new Vector4(.427f,.216f*spread,.130f,.119f),
                new Vector4(.468f,.207f*spread,.124f,.122f),new Vector4(.503f,.175f*spread,.103f,.106f),
                new Vector4(.527f,.120f*spread,.074f,.077f),new Vector4(.538f,.051f*spread,.032f,.038f),
                new Vector4(.540f,.015f,.008f,.011f)},helmet,64,true,.002f);
            // Thin rolled edge follows the brow; it is never a continuous metal band around the eyes.
            for(int j=0;j<35;j++)
            {
                float a=Mathf.Lerp(-100,100,j/35f)*Mathf.Deg2Rad,b=Mathf.Lerp(-100,100,(j+1)/35f)*Mathf.Deg2Rad;
                var p=OHFront(a,.410f+.009f*Mathf.Cos(a)-.009f*Mathf.Sin(a)*Mathf.Sin(a),.204f*spread,.127f);
                var q=OHFront(b,.410f+.009f*Mathf.Cos(b)-.009f*Mathf.Sin(b)*Mathf.Sin(b),.204f*spread,.127f);
                Shell(p,q,.007f,.007f,border,1,10);
            }
            OHGoggles(helmet);
            // Low-profile lamp mount and woven straps across the helmet shell.
            for(int side=-1;side<=1;side+=2)
            {
                var rim=new Vector3(side*.058f,.428f,-.143f);
                var end=new Vector3(side*.045f,.507f,-.112f);
                Shell(rim,end,.022f,.008f,cloth,.87f,10);
                Shell(end,new Vector3(side*.032f,.536f,-.060f),.019f,.009f,cloth,1,10);
                for(int j=0;j<3;j++)
                    Plate(side*(.048f+j*.007f),.466f-j*.013f,-.146f,.008f,.006f,.011f,border);
            }
            if(role.id=="guide" || heavy)
            {
                Plate(0,.46f,-.156f,.072f,.052f,.019f,rubber);
                Plate(0,.464f,-.17f,.059f,.035f,.014f,graphite);
                Plate(0,.461f,-.178f,.038f,.009f,.006f,identity);
                Tube(.018f,.471f,-.179f,.009f,.004f,border);
            }
            for(int j=0;j<5;j++)
            {
                var a=OHFront(-.54f,.266f+j*.009f,.177f,.122f);
                var b=OHFront(.54f,.263f+j*.009f,.177f,.122f);
                var mid=OHFront(0,.256f+j*.01f,.188f,.139f);
                Shell(a,mid,.003f,.007f,cloth,1,10);
                Shell(mid,b,.003f,.006f,cloth,.65f,10);
            }
            foreach(int sign in new[]{-1,1})
            {
                // Low-profile hearing protection, rail adapter, captive fastener and the chin retention strap.
                Shell(new Vector3(sign*.083f,.360f,-.018f),new Vector3(sign*.116f,.360f,-.018f),.068f,.085f,rubber,1,30);
                Shell(new Vector3(sign*.113f,.360f,-.018f),new Vector3(sign*.127f,.360f,-.018f),.060f,.076f,helmet,.92f,30);
                Shell(new Vector3(sign*.127f,.360f,-.018f),new Vector3(sign*.130f,.360f,-.018f),.034f,.052f,graphite,1,24);
                Plate(sign*.104f,.418f,-.015f,.011f,.024f,.063f,graphite);
                Plate(sign*.11f,.421f,-.028f,.01f,.01f,.017f,border);
                Shell(new Vector3(sign*.091f,.340f,-.01f),new Vector3(sign*.065f,.261f,-.103f),.011f,.010f,rubber,1,16);
                Plate(sign*.061f,.266f,-.105f,.022f,.018f,.013f,graphite);
                Tube(sign*.075f,.421f,-.122f,.008f,.007f,border);
                Plate(sign*.103f,.435f,-.052f,.012f,.027f,.041f,identity);
            }
            // A flexible left boom passes around the cheek, ending below the cloth-covered mouth.
            Shell(new Vector3(-.125f,.351f,-.029f),new Vector3(-.116f,.302f,-.106f),.005f,.005f,rubber,1,14);
            Shell(new Vector3(-.116f,.302f,-.106f),new Vector3(-.060f,.300f,-.169f),.005f,.005f,rubber,1,14);
            Shell(new Vector3(-.060f,.300f,-.169f),new Vector3(-.038f,.300f,-.170f),.013f,.012f,graphite,.88f,18);
            // Rear retention wheel and fabric-backed counterweight sit inside the skull's existing silhouette.
            Plate(0,.389f,.071f,.081f,.046f,.023f,cloth);
            Tube(0,.386f,.085f,.029f,.013f,graphite);
            Plate(0,.427f,.091f,.075f,.041f,.026f,graphite);
            Plate(0,.427f,.107f,.043f,.011f,.005f,identity);
            if(scout)
            {
                // A folded paired low-light optic gives the scout a compact, forward-biased silhouette.
                Plate(0,.450f,-.158f,.081f,.031f,.027f,graphite);
                for(int sign=-1;sign<=1;sign+=2)
                {
                    Tube(sign*.027f,.451f,-.183f,.028f,.036f,helmet);
                    Tube(sign*.027f,.451f,-.203f,.018f,.006f,Paint("#526e6a",.85f));
                }
                Shell(new Vector3(0,.466f,-.147f),new Vector3(0,.485f,-.111f),.018f,.015f,rubber,1,16);
            }
            else if(heavy)
            {
                // Separate curved cheek protection preserves the nose and jaw silhouette.
                foreach(int sign in new[]{-1,1})
                {
                    Shell(new Vector3(sign*.086f,.327f,-.083f),new Vector3(sign*.067f,.266f,-.109f),.033f,.042f,helmet,.80f,22);
                    Shell(new Vector3(sign*.091f,.406f,-.069f),new Vector3(sign*.099f,.436f,.011f),.025f,.023f,graphite,1,20);
                    Plate(sign*.081f,.31f,-.119f,.017f,.008f,.012f,identity);
                }
            }
            else if(medic)
            {
                // A pale helmet and modest textile medical patch remain legible from either side.
                foreach(int sign in new[]{-1,1})
                {
                    Plate(sign*.087f,.445f,-.082f,.022f,.041f,.031f,cloth);
                    Plate(sign*.100f,.446f,-.082f,.003f,.027f,.008f,identity);
                    Plate(sign*.100f,.446f,-.082f,.003f,.008f,.026f,identity);
                }
                Plate(0,.450f,-.157f,.041f,.032f,.012f,identity);
            }
            else if(engineer)
            {
                // An inspection lamp and protected side cable distinguish the engineer without oversized headgear.
                Plate(-.083f,.451f,-.103f,.027f,.028f,.024f,graphite);
                Tube(-.085f,.451f,-.123f,.026f,.028f,helmet);
                Tube(-.085f,.451f,-.14f,.018f,.006f,Paint("#c8c4a0",.87f));
                Shell(new Vector3(-.106f,.441f,-.076f),new Vector3(-.108f,.438f,.035f),.006f,.006f,rubber,1,12);
                Plate(-.097f,.447f,.047f,.022f,.035f,.042f,graphite);
            }
            else
            {
                // The guide carries a flat route sensor and a restrained communications antenna.
                Plate(.095f,.441f,-.034f,.022f,.035f,.071f,graphite);
                Plate(.108f,.443f,-.034f,.006f,.019f,.042f,identity);
                Shell(new Vector3(.097f,.452f,.032f),new Vector3(.109f,.518f,.055f),.006f,.006f,rubber,.76f,14);
                Plate(0,.459f,-.154f,.045f,.024f,.016f,graphite);
            }
        }
    }
}
