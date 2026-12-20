using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // Coach body is centred on the ground. Forward is +Z, windshield planes are +/-4.125m.
        void ShuttleCab(Transform root)
        {
            const string paint="#e6eee9", blue="#194d80", cyan="#29a1c0", rubber="#18252c", silver="#a5b4b5";
            var cab=Group(root,"校车前后围");
            // Shallow faceted fascia follows the same 2.34m width as the body.
            CabBand(cab,1,.825f,.65f,paint);
            CabBand(cab,1,.48f,.20f,blue);
            CabBand(cab,1,2.735f,.07f,rubber);
            CabBand(cab,1,3.105f,.14f,paint);
            CabBand(cab,1,3.218f,.065f,paint);
            CabBand(cab,-1,.9775f,1.145f,paint);
            CabBand(cab,-1,.43f,.18f,blue);
            CabBand(cab,-1,2.66f,.12f,rubber);
            CabBand(cab,-1,2.91f,.38f,paint);
            CabBand(cab,-1,3.177f,.14f,paint);
            foreach(int side in new[]{-1,1})
            {
                // Front and rear glazing apertures are left entirely open for the glass model.
                Part(cab,new Vector3(side*1.09f,1.925f,4.102f),new Vector3(.16f,1.55f,.16f),paint);
                Part(cab,new Vector3(side*1.022f,1.925f,4.144f),new Vector3(.022f,1.55f,.035f),rubber);
                Part(cab,new Vector3(side*1.075f,2.075f,-4.09f),new Vector3(.19f,1.05f,.17f),paint);
                Part(cab,new Vector3(side*.992f,2.075f,-4.147f),new Vector3(.024f,1.05f,.031f),rubber);
                // Reinforced shoulder trim meets the horizontal blue belt at the sides.
                Part(cab,new Vector3(side*1.145f,1.05f,3.99f),new Vector3(.047f,.16f,.36f),blue);
                Part(cab,new Vector3(side*1.145f,1.46f,-4f),new Vector3(.047f,.11f,.31f),blue);
                // Recessed dual projector headlights and warm corner indicators.
                float x=side*.831f;
                Part(cab,new Vector3(x,.885f,4.185f),new Vector3(.46f,.225f,.056f),rubber);
                Part(cab,new Vector3(x,.891f,4.217f),new Vector3(.412f,.18f,.018f),silver);
                Part(cab,new Vector3(x,.895f,4.229f),new Vector3(.384f,.157f,.013f),rubber);
                for(int lamp=0;lamp<2;lamp++)
                {
                    float lx=x+side*(-.102f+lamp*.184f);
                    Part(cab,new Vector3(lx,.893f,4.244f),new Vector3(.128f,.128f,.03f),silver,false,PrimitiveType.Sphere);
                    Part(cab,new Vector3(lx,.893f,4.261f),new Vector3(.092f,.092f,.012f),lamp==0?"#e0f3e8":"#bedcdd",true,PrimitiveType.Sphere);
                    Part(cab,new Vector3(lx,.94f,4.262f),new Vector3(.086f,.014f,.009f),rubber);
                }
                Part(cab,new Vector3(x,.792f,4.24f),new Vector3(.382f,.021f,.012f),"#c4f2ec",true);
                Part(cab,new Vector3(x+side*.195f,.855f,4.235f),new Vector3(.022f,.13f,.015f),cyan,true);
                Part(cab,new Vector3(side*1.039f,1.011f,4.176f),new Vector3(.123f,.047f,.025f),rubber);
                Part(cab,new Vector3(side*1.039f,1.014f,4.195f),new Vector3(.105f,.024f,.014f),"#e8ae48",true);
                // Paired front fog lamps are protected by the lower bumper.
                Part(cab,new Vector3(side*.91f,.452f,4.18f),new Vector3(.189f,.097f,.025f),rubber);
                Part(cab,new Vector3(side*.91f,.452f,4.199f),new Vector3(.12f,.034f,.011f),"#b9d8cf",true);
                // Two-section electrically adjusted mirrors extend from the A pillars.
                var a=new Vector3(side*1.085f,2.47f,4.025f);
                var b=new Vector3(side*1.391f,2.389f,4.02f);
                CabRod(cab,a,b,.039f,rubber);
                CabRod(cab,new Vector3(side*1.145f,2.275f,4.008f),b,.026f,rubber);
                Part(cab,new Vector3(side*1.411f,2.235f,4.028f),new Vector3(.19f,.445f,.123f),paint);
                Part(cab,new Vector3(side*1.411f,2.232f,3.959f),new Vector3(.158f,.391f,.022f),rubber);
                Part(cab,new Vector3(side*1.411f,2.286f,3.944f),new Vector3(.129f,.235f,.013f),"#75949b");
                Part(cab,new Vector3(side*1.411f,2.094f,3.943f),new Vector3(.129f,.102f,.014f),"#abc0bd");
                Part(cab,new Vector3(side*1.411f,2.14f,3.93f),new Vector3(.14f,.012f,.008f),rubber);
                Part(cab,new Vector3(side*1.503f,2.27f,4.033f),new Vector3(.009f,.059f,.056f),"#f2b55d",true);
                // Rear lighting sits outside the engine-service hatch.
                float rx=side*.992f;
                Part(cab,new Vector3(rx,1.032f,-4.177f),new Vector3(.228f,.65f,.054f),rubber);
                Part(cab,new Vector3(rx,1.037f,-4.207f),new Vector3(.182f,.594f,.015f),silver);
                string[] tones={"#d55746","#b82c2d","#e4b557","#c7dbd4"};
                for(int lamp=0;lamp<4;lamp++)
                {
                    float y=1.25f-lamp*.145f;
                    Part(cab,new Vector3(rx,y,-4.221f),new Vector3(.151f,.113f,.014f),tones[lamp],true);
                    for(int bar=0;bar<3;bar++)
                        Part(cab,new Vector3(rx,y-.033f+bar*.032f,-4.23f),new Vector3(.132f,.006f,.006f),lamp<2?"#f38670":"#f1e9ce",true);
                }
                Part(cab,new Vector3(side*.92f,.433f,-4.194f),new Vector3(.25f,.071f,.024f),rubber);
                Part(cab,new Vector3(side*.92f,.434f,-4.212f),new Vector3(.208f,.039f,.013f),"#c7a05b",true);
                // Tow-eye covers and small bumper screws are visible at pedestrian height.
                Part(cab,new Vector3(side*.622f,.347f,4.153f),new Vector3(.099f,.055f,.013f),paint);
                Part(cab,new Vector3(side*.63f,.353f,-4.17f),new Vector3(.11f,.061f,.014f),paint);
                foreach(int end in new[]{-1,1})
                    Part(cab,new Vector3(side*1.09f,.41f,end*4.155f),new Vector3(.025f,.025f,.013f),silver,false,PrimitiveType.Sphere);
            }
            // Electronic destination panel. The type group adds the route lettering on its face.
            Part(cab,new Vector3(0,2.9f,4.169f),new Vector3(1.937f,.31f,.065f),rubber);
            Part(cab,new Vector3(0,2.9f,4.207f),new Vector3(1.851f,.249f,.01f),"#071417");
            Part(cab,new Vector3(0,2.9f,4.211f),new Vector3(1.807f,.215f,.002f),"#081312");
            // Broad intake includes separated louver bars and a finer inner grille.
            Part(cab,new Vector3(0,.673f,4.185f),new Vector3(1.49f,.19f,.045f),rubber);
            for(int j=0;j<4;j++)
                Part(cab,new Vector3(0,.606f+j*.041f,4.213f),new Vector3(1.418f,.014f,.025f),blue);
            for(int j=-13;j<=13;j++)
                Part(cab,new Vector3(j*.049f,.677f,4.202f),new Vector3(.01f,.149f,.015f),"#42545b");
            // Narrow blue nose trim and inset manufacturer medallion.
            Part(cab,new Vector3(0,1.073f,4.187f),new Vector3(1.733f,.038f,.029f),blue);
            Part(cab,new Vector3(0,1.014f,4.21f),new Vector3(.179f,.086f,.014f),silver);
            Part(cab,new Vector3(0,1.014f,4.223f),new Vector3(.143f,.059f,.011f),blue);
            // Number-plate brackets leave their lettering to the sign group.
            foreach(int end in new[]{-1,1})
            {
                float y=end==1?.453f:.557f;
                Part(cab,new Vector3(0,y,end*4.202f),new Vector3(.49f,.143f,.026f),rubber);
                Part(cab,new Vector3(0,y,end*4.22f),new Vector3(.442f,.107f,.011f),end==1?"#3f829a":"#bcab6d");
                for(int side=-1;side<=1;side+=2)
                    Part(cab,new Vector3(side*.189f,y+.035f,end*4.228f),new Vector3(.012f,.012f,.007f),silver,false,PrimitiveType.Sphere);
            }
            // Pantograph wipers rest below the driver's normal field of view.
            for(int side=-1;side<=1;side+=2)
            {
                var baseAt=new Vector3(side*.47f,1.165f,4.177f);
                var hinge=new Vector3(side*.625f,1.394f,4.179f);
                var tip=new Vector3(side*.69f,1.49f,4.179f);
                CabRod(cab,baseAt,hinge,.021f,rubber);
                CabRod(cab,baseAt+new Vector3(-side*.043f,.005f,0),hinge+new Vector3(-side*.035f,0,0),.012f,Steel);
                CabRod(cab,tip+new Vector3(-side*.25f,-.036f,.007f),tip+new Vector3(side*.25f,.036f,.007f),.015f,rubber);
                CabRod(cab,tip+new Vector3(-side*.23f,-.033f,.014f),tip+new Vector3(side*.23f,.033f,.014f),.007f,"#7b8c8d");
                Part(cab,baseAt,new Vector3(.057f,.036f,.019f),rubber,false,PrimitiveType.Sphere);
            }
            // Rear service cover has a perimeter seam, ventilation slots, hinges and locking latches.
            Part(cab,new Vector3(0,1.015f,-4.182f),new Vector3(1.588f,.795f,.029f),rubber);
            Part(cab,new Vector3(0,1.015f,-4.204f),new Vector3(1.548f,.756f,.019f),paint);
            for(int j=0;j<7;j++)
            {
                float y=.797f+j*.064f;
                Part(cab,new Vector3(0,y,-4.218f),new Vector3(1.262f,.027f,.014f),rubber);
                Part(cab,new Vector3(0,y+.012f,-4.23f),new Vector3(1.292f,.012f,.024f),"#8ca09e");
            }
            foreach(int side in new[]{-1,1})
            {
                Part(cab,new Vector3(side*.702f,1.399f,-4.221f),new Vector3(.106f,.03f,.028f),silver);
                Part(cab,new Vector3(side*.708f,.716f,-4.224f),new Vector3(.037f,.062f,.015f),blue);
                Part(cab,new Vector3(side*.71f,.721f,-4.235f),new Vector3(.013f,.014f,.007f),silver);
                Part(cab,new Vector3(side*.624f,2.764f,-4.17f),new Vector3(.367f,.046f,.024f),"#d34b3a",true);
            }
            Part(cab,new Vector3(0,2.751f,-4.17f),new Vector3(.414f,.055f,.03f),rubber);
            Part(cab,new Vector3(0,2.751f,-4.191f),new Vector3(.373f,.027f,.015f),"#e3614c",true);
            Part(cab,new Vector3(0,3.129f,-4.115f),new Vector3(2.024f,.045f,.144f),blue);
        }

        void CabBand(Transform parent,int end,float y,float height,string color)
        {
            // Individual shallow panels form a gently rounded nose and tail.
            const int count=16;
            for(int j=0;j<count;j++)
            {
                float x=-1.17f+(j+.5f)*2.34f/count;
                float z=end*(4.178f-.091f*Mathf.Pow(Mathf.Abs(x)/1.17f,4));
                var t=Part(parent,new Vector3(x,y,z),new Vector3(2.34f/count+.008f,height,.077f),color).transform;
                float slope=-end*.364f*Mathf.Pow(x/1.17f,3)/1.17f;
                t.localRotation=Quaternion.Euler(0,-Mathf.Atan(slope)*Mathf.Rad2Deg,0);
            }
        }

        void CabRod(Transform parent,Vector3 a,Vector3 b,float diameter,string color)
        {
            var t=Part(parent,(a+b)*.5f,new Vector3(diameter,Vector3.Distance(a,b)*.5f,diameter),color,false,PrimitiveType.Cylinder).transform;
            t.localRotation=Quaternion.FromToRotation(Vector3.up,b-a);
        }
    }
}
