using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        static Mesh shuttleSeatPan,shuttleSeatBack;
        // Bounded shared cushion geometry avoids generating separate rounded meshes for every seat.
        static Mesh ShuttlePadding(bool back)
        {
            if(back && shuttleSeatBack)return shuttleSeatBack;
            if(!back && shuttleSeatPan)return shuttleSeatPan;
            var vertices=new List<Vector3>();var triangles=new List<int>();
            var centers=back?new[]{new Vector3(0,0,-.19f),new Vector3(0,.09f,-.204f),new Vector3(0,.43f,-.255f),new Vector3(0,.64f,-.28f),new Vector3(0,.69f,-.28f)}:
                new[]{new Vector3(0,0,0),new Vector3(0,.032f,.003f),new Vector3(0,.078f,.003f),new Vector3(0,.086f,.003f)};
            var sizes=back?new[]{new Vector2(.46f,.085f),new Vector2(.55f,.108f),new Vector2(.515f,.10f),new Vector2(.456f,.088f),new Vector2(.30f,.041f)}:
                new[]{new Vector2(.46f,.405f),new Vector2(.553f,.478f),new Vector2(.533f,.445f),new Vector2(.445f,.365f)};
            const int sides=28;
            for(int ring=0;ring<centers.Length;ring++)for(int j=0;j<sides;j++)
            {
                float a=j*Mathf.PI*2/sides;
                // A rounded rectangular superellipse retains a shaped seat instead of a spherical pad.
                float x=Mathf.Sign(Mathf.Cos(a))*Mathf.Pow(Mathf.Abs(Mathf.Cos(a)),.57f);
                float z=Mathf.Sign(Mathf.Sin(a))*Mathf.Pow(Mathf.Abs(Mathf.Sin(a)),.57f);
                vertices.Add(centers[ring]+new Vector3(x*sizes[ring].x*.5f,0,z*sizes[ring].y*.5f));
                if(ring==0)continue;
                int p=ring*sides+j,q=ring*sides+(j+1)%sides;
                triangles.Add(p-sides);triangles.Add(q);triangles.Add(q-sides);
                triangles.Add(p-sides);triangles.Add(p);triangles.Add(q);
            }
            int lower=vertices.Count;vertices.Add(centers[0]);int upper=vertices.Count;vertices.Add(centers[centers.Length-1]);
            for(int j=0;j<sides;j++)
            {
                triangles.Add(lower);triangles.Add(j);triangles.Add((j+1)%sides);
                triangles.Add(upper);triangles.Add((centers.Length-1)*sides+(j+1)%sides);triangles.Add((centers.Length-1)*sides+j);
            }
            var mesh=new Mesh{name=back?"Shuttle curved backrest":"Shuttle molded cushion"};
            mesh.SetVertices(vertices);mesh.SetTriangles(triangles,0);mesh.RecalculateNormals();mesh.RecalculateBounds();
            if(back)shuttleSeatBack=mesh;else shuttleSeatPan=mesh;return mesh;
        }
        void ShuttlePad(Transform root,Vector3 p,bool back,string tint)
        {
            var obj=new GameObject(back?"曲面蓝色靠背":"软垫座面");obj.transform.SetParent(root,false);obj.transform.localPosition=p;
            obj.AddComponent<MeshFilter>().sharedMesh=ShuttlePadding(back);
            obj.AddComponent<MeshRenderer>().sharedMaterial=Surface(tint,true);
        }
        void ShuttleSeat(Transform root,float x,float z,bool rear=false)
        {
            const string frame="#809391",blue="#285878",light="#638b9f";
            var seat=Group(root,"校园巴士座椅");seat.localPosition=new Vector3(x,0,z);
            ShuttlePad(seat,new Vector3(0,.941f,0),false,blue);
            ShuttlePad(seat,new Vector3(0,.979f,0),true,blue);
            // Pale side shells, narrow piping and lower steel supports remain visible through the doorway.
            foreach(int s in new[]{-1,1})
            {
                StreetRod(seat,new Vector3(s*.222f,.952f,-.17f),new Vector3(s*.202f,1.568f,-.267f),.023f,"#d6e0d7");
                StreetRod(seat,new Vector3(s*.215f,.954f,-.191f),new Vector3(s*.215f,.694f,-.117f),.027f,frame);
                StreetRod(seat,new Vector3(s*.215f,.694f,-.117f),new Vector3(s*.215f,.594f,.12f),.027f,frame);
                Part(seat,new Vector3(s*.215f,.578f,.1f),new Vector3(.105f,.031f,.16f),"#687c7e");
                StreetRod(seat,new Vector3(s*.266f,1.09f,-.148f),new Vector3(s*.266f,1.09f,.12f),.033f,"#b9c7bf");
                StreetRod(seat,new Vector3(s*.266f,.99f,-.148f),new Vector3(s*.266f,1.09f,-.148f),.025f,frame);
            }
            // An open grab handle follows the top of the curved backrest.
            StreetRod(seat,new Vector3(-.13f,1.585f,-.297f),new Vector3(-.13f,1.711f,-.303f),.021f,frame);
            StreetRod(seat,new Vector3(.13f,1.585f,-.297f),new Vector3(.13f,1.711f,-.303f),.021f,frame);
            StreetRod(seat,new Vector3(-.13f,1.711f,-.303f),new Vector3(.13f,1.711f,-.303f),.024f,"#c7d5cd");
            for(int seam=0;seam<2;seam++)
                StreetRod(seat,new Vector3(-.132f+seam*.264f,1.072f,-.144f),new Vector3(-.121f+seam*.242f,1.505f,-.219f),.006f,light);
            Part(seat,new Vector3(0,1.252f,-.315f),new Vector3(.265f,.139f,.014f),"#d3dbcc");
            Part(seat,new Vector3(0,1.286f,-.326f),new Vector3(.161f,.012f,.004f),"#697f7d");
            Part(seat,new Vector3(0,1.245f,-.326f),new Vector3(.187f,.008f,.004f),"#9aab9d");
        }
        void ShuttleInterior(Transform root)
        {
            const string blue="#194d80",iron="#485e63",rail="#a9c1bc",yellow="#dbc577";
            // A narrow shuttle layout leaves a continuous aisle and the right-front boarding zone open.
            for(int row=0;row<6;row++)
            {
                float z=1.76f-row*.92f;
                ShuttleSeat(root,-.691f,z);ShuttleSeat(root,.691f,z);
            }
            foreach(float x in new[]{-.66f,0,.66f})ShuttleSeat(root,x,-3.54f,true);
            Part(root,new Vector3(0,.681f,-3.56f),new Vector3(2.02f,.24f,.68f),"#8e9e99");
            Part(root,new Vector3(0,.570f,-.71f),new Vector3(.51f,.013f,5.87f),"#3d5357");
            // Ceiling rails and hanging loops frame the aisle, suspended above head clearance.
            foreach(int s in new[]{-1,1})
            {
                StreetRod(root,new Vector3(s*.39f,2.48f,-3.33f),new Vector3(s*.39f,2.48f,2.13f),.031f,rail);
                for(int j=0;j<3;j++)StreetRod(root,new Vector3(s*.39f,2.48f,-2.8f+j*2.15f),new Vector3(s*.39f,2.865f,-2.8f+j*2.15f),.026f,iron);
                foreach(float z in new[]{-.0f,-1.71f,-2.7f})
                {
                    StreetRod(root,new Vector3(s*.39f,2.48f,z),new Vector3(s*.39f,2.272f,z),.013f,"#d3d5c0");
                    StreetRod(root,new Vector3(s*.39f,2.272f,z),new Vector3(s*.39f-.073f,2.14f,z),.018f,blue);
                    StreetRod(root,new Vector3(s*.39f,2.272f,z),new Vector3(s*.39f+.073f,2.14f,z),.018f,blue);
                    StreetRod(root,new Vector3(s*.39f-.073f,2.14f,z),new Vector3(s*.39f+.073f,2.14f,z),.021f,blue);
                }
                StreetRod(root,new Vector3(s*.39f,.59f,1.12f),new Vector3(s*.39f,2.48f,1.12f),.034f,rail);
                foreach(float y in new[]{.62f,2.45f})Part(root,new Vector3(s*.39f,y,1.12f),new Vector3(.058f,.044f,.058f),iron);
            }
            // Three recessed boarding treads climb across the right-front footwell to the main floor.
            float[] heights={.20f,.37f,.56f};
            for(int j=0;j<3;j++)
            {
                float x=1.095f-j*.19f;
                Part(root,new Vector3(x,heights[j]*.5f,3.073f),new Vector3(.19f,heights[j],1.10f),"#53646a");
                Part(root,new Vector3(x+.074f,heights[j]+.005f,3.073f),new Vector3(.022f,.01f,1.075f),yellow);
                for(int groove=0;groove<3;groove++)Part(root,new Vector3(x-.048f+groove*.039f,heights[j]+.009f,3.073f),new Vector3(.009f,.004f,1.02f),"#87938d");
            }
            foreach(float z in new[]{2.46f,3.68f})
            {
                StreetRod(root,new Vector3(.93f,.49f,z),new Vector3(.93f,2.61f,z),.034f,rail);
                StreetRod(root,new Vector3(.93f,2.61f,z),new Vector3(.18f,2.61f,z),.034f,rail);
                StreetRod(root,new Vector3(.94f,.87f,z),new Vector3(.56f,1.23f,z),.029f,rail);
            }
            // Driver's raised seat and dashboard stay within the left-front compartment.
            ShuttleSeat(root,-.651f,2.76f);
            Part(root,new Vector3(-.65f,.651f,2.75f),new Vector3(.59f,.18f,.66f),iron);
            Part(root,new Vector3(-.545f,1.095f,3.43f),new Vector3(.975f,.39f,.68f),"#455b61");
            Part(root,new Vector3(-.545f,1.307f,3.45f),new Vector3(1.0f,.07f,.71f),"#6d8382");
            var panel=Group(root,"驾驶仪表");panel.localPosition=new Vector3(-.63f,1.35f,3.206f);panel.localRotation=Quaternion.Euler(24,0,0);
            Part(panel,Vector3.zero,new Vector3(.42f,.18f,.033f),"#263c43");
            foreach(float x in new[]{-.104f,.104f})
            {
                var dial=Part(panel,new Vector3(x,0,-.02f),new Vector3(.138f,.009f,.138f),"#151f26",false,PrimitiveType.Cylinder).transform;
                dial.localRotation=Quaternion.Euler(90,0,0);
                StreetRod(panel,new Vector3(x,0,-.032f),new Vector3(x+.026f,.043f,-.032f),.005f,"#c3cdbb");
                for(int j=0;j<5;j++)Part(panel,new Vector3(x-.049f+j*.0245f,.059f,-.031f),new Vector3(.008f,.009f,.004f),yellow);
            }
            Part(panel,new Vector3(0,-.065f,-.023f),new Vector3(.077f,.024f,.005f),"#80b7ac",true);
            var wheel=Group(root,"方向盘");wheel.localPosition=new Vector3(-.63f,1.315f,2.985f);wheel.localRotation=Quaternion.Euler(57,0,0);
            for(int j=0;j<24;j++)
            {
                float a=j*Mathf.PI/12,b=(j+1)*Mathf.PI/12;
                StreetRod(wheel,new Vector3(Mathf.Cos(a)*.195f,0,Mathf.Sin(a)*.195f),new Vector3(Mathf.Cos(b)*.195f,0,Mathf.Sin(b)*.195f),.025f,"#243940");
            }
            foreach(float a in new[]{0f,2.0944f,4.1888f})
                StreetRod(wheel,Vector3.zero,new Vector3(Mathf.Cos(a)*.179f,0,Mathf.Sin(a)*.179f),.019f,"#78918f");
            Part(wheel,Vector3.zero,new Vector3(.105f,.034f,.105f),blue,false,PrimitiveType.Cylinder);
            StreetRod(root,new Vector3(-.63f,.85f,3.24f),new Vector3(-.63f,1.315f,2.985f),.058f,iron);
            // Small controls, demister slots, pedals and a map clipboard reward a close look through the entrance.
            for(int j=0;j<5;j++)Part(root,new Vector3(-.91f+j*.041f,1.353f,3.31f),new Vector3(.022f,.012f,.037f),j==4?yellow:"#263c43");
            for(int j=0;j<7;j++)Part(root,new Vector3(-.91f+j*.119f,1.349f,3.66f),new Vector3(.073f,.007f,.021f),"#324a53");
            foreach(float x in new[]{-.76f,-.57f})Part(root,new Vector3(x,.68f,3.12f),new Vector3(.101f,.031f,.169f),"#263b40");
            var map=Group(root,"值班路线夹");map.localPosition=new Vector3(-.238f,1.351f,3.42f);map.localRotation=Quaternion.Euler(0,-13,0);
            Part(map,Vector3.zero,new Vector3(.205f,.009f,.278f),"#d7d4b5");
            Part(map,new Vector3(0,.008f,.126f),new Vector3(.094f,.009f,.018f),"#7b9390");
            for(int j=0;j<4;j++)Part(map,new Vector3(0,.007f,-.076f+j*.05f),new Vector3(.129f,.003f,.006f),"#99a391");
            StreetRod(root,new Vector3(.078f,.63f,2.27f),new Vector3(.078f,1.43f,2.27f),.03f,rail);
            StreetRod(root,new Vector3(-1.02f,1.43f,2.27f),new Vector3(.078f,1.43f,2.27f),.03f,rail);
            Part(root,new Vector3(-.46f,1.01f,2.27f),new Vector3(.97f,.73f,.034f),"#e6eee9");
            Part(root,new Vector3(-.46f,1.37f,2.247f),new Vector3(.96f,.041f,.014f),blue);
        }
    }
}
