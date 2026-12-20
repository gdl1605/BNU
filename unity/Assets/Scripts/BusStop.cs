using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // The poster case and the power cabinet are also two solids in the walkable grid.
        void BusStop(Transform ground)
        {
            const string blue="#255379",anodized="#899ba2", enamel="#dce2d9", frame="#273b4a";
            var stop=Group(ground,"西区 · 16 路站台");
            stop.localPosition=new Vector3(-32.02f,0,1.1f);
            void Box(float x,float y,float z,float w,float h,float d,string tint,bool live=false)
            {
                Part(stop,new Vector3(x,y,z),new Vector3(w,h,d),tint,live);
            }
            Box(0,1.22f,0,.20f,2.44f,4.10f,frame);
            Box(0,.10f,0,.25f,.2f,4.18f,anodized);
            Box(0,.24f,0,.218f,.08f,4.14f,blue);
            for(int i=-1;i<=1;i++)
            {
                Box(0,1.55f,i*2,.22f,2.63f,.103f,anodized);
                Box(-.43f,2.79f,i*2,.97f,.068f,.117f,blue);
            }
            foreach(int s in new[]{-1,1})
            {
                float front=.105f*s;
                Box(front,1.27f,0,.009f,1.995f,3.84f,enamel);
                Box(.112f*s,2.12f,0,.01f,.303f,3.84f,blue);
                Box(.119f*s,2.10f,-1.58f*s,.005f,.112f,.52f,"#ffac44",true);
                Box(.115f*s,.415f,0,.005f,.055f,3.84f,blue);
                // A transit diagram, with transfer rings, the campus loop and an amber current-stop flag.
                for(int row=0;row<3;row++)
                {
                    string line=row==0?blue:row==1?"#12766b":"#a96036";
                    float y=1.697f-.45f*row;
                    Box(.119f*s,y,0,.006f,.021f,3.27f,line);
                    for(int j=0;j<8;j++)
                    {
                        float z=(-1.62f+j*.463f)*s;
                        var pin=Part(stop,new Vector3(.126f*s,y,z),new Vector3(.099f,.005f,.099f),line,false,PrimitiveType.Cylinder);
                        pin.transform.localRotation=Quaternion.Euler(0,0,90);
                        Box(.133f*s,y,z,.004f,.047f,.047f,enamel);
                        Box(.121f*s,y-.12f,z,.005f,.031f,.26f,line);
                        Box(.121f*s,y-.18f,z-.037f*s,.005f,.015f,.19f,anodized);
                    }
                }
                Box(.14f*s,1.466f,.695f*s,.013f,.51f,.022f,blue);
                Box(.146f*s,1.79f,-.232f*s,.008f,.16f,.107f,"#db6516");
                for(int i=0;i<5;i++)Box(.115f*s,2.12f,(.82f+.182f*i)*s,.012f,.087f,.119f,enamel);
            }
            // Tall reconnect cabinet to the north of the boarding opening.
            Box(-1.08f,1.19f,4.82f,2,2.38f,.46f,blue);
            Box(-1.08f,1.14f,4.82f,2.025f,2.12f,.475f,anodized);
            Box(-1.08f,2.40f,4.82f,2.07f,.061f,.55f,enamel);
            for(int i=-1;i<=1;i+=2)
            {
                float x=-1.08f+i*.489f;
                Box(x,1.18f,4.571f,.946f,1.967f,.026f,enamel);
                Box(x-i*.382f,1.20f,4.54f,.041f,.216f,.049f,frame);
                for(int v=0;v<9;v++)
                    Box(x,.344f+v*.036f,4.548f,.705f,.015f,.021f,frame);
                Box(x,1.84f,4.55f,.68f,.23f,.019f,blue);
                Box(x,1.84f,4.535f,.47f,.036f,.019f,"#b1d3d3");
                Box(x-i*.37f,1.41f,4.532f,.059f,.032f,.017f,Mint,true);
                Box(x,2.63f,4.82f,.082f,.484f,.163f,anodized);
            }
            Box(-1.06f,2.9f,1.40f,2.34f,.14f,7.12f,blue);
            Box(-1.06f,2.989f,1.40f,2.345f,.043f,7.11f,anodized);
            Box(-1.06f,2.817f,1.40f,2.25f,.03f,6.97f,enamel);
            for(int i=-1;i<=1;i+=2)
            {
                Box(-1.06f+i*1.16f,2.93f,1.40f,.05f,.028f,7.13f,enamel);
                Box(-1.06f+i*.768f,2.784f,1.40f,.044f,.031f,6.78f,"#ffe0ab",true);
            }
            // Painted boarding line, raised just above the pavers.
            for(int i=0;i<12;i++)Box(-2.086f,.012f,-1.93f+i*.56f,.074f,.012f,.35f,"#e8ac49");
        }
    }
}
