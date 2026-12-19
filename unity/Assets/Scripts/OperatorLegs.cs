using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Continuous trouser sections describe the quadriceps, knee and calf instead of stacked cuffs.
        void OperatorLegLoft(Vector3[] centers,Vector2[] sizes,Color tint,float folds=0,int sides=28)
        {
            if(folds>0)
            {
                // More rings at the kneecap and ankle let cloth bunch across a moving joint.
                int steps=6,n=steps*(centers.Length-1)+1;
                var rails=new Vector3[n];var breadth=new Vector2[n];
                for(int i=0;i<n;i++)
                {
                    int a=Mathf.Min(i/steps,centers.Length-2);
                    float f=(float)i/steps-a;
                    rails[i]=Vector3.Lerp(centers[a],centers[a+1],f);
                    breadth[i]=Vector2.Lerp(sizes[a],sizes[a+1],f);
                }
                centers=rails;sizes=breadth;
            }
            int first=vertices.Count;
            bool ascending=centers[centers.Length-1].y>centers[0].y;
            for(int ring=0;ring<centers.Length;ring++)
                for(int side=0;side<sides;side++)
                {
                    float a=side*Mathf.PI*2/sides;
                    float y=centers[ring].y,sideSign=Mathf.Sign(centers[ring].x);
                    float gather=Mathf.Exp(-Mathf.Pow((y+.702f)/.105f,2))+
                        .86f*Mathf.Exp(-Mathf.Pow((y+.895f)/.077f,2))+
                        .93f*Mathf.Exp(-Mathf.Pow((y+1.078f)/.071f,2));
                    float drape=Mathf.Sin(a*6+5*y)+.41f*Mathf.Sin(a*9-13*y)*Mathf.Cos(y*28);
                    float cross=Mathf.Sin(91*y+1.8f*Mathf.Cos(2*a+15*y)+sideSign)+.45f*Mathf.Cos(134*y+3*Mathf.Sin(a));
                    float wrinkle=1+folds*(drape*.59f+cross*gather*1.46f+.39f*Mathf.Cos(45*y+8*Mathf.Sin(a)));
                    var p=centers[ring]+new Vector3(Mathf.Cos(a)*sizes[ring].x*.5f*wrinkle,0,Mathf.Sin(a)*sizes[ring].y*.5f*wrinkle);
                    float shadow=1+folds*(cross*1.92f*gather+drape);
                    vertices.Add(p);colors.Add(new Color(tint.r*shadow,tint.g*shadow,tint.b*shadow,tint.a));
                    if(ring==0)continue;
                    int i=first+ring*sides+side,j=first+ring*sides+(side+1)%sides;
                    triangles.Add(i-sides);triangles.Add(ascending?i:j);triangles.Add(ascending?j:i);
                    triangles.Add(i-sides);triangles.Add(ascending?j:j-sides);triangles.Add(ascending?j-sides:j);
                }
            // Flat cap is covered by the pelvis or cuff, while keeping the volume closed.
            int top=vertices.Count;vertices.Add(centers[0]);colors.Add(tint);
            int bottom=vertices.Count;vertices.Add(centers[centers.Length-1]);colors.Add(tint);
            int last=first+(centers.Length-1)*sides;
            for(int i=0;i<sides;i++)
            {
                int j=(i+1)%sides;
                triangles.Add(top);triangles.Add(first+(ascending?i:j));triangles.Add(first+(ascending?j:i));
                triangles.Add(bottom);triangles.Add(last+(ascending?j:i));triangles.Add(last+(ascending?i:j));
            }
        }

        public void OperatorLegs(Operator role)
        {
            bool heavy=role.id=="rock";
            Color fabric=Paint(role.id=="swift"?"#363e3c":role.id=="medic"?"#49504b":"#3a423c",.065f);
            Color fold=Color.Lerp(fabric,Paint("#697267",.07f),.16f);
            Color seam=Paint("#747969",.08f), webbing=Paint("#232c28",.07f);
            Color armor=Paint(heavy?"#394946":"#46504a",.26f), rim=Paint("#657068",.28f);
            Color professional=Color.Lerp(Paint(role.color,.09f),Paint("#6d7564",.09f),.48f);
            for(int side=-1;side<=1;side+=2)
            {
                float step=side<0?-.063f:.038f;
                float width=heavy?1.065f:1;
                var hip=new Vector3(side*.098f,-.35f,0);
                var knee=new Vector3(side*.139f,-.790f,step-.046f);
                var ankle=new Vector3(side*.174f,-1.210f,step+.017f);
                Vector3[] points={hip+Vector3.up*.027f,Vector3.Lerp(hip,knee,.14f),Vector3.Lerp(hip,knee,.33f),
                    Vector3.Lerp(hip,knee,.56f),Vector3.Lerp(hip,knee,.78f),knee+Vector3.up*.022f,knee-Vector3.up*.037f,
                    Vector3.Lerp(knee,ankle,.29f)+Vector3.forward*.014f,Vector3.Lerp(knee,ankle,.51f)+Vector3.forward*.019f,
                    Vector3.Lerp(knee,ankle,.73f)+Vector3.forward*.010f,ankle+Vector3.up*.058f,ankle+Vector3.down*.012f};
                Vector2[] diameters={new Vector2(.191f,.218f),new Vector2(.208f,.231f),new Vector2(.204f,.228f),
                    new Vector2(.187f,.216f),new Vector2(.169f,.195f),new Vector2(.158f,.178f),new Vector2(.157f,.175f),
                    new Vector2(.164f,.193f),new Vector2(.153f,.184f),new Vector2(.130f,.154f),new Vector2(.119f,.140f),new Vector2(.115f,.133f)};
                for(int i=0;i<diameters.Length;i++)diameters[i]*=width;
                OperatorLegLoft(points,diameters,fabric,.034f);
                // Long external seams sit on the side of the leg, with a double stitched seam around the knee reinforcement.
                var upper=(knee-hip).normalized;var lower=(ankle-knee).normalized;
                Shell(hip+new Vector3(side*.095f,-.04f,.019f),knee+new Vector3(side*.079f,.06f,.013f),.004f,.005f,fold,1,8);
                Shell(knee+new Vector3(side*.073f,-.10f,.008f),ankle+new Vector3(side*.052f,.07f,.015f),.004f,.005f,fold,1,8);
                Shell(Vector3.Lerp(hip,knee,.18f)+Vector3.back*.107f,Vector3.Lerp(hip,knee,.50f)+Vector3.back*.105f,.004f,.005f,seam,1,8);
                // Cloth tension across the knee makes shallow asymmetric diagonal ridges, not circular armour bands.
                for(int j=0;j<5;j++)
                {
                    float y=-.672f-j*.034f;
                    float offset=side*.139f;
                    float z=step-.086f-(j<2?.010f:0);
                    var a=new Vector3(offset-.063f,y,z);
                    var b=new Vector3(offset+.060f,y-.014f-Mathf.Sin(j*2.3f+side)*.005f,z+.008f);
                    Shell(a,b,.007f,.011f,j%2==0?fold:fabric,.52f,10);
                }
                for(int j=0;j<4;j++)
                {
                    var p=Vector3.Lerp(knee,ankle,.12f+j*.054f)+Vector3.forward*.079f;
                    Shell(p+Vector3.left*.050f,p+new Vector3(.054f,-.014f,-.006f),.010f,.013f,j%2==0?fold:fabric,.61f,10);
                }
                for(int j=0;j<3;j++)
                {
                    var p=Vector3.Lerp(knee,ankle,.71f+j*.070f);
                    Shell(p+new Vector3(-.043f,.007f,-.064f),p+new Vector3(.044f,-.008f,-.059f),.009f,.012f,fold,.6f,10);
                }
                // Soft knee backing follows the patella; the hard cup floats over it with a small ventilation recess.
                Plate(knee.x,knee.y-.004f,knee.z-.095f,.159f*width,.183f,.039f,webbing,.92f);
                OperatorLegLoft(new[]{new Vector3(knee.x,knee.y+.078f,knee.z-.108f),new Vector3(knee.x,knee.y+.045f,knee.z-.121f),
                    new Vector3(knee.x,knee.y-.038f,knee.z-.121f),new Vector3(knee.x,knee.y-.080f,knee.z-.107f)},
                    new[]{new Vector2(.105f*width,.024f),new Vector2(.139f*width,.041f),new Vector2(.134f*width,.041f),new Vector2(.085f*width,.023f)},armor,0,20);
                Plate(knee.x,knee.y+.004f,knee.z-.146f,.075f,.034f,.011f,rim);
                Plate(knee.x,knee.y+.004f,knee.z-.153f,.043f,.009f,.003f,webbing);
                foreach(int e in new[]{-1,1})Tube(knee.x+e*.055f,knee.y-.035f,knee.z-.141f,.010f,.005f,rim);
                foreach(float fraction in new[]{.055f,.205f})
                {
                    var p=Vector3.Lerp(knee,ankle,fraction);
                    Shell(p+Vector3.up*.009f,p-Vector3.up*.009f,.167f*width,.185f*width,webbing,.98f,14);
                }
                // A left utility pouch and a right slim holster break the mirrored silhouette.
                float outer=side*.231f;
                if(side<0)
                {
                    Plate(outer,-.511f,step+.004f,.082f,.205f,.153f,fabric,.87f);
                    Plate(outer-.008f,-.422f,step-.003f,.090f,.053f,.157f,fold,.86f);
                    Plate(outer-.051f,-.469f,step-.037f,.007f,.083f,.027f,webbing);
                    Plate(outer-.056f,-.473f,step-.037f,.009f,.037f,.033f,rim);
                    for(int j=0;j<5;j++)Plate(outer-.052f,-.520f+j*.017f,step+.025f,.004f,.005f,.052f,seam);
                }
                else
                {
                    Plate(outer,-.503f,step+.014f,.073f,.242f,.111f,webbing,.83f);
                    Plate(outer+.019f,-.442f,step+.010f,.052f,.112f,.094f,armor,.95f);
                    Plate(outer+.047f,-.482f,step-.001f,.009f,.139f,.067f,graphite,.81f);
                    Plate(outer+.017f,-.367f,step+.036f,.048f,.074f,.052f,rubber);
                    Plate(outer+.043f,-.562f,step+.013f,.010f,.026f,.060f,rim);
                }
                // Two subdued retention straps, plus one small role-coloured fabric ownership tab.
                foreach(float t in new[]{.30f,.57f})
                {
                    var p=Vector3.Lerp(hip,knee,t);
                    Shell(p+Vector3.up*.008f,p-Vector3.up*.008f,.222f*width,.246f*width,webbing,.99f,24);
                }
                Plate(outer+side*.045f,-.400f,step-.018f,.006f,.022f,.052f,professional);
                var buckle=Vector3.Lerp(hip,knee,.31f);
                Plate(buckle.x+side*.054f,buckle.y,buckle.z-.109f,.039f,.031f,.012f,webbing);
                Plate(buckle.x+side*.054f,buckle.y,buckle.z-.117f,.022f,.012f,.005f,rim);
                Plate(outer,-.479f,step-.081f,.052f,.065f,.018f,webbing,.93f);
                Plate(outer,-.460f,step-.092f,.041f,.011f,.005f,professional);
                for(int j=0;j<3;j++)Plate(outer,-.484f-.009f*j,step-.093f,.027f,.004f,.004f,seam);
                var upperFace=Vector3.Lerp(hip,knee,.46f);
                Plate(upperFace.x,upperFace.y,upperFace.z-.11f,.102f,.085f,.023f,fold,.92f);
                Plate(upperFace.x,upperFace.y+.025f,upperFace.z-.125f,.109f,.039f,.008f,webbing);
                Plate(upperFace.x,upperFace.y-.001f,upperFace.z-.13f,.025f,.027f,.006f,armor);
                OperatorFootwear(ankle,side,heavy,professional);
            }
        }

        void OperatorFootwear(Vector3 ankle,int side,bool heavy,Color professional)
        {
            int start=vertices.Count;
            Color leather=Paint("#343b36",.13f), rubberSole=Paint("#1a211e",.07f), canvas=Paint("#414940",.065f);
            Color stitching=Paint("#777b6c",.09f), reinforcement=Paint("#475149",.18f);
            float breadth=heavy?1.055f:1;
            // A foot-shaped perimeter has a broad rounded toe, a narrow waist and a separate heel.
            Vector2[] outline={new Vector2(-.045f,.100f),new Vector2(.045f,.100f),new Vector2(.061f,.070f),
                new Vector2(.060f,-.008f),new Vector2(.074f,-.094f),new Vector2(.074f,-.156f),new Vector2(.057f,-.197f),
                new Vector2(.026f,-.213f),new Vector2(-.029f,-.212f),new Vector2(-.061f,-.196f),
                new Vector2(-.077f,-.158f),new Vector2(-.076f,-.092f),new Vector2(-.061f,-.007f),new Vector2(-.061f,.071f)};
            for(int layer=0;layer<4;layer++)
            {
                float y=layer==0?-.130f:layer==1?-.104f:layer==2?-.082f:-.045f;
                float scale=layer<2?1:layer==2?.97f:.89f;
                for(int j=0;j<outline.Length;j++)
                {
                    int n=(j+1)%outline.Length;
                    var p=outline[j];var q=outline[n];
                    float nextY=layer==3?-.024f:layer==0?-.104f:layer==1?-.082f:-.045f;
                    float nextScale=layer==3?.77f:layer==0?1:layer==1?.97f:.89f;
                    Face(new Vector3(p.x*scale*breadth,y,p.y*scale),new Vector3(q.x*scale*breadth,y,q.y*scale),
                        new Vector3(q.x*nextScale*breadth,nextY,q.y*nextScale),new Vector3(p.x*nextScale*breadth,nextY,p.y*nextScale),layer<2?rubberSole:leather);
                }
            }
            int cap=vertices.Count;
            vertices.Add(new Vector3(0,-.004f,-.053f));colors.Add(leather);
            for(int i=0;i<outline.Length;i++)
            {
                vertices.Add(new Vector3(outline[i].x*.77f*breadth,-.024f,outline[i].y*.77f));colors.Add(leather);
            }
            for(int i=0;i<outline.Length;i++)
            {
                triangles.Add(cap);triangles.Add(cap+1+i);triangles.Add(cap+1+(i+1)%outline.Length);
            }
            // Separate rear heel pad and front lug rows leave a raised arch rather than one rectangular block.
            Plate(0,-.119f,.054f,.118f*breadth,.021f,.077f,rubberSole);
            for(int j=0;j<6;j++)
            {
                float z=-.181f+j*.036f;
                Shell(new Vector3(-.055f*breadth,-.126f,z),new Vector3(.055f*breadth,-.126f,z+.012f),.006f,.008f,rubberSole,1,8);
            }
            OperatorLegLoft(new[]{new Vector3(0,-.057f,.009f),new Vector3(0,.025f,.011f),new Vector3(0,.115f,.011f),new Vector3(0,.144f,.011f)},
                new[]{new Vector2(.122f*breadth,.156f),new Vector2(.112f*breadth,.130f),new Vector2(.111f*breadth,.129f),new Vector2(.122f*breadth,.137f)},leather,.014f,24);
            // The toe cap and instep have their own leather tension, seam and fabric tongue.
            Shell(new Vector3(-.055f*breadth,-.043f,-.160f),new Vector3(.055f*breadth,-.043f,-.160f),.005f,.006f,stitching,1,10);
            Plate(0,-.032f,-.157f,.118f*breadth,.018f,.064f,reinforcement,.92f);
            Shell(new Vector3(0,-.027f,-.130f),new Vector3(0,.120f,-.055f),.072f,.017f,canvas,.86f,16);
            for(int j=0;j<7;j++)
            {
                float y=-.011f+j*.019f,z=-.126f+j*.0102f;
                foreach(int e in new[]{-1,1})
                {
                    Tube(e*.042f*breadth,y,z,.008f,.005f,reinforcement);
                    Shell(new Vector3(-e*.039f*breadth,y,z-.005f),new Vector3(e*.039f*breadth,y+.015f,z+.003f),.0038f,.004f,rubberSole,1,8);
                }
            }
            foreach(int e in new[]{-1,1})
            {
                Shell(new Vector3(e*.053f*breadth,-.030f,.067f),new Vector3(e*.050f*breadth,.109f,.064f),.010f,.014f,reinforcement,1,10);
                Shell(new Vector3(e*.062f*breadth,-.077f,-.151f),new Vector3(e*.056f*breadth,-.077f,.064f),.004f,.005f,stitching,1,8);
            }
            Shell(new Vector3(0,.083f,.074f),new Vector3(0,.160f,.079f),.030f,.011f,canvas,1,12);
            Plate(side*.059f,.073f,.013f,.007f,.019f,.036f,professional);
            // Rotate each complete shoe about its ankle, retaining flat contact at y=-1.34.
            var turn=Quaternion.Euler(0,-side*7,0);
            for(int i=start;i<vertices.Count;i++)vertices[i]=ankle+turn*vertices[i];
        }
    }
}
