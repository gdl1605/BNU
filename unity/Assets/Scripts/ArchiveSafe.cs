using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        Transform archiveDoor,archiveHandle,archiveDial,archiveTray,archiveTreasure;
        readonly List<Transform> archiveBolts=new List<Transform>();
        readonly List<Renderer> archiveIndicators=new List<Renderer>();
        readonly MaterialPropertyBlock archiveSignal=new MaterialPropertyBlock();
        float archiveReleased,archiveVisual;
        const string SafeSteel="#34474a", SafeDark="#17292c", SafeEdge="#8b9989", SafeBrass="#bc9854", SafeGold="#d9b764";

        void SafeBar(Transform root,Vector3 a,Vector3 b,float width,string tint,bool lit=false)
        {
            var t=Part(root,(a+b)*.5f,new Vector3(width,width,(b-a).magnitude),tint,lit).transform;
            t.localRotation=Quaternion.LookRotation(b-a);
        }

        void SafeDisk(Transform root,Vector3 p,float diameter,float depth,string tint)
        {
            Part(root,p,new Vector3(diameter,depth*.5f,diameter),tint,false,PrimitiveType.Cylinder)
                .transform.localRotation=Quaternion.Euler(0,0,90);
        }

        void SafeFaceRing(Transform root,Vector3 center,float radius,int count,float width,string color,bool lit=false)
        {
            for(int i=0;i<count;i++)
            {
                float a=i*Mathf.PI*2/count,b=(i+1)*Mathf.PI*2/count;
                SafeBar(root,center+new Vector3(0,Mathf.Cos(a)*radius,Mathf.Sin(a)*radius),
                    center+new Vector3(0,Mathf.Cos(b)*radius,Mathf.Sin(b)*radius),width,color,lit);
            }
        }

        void ArchiveSafe(Transform root)
        {
            var shell=Group(root,"密匣固定机柜");
            // A raised damp-proof plinth and recessed floor separate the cabinet from the wet stone.
            Part(shell,new Vector3(0,.068f,0),new Vector3(1.36f,.136f,1.74f),SafeDark,false,PrimitiveType.Cube,4);
            Part(shell,new Vector3(0,.145f,0),new Vector3(1.32f,.040f,1.70f),SafeEdge,false,PrimitiveType.Cube,4);
            Part(shell,new Vector3(.04f,.215f,0),new Vector3(1.22f,.10f,1.53f),SafeSteel,false,PrimitiveType.Cube,4);
            Part(shell,new Vector3(.57f,.675f,0),new Vector3(.17f,1.00f,1.61f),SafeSteel,false,PrimitiveType.Cube,4);
            Part(shell,new Vector3(.015f,1.145f,0),new Vector3(1.30f,.13f,1.69f),SafeSteel,false,PrimitiveType.Cube,4);
            foreach(int s in new[]{-1,1})
            {
                // Deep side armour and a narrow gold reveal frame the dark velvet interior.
                Part(shell,new Vector3(.015f,.675f,s*.79f),new Vector3(1.30f,.94f,.13f),SafeSteel,false,PrimitiveType.Cube,4);
                Part(shell,new Vector3(-.65f,.672f,s*.785f),new Vector3(.073f,1.015f,.11f),SafeEdge,false,PrimitiveType.Cube,4);
                Part(shell,new Vector3(-.695f,.674f,s*.712f),new Vector3(.028f,.893f,.027f),SafeBrass);
                Part(shell,new Vector3(-.10f,.673f,s*.709f),new Vector3(1.09f,.82f,.012f),"#1e3435");
                Part(shell,new Vector3(.575f,.18f,s*.62f),new Vector3(.10f,.08f,.10f),SafeDark);
                // Side serial plaque, embossed rails and ventilation louvers.
                Part(shell,new Vector3(.12f,.802f,s*.862f),new Vector3(.45f,.18f,.020f),SafeDark);
                for(int j=0;j<5;j++)Part(shell,new Vector3(-.032f+j*.067f,.804f,s*.876f),new Vector3(.025f,.086f,.008f),SafeEdge);
                for(int j=0;j<5;j++)Part(shell,new Vector3(.40f,.365f+j*.045f,s*.865f),new Vector3(.16f,.012f,.018f),SafeDark);
                for(int j=0;j<2;j++)
                {
                    float y=.40f+j*.48f;
                    SafeDisk(shell,new Vector3(-.651f,y,s*.806f),.040f,.015f,SafeBrass);
                }
            }
            Part(shell,new Vector3(-.65f,1.132f,0),new Vector3(.08f,.11f,1.55f),SafeEdge);
            Part(shell,new Vector3(-.65f,.203f,0),new Vector3(.08f,.09f,1.55f),SafeEdge);
            Part(shell,new Vector3(-.703f,1.075f,0),new Vector3(.015f,.025f,1.34f),SafeBrass);
            Part(shell,new Vector3(.472f,.67f,0),new Vector3(.015f,.81f,1.42f),"#142a2c");
            // Interior horizontal mounting rail and upper document cradle remain after collection.
            Part(shell,new Vector3(.21f,.941f,0),new Vector3(.56f,.035f,1.29f),"#31484a");
            foreach(int s in new[]{-1,1})
            {
                Part(shell,new Vector3(-.06f,.295f,s*.60f),new Vector3(1.02f,.05f,.041f),SafeBrass);
                Part(shell,new Vector3(-.09f,.300f,s*.60f),new Vector3(.64f,.011f,.016f),SafeEdge);
            }
            Bake(shell);
            // The hinge lies on the west-facing cabinet's north edge. +Y rotation opens into the western aisle.
            archiveDoor=Group(root,"密匣铰接重门");archiveDoor.localPosition=new Vector3(-.725f,.665f,.785f);
            var door=Group(archiveDoor,"层压门扇");
            Part(door,new Vector3(0,0,-.785f),new Vector3(.155f,.895f,1.50f),SafeSteel,false,PrimitiveType.Cube,4);
            Part(door,new Vector3(-.086f,0,-.785f),new Vector3(.036f,.81f,1.414f),"#243c3e",false,PrimitiveType.Cube,4);
            Part(door,new Vector3(.086f,0,-.785f),new Vector3(.025f,.77f,1.36f),"#354847",false,PrimitiveType.Cube,4);
            foreach(int s in new[]{-1,1})
            {
                Part(door,new Vector3(-.112f,s*.361f,-.785f),new Vector3(.014f,.018f,1.32f),SafeBrass);
                Part(door,new Vector3(-.112f,0,-.785f+s*.657f),new Vector3(.014f,.73f,.018f),SafeBrass);
                Part(door,new Vector3(-.119f,s*.305f,-.194f),new Vector3(.024f,.091f,.094f),SafeEdge);
                Part(door,new Vector3(-.134f,s*.305f,-.194f),new Vector3(.007f,.031f,.032f),SafeDark);
            }
            for(int i=0;i<3;i++)
            {
                float yy=-.28f+i*.28f;
                Part(door,new Vector3(.012f,yy,-.013f),new Vector3(.22f,.10f,.17f),SafeEdge);
                Part(door,new Vector3(-.018f,yy,.035f),new Vector3(.12f,.13f,.12f),SafeDark,false,PrimitiveType.Cylinder);
            }
            Part(door,new Vector3(-.118f,.23f,-.785f),new Vector3(.012f,.117f,.54f),SafeDark);
            // A raised geometric archival seal catches the work light above the dial.
            SafeFaceRing(door,new Vector3(-.131f,.23f,-.785f),.079f,12,.011f,SafeBrass);
            SafeBar(door,new Vector3(-.144f,.275f,-.785f),new Vector3(-.144f,.185f,-.785f),.014f,SafeGold);
            SafeBar(door,new Vector3(-.144f,.23f,-.830f),new Vector3(-.144f,.23f,-.740f),.014f,SafeGold);
            Part(door,new Vector3(-.116f,-.295f,-1.115f),new Vector3(.025f,.045f,.31f),SafeDark);
            for(int i=0;i<8;i++)Part(door,new Vector3(-.132f,-.295f,-1.245f+i*.037f),new Vector3(.008f,.029f,i%3==0?.022f:.011f),SafeEdge);
            Bake(door);
            // Isolated moving dial, spokes and internal bolts retain their exact pivots after static batching.
            archiveDial=Group(archiveDoor,"密码拨盘");archiveDial.localPosition=new Vector3(-.145f,.032f,-1.045f);
            var dial=Group(archiveDial,"刻度盘");
            SafeDisk(dial,Vector3.zero,.228f,.042f,SafeEdge);
            SafeDisk(dial,Vector3.left*.027f,.196f,.021f,SafeDark);
            SafeDisk(dial,Vector3.left*.043f,.151f,.032f,SafeBrass);
            for(int i=0;i<20;i++)
            {
                float a=i*Mathf.PI*.1f;
                Part(dial,new Vector3(-.043f,Mathf.Cos(a)*.098f,Mathf.Sin(a)*.098f),new Vector3(.006f,i%5==0?.024f:.014f,.006f),SafeGold)
                    .transform.localRotation=Quaternion.Euler(a*Mathf.Rad2Deg,0,0);
            }
            Part(dial,new Vector3(-.066f,.052f,0),new Vector3(.008f,.025f,.014f),SafeDark);Bake(dial);
            archiveHandle=Group(archiveDoor,"解锁三辐把手");archiveHandle.localPosition=new Vector3(-.160f,-.058f,-.615f);
            var handle=Group(archiveHandle,"旋柄");
            SafeDisk(handle,Vector3.zero,.139f,.073f,SafeDark);
            SafeDisk(handle,Vector3.left*.045f,.105f,.033f,SafeBrass);
            for(int j=0;j<3;j++)
            {
                float a=j*Mathf.PI*2/3;
                var p=new Vector3(-.055f,Mathf.Cos(a)*.157f,Mathf.Sin(a)*.157f);
                SafeBar(handle,new Vector3(-.055f,0,0),p,.034f,SafeEdge);
                SafeBar(handle,p,p+Vector3.left*.038f,.039f,SafeDark);
            }
            Bake(handle);
            for(int s=-1;s<=1;s+=2)
                for(int j=0;j<2;j++)
                {
                    var bolt=Group(archiveDoor,"伸缩锁闩");bolt.localPosition=new Vector3(.075f,-.185f+j*.37f,-.785f+s*.733f);
                    Part(bolt,Vector3.zero,new Vector3(.082f,.075f,.22f),SafeEdge);archiveBolts.Add(bolt);
                }
            for(int i=0;i<5;i++)
            {
                var bar=Part(archiveDoor,new Vector3(-.126f,-.202f,-.915f+i*.095f),new Vector3(.012f,.021f,.065f),"#f5bd55",true);
                archiveIndicators.Add(bar.GetComponent<Renderer>());
            }
            // The removable tray moves towards the player. Its empty velvet bed is permanent.
            archiveTray=Group(root,"典藏滑动托盘");archiveTray.localPosition=new Vector3(-.05f,.346f,0);
            var tray=Group(archiveTray,"衬垫与导轨");
            Part(tray,Vector3.zero,new Vector3(.99f,.053f,1.32f),SafeBrass);
            Part(tray,Vector3.up*.034f,new Vector3(.94f,.018f,1.26f),"#29413d");
            foreach(int s in new[]{-1,1})Part(tray,new Vector3(0,.052f,s*.65f),new Vector3(.99f,.10f,.032f),SafeEdge);
            Part(tray,new Vector3(-.51f,.052f,0),new Vector3(.044f,.105f,1.31f),SafeBrass);
            Part(tray,new Vector3(-.542f,.052f,0),new Vector3(.015f,.032f,.29f),SafeGold);Bake(tray);
            archiveTreasure=Group(archiveTray,"金质典藏");
            var treasure=Group(archiveTreasure,"卷轴奖章与藏盒");
            // A rolled ivory scroll held by gilded ferrules, with a subtle red binding ribbon.
            Part(treasure,new Vector3(.08f,.166f,-.165f),new Vector3(.177f,.46f,.177f),"#c9ba8b",false,PrimitiveType.Cylinder)
                .transform.localRotation=Quaternion.Euler(90,0,0);
            foreach(int s in new[]{-1,1})
            {
                Part(treasure,new Vector3(.08f,.166f,-.165f+s*.445f),new Vector3(.203f,.030f,.203f),SafeGold,false,PrimitiveType.Cylinder)
                    .transform.localRotation=Quaternion.Euler(90,0,0);
                Part(treasure,new Vector3(.08f,.166f,-.165f+s*.482f),new Vector3(.105f,.027f,.105f),SafeBrass,false,PrimitiveType.Cylinder)
                    .transform.localRotation=Quaternion.Euler(90,0,0);
            }
            Part(treasure,new Vector3(.08f,.166f,-.165f),new Vector3(.182f,.037f,.182f),"#945d43",false,PrimitiveType.Cylinder)
                .transform.localRotation=Quaternion.Euler(90,0,0);
            // Small metallic preservation casket with separate raised lid and a patterned seal.
            Part(treasure,new Vector3(-.26f,.13f,.355f),new Vector3(.30f,.174f,.40f),SafeBrass,false,PrimitiveType.Cube,4);
            Part(treasure,new Vector3(-.26f,.226f,.355f),new Vector3(.325f,.038f,.425f),SafeGold);
            Part(treasure,new Vector3(-.26f,.251f,.355f),new Vector3(.224f,.014f,.31f),"#a27b3d");
            Part(treasure,new Vector3(-.26f,.260f,.355f),new Vector3(.043f,.010f,.22f),SafeGold);
            Part(treasure,new Vector3(-.26f,.261f,.355f),new Vector3(.15f,.010f,.043f),SafeGold);
            Part(treasure,new Vector3(-.422f,.153f,.355f),new Vector3(.021f,.053f,.082f),SafeDark);
            // An upright commemorative medal faces west on its own velvet display wedge.
            Part(treasure,new Vector3(-.287f,.135f,-.432f),new Vector3(.25f,.15f,.28f),"#29413d");
            SafeDisk(treasure,new Vector3(-.344f,.267f,-.432f),.235f,.034f,SafeGold);
            SafeDisk(treasure,new Vector3(-.365f,.267f,-.432f),.188f,.009f,SafeBrass);
            SafeFaceRing(treasure,new Vector3(-.373f,.267f,-.432f),.075f,16,.008f,SafeGold);
            SafeBar(treasure,new Vector3(-.38f,.312f,-.432f),new Vector3(-.38f,.221f,-.432f),.018f,SafeGold);
            SafeBar(treasure,new Vector3(-.38f,.267f,-.475f),new Vector3(-.38f,.267f,-.389f),.018f,SafeGold);
            Bake(treasure);
            ArchiveSafeFrame(0,false,0);
        }

        void ArchiveSafeFrame(float opening,bool empty,float time)
        {
            if(!archiveDoor)return;
            archiveReleased=Mathf.Max(archiveReleased,empty?1:Mathf.Clamp01(opening));
            archiveVisual=Mathf.MoveTowards(archiveVisual,archiveReleased,Mathf.Max(.001f,Time.deltaTime)*1.12f);
            float t=archiveVisual;
            float unlock=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.02f,.28f,t));
            float door=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.25f,.84f,t));
            archiveDial.localRotation=Quaternion.Euler(425*unlock+38*Mathf.Sin(unlock*13)*(1-unlock),0,0);
            archiveHandle.localRotation=Quaternion.Euler(-74*Mathf.SmoothStep(0,1,Mathf.InverseLerp(.16f,.34f,t)),0,0);
            archiveDoor.localRotation=Quaternion.Euler(0,102*door,0);
            for(int i=0;i<archiveBolts.Count;i++)
            {
                int side=i<2?-1:1;
                archiveBolts[i].localPosition=new Vector3(.075f,-.185f+(i%2)*.37f,-.785f+side*(.733f-.15f*unlock));
            }
            float slide=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.51f,.97f,t));
            archiveTray.localPosition=new Vector3(-.05f-.255f*slide,.346f,0);
            archiveTreasure.gameObject.SetActive(!empty);
            for(int i=0;i<archiveIndicators.Count;i++)
            {
                float pulse=.76f+.17f*Mathf.Sin(time*3.4f+i*.47f);
                bool decoded=t>(i+1)*.16f;
                var tint=decoded?new Color(.48f,.91f,.70f):new Color(1f,.68f,.24f);
                archiveSignal.SetColor("_Color",tint*pulse);
                archiveIndicators[i].SetPropertyBlock(archiveSignal);
            }
        }
    }
}
