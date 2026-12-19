using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        void DeskRod(Transform root,Vector3 a,Vector3 b,float radius,string tint)
        {
            var t=Part(root,(a+b)*.5f,new Vector3(radius*2,Vector3.Distance(a,b)*.5f,radius*2),tint,false,PrimitiveType.Cylinder,4).transform;
            t.localRotation=Quaternion.FromToRotation(Vector3.up,(b-a).normalized);
        }
        void ArchiveDesk(Transform root)
        {
            const string frame="#404b4c",wood="#786344",paper="#c5bc98",cream="#bab8a4",dark="#253336";
            var desk=Group(root,"现场档案修复工作台");desk.localPosition=new Vector3(-3.4f,0,3.4f);
            // A standing-height workbench with a worn hardwood top, steel apron and adjustable feet.
            Part(desk,new Vector3(0,1.107f,0),new Vector3(2.25f,.106f,1),wood,false,PrimitiveType.Cube,4);
            Part(desk,new Vector3(0,1.048f,0),new Vector3(2.24f,.029f,.99f),frame);
            Part(desk,new Vector3(0,1.09f,-.506f),new Vector3(2.25f,.039f,.017f),"#b8ac8d");
            foreach(int side in new[]{-1,1})foreach(int front in new[]{-1,1})
            {
                var p=new Vector3(side*1.025f,0,front*.392f);
                Part(desk,p+Vector3.up*.555f,new Vector3(.054f,1.02f,.054f),frame);
                Part(desk,p+Vector3.up*.039f,new Vector3(.082f,.078f,.082f),dark);
                Part(desk,p+Vector3.up*.091f,new Vector3(.062f,.028f,.062f),"#9b9e8d");
                Part(desk,new Vector3(side*1.032f,1.025f,front*.387f),new Vector3(.12f,.079f,.12f),frame);
                Part(desk,new Vector3(side*1.045f,1.165f,front*.404f),new Vector3(.017f,.005f,.017f),"#9b9e8d");
            }
            Part(desk,new Vector3(0,.187f,.365f),new Vector3(2.1f,.039f,.041f),frame);
            DeskRod(desk,new Vector3(-1,.23f,.367f),new Vector3(.97f,.77f,.367f),.013f,frame);
            // Lockable metal drawers beneath the left edge, with inset pulls and paper index strips.
            Part(desk,new Vector3(-.764f,.72f,.065f),new Vector3(.48f,.64f,.70f),"#68706a",false,PrimitiveType.Cube,4);
            for(int j=0;j<3;j++)
            {
                float y=.505f+j*.208f;
                Part(desk,new Vector3(-.764f,y,-.293f),new Vector3(.447f,.186f,.026f),"#858b7b");
                Part(desk,new Vector3(-.82f,y+.024f,-.312f),new Vector3(.178f,.043f,.014f),frame);
                Part(desk,new Vector3(-.82f,y+.025f,-.322f),new Vector3(.142f,.021f,.007f),"#b8baa4");
                Part(desk,new Vector3(-.624f,y+.032f,-.314f),new Vector3(.082f,.042f,.009f),paper);
                Part(desk,new Vector3(-.83f,y-.054f,-.316f),new Vector3(.076f,.012f,.011f),dark);
            }
            Part(desk,new Vector3(0,.945f,-.52f),new Vector3(.73f,.17f,.012f),dark);
            Part(desk,new Vector3(0,.856f,-.519f),new Vector3(.76f,.012f,.014f),"#aa9162");
            // Early LCD terminal: deep casing, screen recess, vents, metal stand and a small recovery status display.
            var monitor=Group(desk,"旧式资料终端");monitor.localPosition=new Vector3(-.24f,1.50f,.20f);
            monitor.localRotation=Quaternion.Euler(-7,0,0);
            Part(monitor,Vector3.zero,new Vector3(.554f,.431f,.101f),cream,false,PrimitiveType.Cube,4);
            Part(monitor,new Vector3(0,.008f,-.055f),new Vector3(.495f,.358f,.018f),dark);
            Part(monitor,new Vector3(0,.013f,-.067f),new Vector3(.456f,.309f,.005f),"#16383d",true);
            Part(monitor,new Vector3(-.181f,.124f,-.071f),new Vector3(.062f,.013f,.004f),"#b9c7ab",true);
            for(int row=0;row<6;row++)
            {
                float y=.088f-row*.036f;
                Part(monitor,new Vector3(-.154f,y,-.071f),new Vector3(.041f,.01f,.004f),"#8aa698",true);
                Part(monitor,new Vector3(-.025f,y,-.071f),new Vector3(.112f+(row%3)*.025f,.009f,.004f),"#698e83",true);
                Part(monitor,new Vector3(.162f,y,-.071f),new Vector3(.051f,.007f,.004f),row==4?"#c2a36c":"#547e74",true);
            }
            for(int j=0;j<8;j++)
                Part(monitor,new Vector3(-.19f+j*.052f,.154f,.054f),new Vector3(.028f,.005f,.008f),frame);
            Part(monitor,new Vector3(.205f,-.187f,-.056f),new Vector3(.009f,.006f,.004f),"#a9c69e",true);
            Part(desk,new Vector3(-.24f,1.245f,.21f),new Vector3(.057f,.169f,.056f),frame);
            Part(desk,new Vector3(-.24f,1.17f,.197f),new Vector3(.257f,.021f,.158f),frame);
            Part(desk,new Vector3(-.225f,1.181f,-.249f),new Vector3(.481f,.039f,.157f),cream);
            for(int row=0;row<4;row++)
                for(int col=0;col<10;col++)
                {
                    if(row==3 && (col==5 || col==6))continue;
                    Part(desk,new Vector3(-.429f+col*.044f,1.205f,-.304f+row*.033f),new Vector3(col==4&&row==3?.118f:.032f,.007f,.022f),"#676f64");
                }
            Part(desk,new Vector3(.122f,1.18f,-.234f),new Vector3(.074f,.035f,.108f),cream,false,PrimitiveType.Sphere);
            Part(desk,new Vector3(.121f,1.196f,-.247f),new Vector3(.004f,.006f,.029f),frame);
            // Compact archive PC hangs at the back edge, with connectors and a louvered ventilation panel.
            Part(desk,new Vector3(.833f,.755f,.192f),new Vector3(.243f,.52f,.387f),"#747b71",false,PrimitiveType.Cube,4);
            Part(desk,new Vector3(.833f,.755f,-.009f),new Vector3(.209f,.477f,.014f),cream);
            Part(desk,new Vector3(.833f,.909f,-.019f),new Vector3(.159f,.023f,.009f),dark);
            for(int j=0;j<7;j++)Part(desk,new Vector3(.833f,.584f+j*.027f,-.019f),new Vector3(.131f,.009f,.008f),frame);
            Part(desk,new Vector3(.889f,.83f,-.022f),new Vector3(.024f,.024f,.008f),dark);
            Part(desk,new Vector3(.873f,.795f,-.025f),new Vector3(.007f,.007f,.003f),"#96b59b",true);
            // Acid-free conservation folder opens around a raised spine, with hand-marked pages and a photo sleeve.
            var folder=Group(desk,"展开的校史卷宗");folder.localPosition=new Vector3(.572f,1.169f,-.11f);
            folder.localRotation=Quaternion.Euler(0,-9,0);
            foreach(int side in new[]{-1,1})
            {
                var leaf=Group(folder,"卷宗页");leaf.localRotation=Quaternion.Euler(0,0,-side*3.2f);
                Part(leaf,new Vector3(side*.148f,.006f,0),new Vector3(.29f,.009f,.342f),"#a08d61");
                Part(leaf,new Vector3(side*.147f,.014f,0),new Vector3(.277f,.005f,.326f),paper);
                Part(leaf,new Vector3(side*.147f,.018f,.11f),new Vector3(.181f,.002f,.014f),"#767964");
                for(int line=0;line<6;line++)
                    Part(leaf,new Vector3(side*.146f,.0185f,.064f-line*.031f),new Vector3(line==5?.107f:.197f,.0015f,.004f),"#92917a");
                Part(leaf,new Vector3(side*.225f,.02f,-.12f),new Vector3(.029f,.002f,.019f),"#a15336");
            }
            Part(folder,new Vector3(0,.021f,0),new Vector3(.012f,.02f,.339f),"#8b7a52");
            Part(folder,new Vector3(-.146f,.033f,-.054f),new Vector3(.108f,.002f,.127f),"#6f7770");
            Part(folder,new Vector3(-.146f,.035f,-.044f),new Vector3(.088f,.001f,.079f),"#a7aa95");
            Part(folder,new Vector3(-.16f,.037f,-.048f),new Vector3(.033f,.001f,.042f),"#777f76");
            // Jointed task lamp. Emissive diffuser is shaded geometry; scene light is supplied by the lighting group.
            var lamp=new Vector3(-.72f,1.18f,.24f);
            Part(desk,lamp,new Vector3(.165f,.025f,.165f),frame,false,PrimitiveType.Cylinder);
            DeskRod(desk,lamp+Vector3.up*.023f,lamp+new Vector3(-.11f,.29f,.033f),.013f,frame);
            DeskRod(desk,lamp+new Vector3(-.11f,.29f,.033f),lamp+new Vector3(.01f,.56f,0),.013f,frame);
            foreach(var joint in new[]{lamp+Vector3.up*.036f,lamp+new Vector3(-.11f,.29f,.033f),lamp+new Vector3(.01f,.56f,0)})
                Part(desk,joint,new Vector3(.057f,.039f,.057f),"#999b8b",false,PrimitiveType.Sphere);
            Part(desk,lamp+new Vector3(.01f,.59f,0),new Vector3(.275f,.036f,.214f),frame);
            Part(desk,lamp+new Vector3(.01f,.569f,0),new Vector3(.224f,.009f,.167f),"#efdfb8",true);
            // Cotton gloves, a felt mat, brush jar, repair tape and a clean blotting-paper stack.
            Part(desk,new Vector3(.31f,1.166f,.286f),new Vector3(.305f,.008f,.193f),"#66786c");
            for(int side=-1;side<=1;side+=2)
            {
                Part(desk,new Vector3(.29f+side*.055f,1.178f,.275f),new Vector3(.073f,.013f,.091f),"#d9d4b8",false,PrimitiveType.Sphere);
                for(int finger=0;finger<4;finger++)
                    Part(desk,new Vector3(.29f+side*.055f-.027f+finger*.017f,1.181f,.326f),new Vector3(.013f,.012f,.041f),"#d9d4b8");
            }
            Part(desk,new Vector3(.79f,1.175f,.313f),new Vector3(.24f,.025f,.22f),paper);
            for(int j=0;j<3;j++)Part(desk,new Vector3(.79f,1.183f+j*.007f,.2f),new Vector3(.22f,.0015f,.004f),"#a6a18a");
            Part(desk,new Vector3(-.984f,1.222f,.15f),new Vector3(.084f,.0575f,.084f),"#a09a7c",false,PrimitiveType.Cylinder);
            Part(desk,new Vector3(-.984f,1.280f,.15f),new Vector3(.067f,.001f,.067f),dark,false,PrimitiveType.Cylinder);
            for(int j=0;j<4;j++)
                DeskRod(desk,new Vector3(-1.002f+j*.015f,1.235f,.146f),new Vector3(-1.017f+j*.022f,1.372f+j*.008f,.15f),.0038f,j%2==0?"#89734d":dark);
            // The round seat is tucked entirely below the front half of the bench.
            var seat=new Vector3(.31f,.715f,-.235f);
            Part(desk,seat,new Vector3(.39f,.027f,.39f),"#53625a",false,PrimitiveType.Cylinder);
            Part(desk,seat-Vector3.up*.038f,new Vector3(.36f,.012f,.36f),frame,false,PrimitiveType.Cylinder);
            for(int side=-1;side<=1;side+=2)
            {
                DeskRod(desk,new Vector3(seat.x+side*.16f,.035f,seat.z-.13f),new Vector3(seat.x-side*.12f,.679f,seat.z+.105f),.013f,frame);
                DeskRod(desk,new Vector3(seat.x+side*.16f,.035f,seat.z+.13f),new Vector3(seat.x-side*.12f,.679f,seat.z-.105f),.013f,frame);
                Part(desk,new Vector3(seat.x+side*.154f,.352f,seat.z),new Vector3(.032f,.032f,.027f),"#a5a68f",false,PrimitiveType.Sphere);
            }
            // West wall conservation board occupies the solid section above the desk-side corridor.
            var board=Group(root,"修复与流转记录");board.localPosition=new Vector3(-5.795f,2.12f,3.82f);
            Part(board,Vector3.zero,new Vector3(.052f,1.32f,2.91f),frame);
            Part(board,new Vector3(.03f,0,0),new Vector3(.014f,1.245f,2.83f),"#776749",false,PrimitiveType.Cube,4);
            foreach(float z in new[]{-.93f,0,.93f})
            {
                Part(board,new Vector3(.044f,-.07f,z),new Vector3(.008f,.83f,.64f),paper);
                Part(board,new Vector3(.05f,.25f,z),new Vector3(.003f,.035f,.42f),"#737964");
                for(int j=0;j<7;j++)Part(board,new Vector3(.05f,.15f-j*.068f,z),new Vector3(.003f,.012f,j==6?.25f:.47f),"#99957c");
                Part(board,new Vector3(.056f,.345f,z+.18f),new Vector3(.012f,.027f,.027f),"#a95337",false,PrimitiveType.Sphere);
            }
        }
    }
}
