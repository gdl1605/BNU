using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // Coordinates follow the raid's metre scale. South is -Z, east is +X.
        void CityEdge(Transform ground)
        {
            // This existing south block originally exposed its undecorated rear to the plaza.
            // Reorient that single block so its windows, entrance and cornice face the player.
            for(int i=0;i<ground.childCount;i++)
            {
                var block=ground.GetChild(i);
                if(block.name=="校园楼体 · 窗框与石材" && Mathf.Abs(block.localPosition.x)<.01f &&
                    Mathf.Abs(block.localPosition.z+66)<.01f)
                    block.localRotation=Quaternion.Euler(0,180,0);
            }
            var edge=Group(ground,"广场外围 · 校道与远景");
            // Raised roads replace the unbroken stone plane beyond the movement boundary.
            Part(edge,new Vector3(0,.015f,-45.6f),new Vector3(116,.026f,12),"#303b40",false,PrimitiveType.Cube,4);
            foreach(int s in new[]{-1,1})
            {
                Part(edge,new Vector3(s*61.5f,.014f,24),new Vector3(11,.025f,139),"#303b40",false,PrimitiveType.Cube,4);
                Part(edge,new Vector3(s*54.9f,.10f,24),new Vector3(.29f,.2f,139),"#92948b");
                Part(edge,new Vector3(s*68.1f,.10f,24),new Vector3(.3f,.2f,139),"#92948b");
                Part(edge,new Vector3(s*61.5f,.033f,24),new Vector3(.075f,.009f,137),"#a8a494");
                for(int z=-37;z<=83;z+=9)
                    Part(edge,new Vector3(s*61.5f,.04f,z),new Vector3(.11f,.01f,3.1f),"#dbcb92");
                EdgeFence(edge,new Vector3(s*54.1f,0,24),Quaternion.Euler(0,90,0),125);
            }
            foreach(float z in new[]{-39.3f,-51.8f})
                Part(edge,new Vector3(0,.105f,z),new Vector3(115,.21f,.31f),"#95958a");
            for(int x=-50;x<=50;x+=8)
                Part(edge,new Vector3(x,.04f,-45.6f),new Vector3(2.9f,.01f,.12f),"#c7b780");
            EdgeFence(edge,new Vector3(0,0,-38.4f),Quaternion.identity,108);
            // Northern low boundary stays below the real main building's staircase and portico.
            foreach(int s in new[]{-1,1})
                EdgeFence(edge,new Vector3(s*45,0,88),Quaternion.identity,17);
            // A restrained academic building strip continues beyond both ends of the southern block.
            foreach(int s in new[]{-1,1})
            {
                EdgeBlock(edge,new Vector3(s*77,0,-71),180,36,17,18,"#827c6e");
                EdgeBlock(edge,new Vector3(s*111,0,-91),s>0?-130:130,27,19,23,"#7b8080");
                EdgeBlock(edge,new Vector3(s*139,0,-56),s>0?-90:90,25,22,30,"#6d7a80");
                // Distant staggered roofs and stair towers form separate layers against the sky.
                for(int i=0;i<4;i++)
                {
                    float x=s*(37+i*36),z=-112-(i%2)*17,h=19+(i*7+(s>0?5:0))%18;
                    SkylineBlock(edge,new Vector3(x,0,z),27+(i%2)*9,19,h,i+s*7);
                }
                SkylineBlock(edge,new Vector3(s*177,0,15),25,38,34,s*19);
                SkylineBlock(edge,new Vector3(s*137,0,123),29,26,24,s*13);
            }
            // Tree pits sit on the broad outer sidewalk, with genuine branched foliage.
            for(int i=-5;i<=5;i++)
            {
                float x=i*9.45f;
                EdgeTree(edge,new Vector3(x,0,-53.7f),70+i);
                if(i%2==0) CampusLamp(edge,new Vector3(x+3.3f,0,-53.15f),170+i);
            }
            foreach(int s in new[]{-1,1})
            {
                for(int j=0;j<4;j++)
                    EdgeTree(edge,new Vector3(s*(57.7f+j*6.4f),0,-43.3f-j*7.1f),110+j+s*7);
                for(int j=0;j<3;j++)
                {
                    EdgeTree(edge,new Vector3(s*(69+j*4.5f),0,92+j*9),140+j+s*5);
                    CampusLamp(edge,new Vector3(s*57.2f,0,-25+j*46),220+j+s*5);
                }
            }
        }
        void EdgeTree(Transform root,Vector3 p,int seed)
        {
            var t=Group(root,"外围梧桐");t.localPosition=p+Vector3.up*4;
            Grove(t,new Solid{h=8,w=.43f,d=.43f},seed);
            // Tree grates use a low dark surround, leaving the planted center open.
            foreach(int side in new[]{-1,1})
            {
                Part(root,p+new Vector3(side*.79f,.073f,0),new Vector3(.16f,.146f,1.74f),"#777b70");
                Part(root,p+new Vector3(0,.073f,side*.79f),new Vector3(1.44f,.146f,.16f),"#777b70");
            }
        }
        void EdgeFence(Transform parent,Vector3 position,Quaternion rotation,float length)
        {
            var t=Group(parent,"石基铁艺栏杆");t.localPosition=position;t.localRotation=rotation;
            Part(t,Vector3.up*.37f,new Vector3(length,.74f,.35f),"#686f68",false,PrimitiveType.Cube,4);
            Part(t,Vector3.up*.78f,new Vector3(length,.10f,.45f),"#a7a596");
            Part(t,Vector3.up*1.12f,new Vector3(length,.06f,.055f),"#303e3d");
            Part(t,Vector3.up*1.8f,new Vector3(length,.065f,.065f),"#303e3d");
            int count=Mathf.RoundToInt(length/3.4f);
            for(int j=0;j<=count;j++)
            {
                float x=-length*.5f+j*length/count;
                Part(t,new Vector3(x,1.02f,0),new Vector3(.32f,2.04f,.48f),"#777e74");
                Part(t,new Vector3(x,2.075f,0),new Vector3(.43f,.11f,.59f),"#b4b1a1");
                if(j==count)continue;
                for(int bar=1;bar<5;bar++)
                {
                    float bx=x+bar*length/count/5;
                    Part(t,new Vector3(bx,1.34f,0),new Vector3(.037f,.91f,.037f),"#33433f");
                }
            }
        }
        void EdgeBlock(Transform root,Vector3 p,float yaw,float width,float depth,float height,string tint)
        {
            var t=Group(root,"校道教学楼");t.localPosition=p;t.localRotation=Quaternion.Euler(0,yaw,0);
            // Window bays are shaded on the distant envelope; only structural courses need geometry.
            Part(t,Vector3.up*(height*.5f),new Vector3(width,height,depth),tint,false,PrimitiveType.Cube,2);
            Part(t,Vector3.up*.36f,new Vector3(width+.25f,.72f,depth+.25f),"#59666a");
            Part(t,Vector3.up*(height+.16f),new Vector3(width+.85f,.32f,depth+.85f),"#a5a59a");
            for(int floor=1;floor<Mathf.RoundToInt(height/3.6f);floor++)
                Part(t,Vector3.up*(floor*3.5f),new Vector3(width+.16f,.13f,depth+.16f),"#8d9590");
            for(int pier=-2;pier<=2;pier++)
                Part(t,new Vector3(pier*width*.19f,height*.5f,-depth*.5f-.06f),new Vector3(.27f,height,.17f),"#a2a297");
            Part(t,new Vector3(0,1.52f,-depth*.5f-.08f),new Vector3(3.2f,3.04f,.19f),"#29404b");
            Part(t,new Vector3(0,3.3f,-depth*.5f-.73f),new Vector3(4.6f,.23f,1.9f),"#8a9596");
            Part(t,new Vector3(0,1.5f,-depth*.5f-.2f),new Vector3(.08f,2.9f,.06f),"#b5b9ab");
            Part(t,new Vector3(0,height+.76f,0),new Vector3(width*.71f,1.02f,depth*.65f),tint);
            Part(t,new Vector3(width*.33f,height+1.30f,0),new Vector3(2.8f,1.7f,4.1f),"#697575");
        }
        void SkylineBlock(Transform parent,Vector3 p,float width,float depth,float height,int seed)
        {
            var t=Group(parent,"远处校园楼群");t.localPosition=p;
            Part(t,Vector3.up*(height*.5f),new Vector3(width,height,depth),"#6b777d",false,PrimitiveType.Cube,2);
            Part(t,Vector3.up*(height+.14f),new Vector3(width+.7f,.28f,depth+.6f),"#8b9290");
            Part(t,new Vector3(width*.26f,height+.8f,depth*.11f),new Vector3(width*.20f,1.35f,depth*.38f),"#5c686e");
            for(int j=1;j<Mathf.RoundToInt(height/4);j++)
            {
                float y=j*3.65f;
                Part(t,new Vector3(0,y,depth*.5f+.018f),new Vector3(width-.2f,.15f,.12f),"#83908f");
                if(j%2==0)
                    Part(t,new Vector3(width*.5f+.025f,y,0),new Vector3(.12f,.14f,depth-.3f),"#83908f");
            }
        }
    }
}
