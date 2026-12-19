using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        const string CabinetFrameColor="#646d67", ArchiveMetal="#a5a995", ArchiveShadow="#303d3a",
            ArchivePaper="#c2b28c", ArchiveCard="#8e8060", ArchiveRed="#855c4a";

        void ArchiveRod(Transform root,Vector3 a,Vector3 b,float diameter,string tint)
        {
            var t=Part(root,(a+b)*.5f,new Vector3(diameter,(b-a).magnitude*.5f,diameter),tint,false,PrimitiveType.Cylinder).transform;
            t.localRotation=Quaternion.FromToRotation(Vector3.up,(b-a).normalized);
        }

        // The little stamped numbers are geometry and survive the shared static mesh bake.
        void ArchiveNumeral(Transform root,int number,Vector3 pos,float height,string tint)
        {
            int[] codes={63,6,91,79,102,109,125,7,127,111};
            int bits=codes[Mathf.Abs(number)%10];
            Vector2[] at={new Vector2(0,.5f),new Vector2(.25f,.25f),new Vector2(.25f,-.25f),new Vector2(0,-.5f),new Vector2(-.25f,-.25f),new Vector2(-.25f,.25f),Vector2.zero};
            for(int n=0;n<7;n++)
            {
                if((bits&(1<<n))==0)continue;
                bool flat=n==0||n==3||n==6;
                var size=flat?new Vector3(height*.43f,height*.065f,.0025f):new Vector3(height*.065f,height*.40f,.0025f);
                Part(root,pos+new Vector3(at[n].x*height,at[n].y*height,0),size,tint);
            }
        }

        void ArchiveCabinetBody(Transform t,bool closed)
        {
            // Raised plinth, recessed toe kick and rolled upper lip.
            Part(t,new Vector3(0,.055f,0),new Vector3(3.18f,.11f,.93f),ArchiveShadow);
            Part(t,new Vector3(0,.145f,0),new Vector3(3.20f,.07f,.96f),CabinetFrameColor);
            Part(t,new Vector3(0,2.365f,0),new Vector3(3.20f,.07f,.96f),ArchiveMetal);
            Part(t,new Vector3(0,2.297f,-.442f),new Vector3(3.13f,.10f,.034f),CabinetFrameColor);
            Part(t,new Vector3(0,1.25f,-.446f),new Vector3(3.12f,2.20f,.035f),closed?CabinetFrameColor:"#70786d");
            foreach(float x in new[]{-1.55f,-.515f,.515f,1.55f})
            {
                Part(t,new Vector3(x,1.24f,0),new Vector3(.048f,2.18f,.90f),CabinetFrameColor);
                Part(t,new Vector3(x,1.24f,.442f),new Vector3(.059f,2.19f,.042f),ArchiveMetal);
            }
            foreach(float y in new[]{.34f,.96f,1.58f,2.20f})
            {
                Part(t,new Vector3(0,y,0),new Vector3(3.10f,.030f,.86f),ArchiveMetal);
                Part(t,new Vector3(0,y-.020f,.419f),new Vector3(3.13f,.056f,.026f),CabinetFrameColor);
                // Three brass shelf tags are legible from the central aisle.
                for(int i=-1;i<=1;i++)
                {
                    var p=new Vector3(i*1.035f,y-.019f,.436f);
                    Part(t,p,new Vector3(.18f,.047f,.006f),ArchiveCard);
                    Part(t,p+new Vector3(-.045f,0,.005f),new Vector3(.044f,.017f,.003f),ArchivePaper);
                    Part(t,p+new Vector3(.035f,0,.005f),new Vector3(.065f,.009f,.003f),ArchiveShadow);
                }
            }
        }

        void ArchiveBox(Transform t,Vector3 bottom,float width,float height,int serial,bool hasSeal=false)
        {
            string cardboard=serial%3==0?"#a49778":serial%3==1?"#b3a485":"#938970";
            var box=Group(t,"Acid-free archive box");box.localPosition=bottom;
            Part(box,new Vector3(0,height*.50f,0),new Vector3(width,height,.64f),cardboard);
            Part(box,new Vector3(0,height-.018f,0),new Vector3(width+.009f,.046f,.655f),ArchiveCard);
            // The lid lip, spine label, thumb pull and sealing ribbon have different relief.
            Part(box,new Vector3(0,height-.043f,.325f),new Vector3(width+.007f,.018f,.008f),ArchivePaper);
            Part(box,new Vector3(0,height*.57f,.326f),new Vector3(width*.69f,height*.38f,.010f),"#d4cbb0");
            ArchiveNumeral(box,serial/10,new Vector3(-width*.115f,height*.60f,.334f),height*.18f,ArchiveShadow);
            ArchiveNumeral(box,serial%10,new Vector3(width*.115f,height*.60f,.334f),height*.18f,ArchiveShadow);
            Part(box,new Vector3(0,height*.46f,.333f),new Vector3(width*.44f,.006f,.003f),ArchiveRed);
            Part(box,new Vector3(0,height*.21f,.330f),new Vector3(width*.23f,.045f,.011f),ArchiveCard);
            Part(box,new Vector3(0,height*.21f,.338f),new Vector3(width*.15f,.020f,.004f),ArchiveShadow);
            if(hasSeal)
            {
                Part(box,new Vector3(width*.35f,height*.49f,.339f),new Vector3(.019f,height-.03f,.006f),ArchiveRed);
                Part(box,new Vector3(width*.35f,height+.007f,0),new Vector3(.019f,.004f,.62f),ArchiveRed);
            }
        }

        void ArchiveFolders(Transform t,Vector3 bottom,int count,float width)
        {
            for(int i=0;i<count;i++)
            {
                var folder=Group(t,"Bound dossier");
                folder.localPosition=bottom+Vector3.right*(i*(width+.012f));
                float h=.35f+(i%3)*.024f;
                folder.localRotation=Quaternion.Euler(0,0,i==count-1?-6:0);
                Part(folder,new Vector3(0,h*.5f,0),new Vector3(width,h,.55f),i%3==0?"#877359":ArchiveCard);
                Part(folder,new Vector3(0,h*.5f+.006f,.003f),new Vector3(width*.71f,h-.021f,.545f),ArchivePaper);
                Part(folder,new Vector3(0,h*.5f,.281f),new Vector3(width,h-.008f,.016f),i%3==0?ArchiveRed:ArchiveCard);
                Part(folder,new Vector3(0,h*.67f,.292f),new Vector3(width*.69f,.092f,.006f),"#d2c6a6");
                Part(folder,new Vector3(0,h*.66f,.297f),new Vector3(width*.38f,.029f,.003f),ArchiveShadow);
                Part(folder,new Vector3(0,.074f,.293f),new Vector3(width*.34f,.014f,.005f),ArchivePaper);
            }
        }

        void ArchiveClosed(Transform t)
        {
            ArchiveCabinetBody(t,true);
            for(int bay=-1;bay<=1;bay++)
            {
                var panel=Group(t,"Mobile archive door");panel.localPosition=new Vector3(bay*1.035f,0,.416f);
                Part(panel,new Vector3(0,1.24f,0),new Vector3(.968f,2.12f,.055f),"#8a8d7a");
                Part(panel,new Vector3(0,1.31f,.032f),new Vector3(.858f,1.83f,.017f),"#a29f87");
                Part(panel,new Vector3(-.315f,1.22f,.045f),new Vector3(.040f,.318f,.023f),ArchiveShadow);
                ArchiveRod(panel,new Vector3(-.315f,1.105f,.045f),new Vector3(-.315f,1.335f,.045f),.023f,ArchiveMetal);
                Part(panel,new Vector3(0,1.97f,.047f),new Vector3(.54f,.18f,.014f),CabinetFrameColor);
                Part(panel,new Vector3(-.16f,1.97f,.057f),new Vector3(.12f,.10f,.003f),ArchiveCard);
                ArchiveNumeral(panel,bay+2,new Vector3(.079f,1.97f,.059f),.104f,ArchivePaper);
                for(int n=0;n<5;n++)
                    Part(panel,new Vector3(.055f,.42f+n*.044f,.049f),new Vector3(.49f,.016f,.008f),"#5c6b61");
                foreach(int hinge in new[]{-1,1})
                    Part(panel,new Vector3(.421f,1.24f+hinge*.68f,.045f),new Vector3(.031f,.125f,.025f),ArchiveMetal);
            }
            // Wheel rim, three spokes, brass axle and a sealed index indicator.
            var wheel=Group(t,"Archive drive wheel");wheel.localPosition=new Vector3(1.08f,1.14f,.452f);
            for(int k=0;k<16;k++)
            {
                float a=k*Mathf.PI/8,b=(k+1)*Mathf.PI/8;
                ArchiveRod(wheel,new Vector3(Mathf.Cos(a)*.167f,Mathf.Sin(a)*.167f,0),new Vector3(Mathf.Cos(b)*.167f,Mathf.Sin(b)*.167f,0),.016f,ArchiveShadow);
            }
            for(int k=0;k<3;k++)
            {
                float a=k*Mathf.PI*2/3;
                ArchiveRod(wheel,Vector3.zero,new Vector3(Mathf.Cos(a)*.157f,Mathf.Sin(a)*.157f,0),.013f,ArchiveMetal);
            }
            ArchiveRod(wheel,new Vector3(0,0,-.009f),new Vector3(0,0,.020f),.063f,ArchiveCard);
            ArchiveRod(wheel,new Vector3(.145f,-.080f,0),new Vector3(.145f,-.080f,.020f),.031f,ArchiveRed);
            foreach(int bay in new[]{-1,1})
                Part(t,new Vector3(bay*1.02f,.018f,0),new Vector3(.028f,.035f,.90f),ArchiveMetal);
        }

        void ArchiveOpen(Transform t,int serial)
        {
            ArchiveCabinetBody(t,false);
            for(int row=0;row<3;row++)
            {
                float y=.361f+row*.62f;
                for(int bay=-1;bay<=1;bay++)
                {
                    float x=bay*1.035f;
                    if((row+bay+3)%3==0)
                    {
                        ArchiveBox(t,new Vector3(x-.20f,y,-.03f),.36f,.36f,serial+row*3+bay+1,true);
                        ArchiveFolders(t,new Vector3(x+.08f,y,-.03f),3,.092f);
                    }
                    else
                    {
                        ArchiveBox(t,new Vector3(x-.235f,y,-.03f),.39f,.35f,serial+row*4+bay+1);
                        ArchiveBox(t,new Vector3(x+.235f,y,-.03f),.39f,.35f,serial+row*4+bay+12,row==2);
                    }
                }
            }
        }

        void ArchiveConservation(Transform t)
        {
            ArchiveCabinetBody(t,false);
            for(int bay=-1;bay<=1;bay++)
            {
                float x=bay*1.035f;
                ArchiveBox(t,new Vector3(x-.235f,.361f,-.03f),.39f,.35f,61+bay,true);
                ArchiveBox(t,new Vector3(x+.235f,.361f,-.03f),.39f,.35f,71+bay,true);
                // Rolled plans are supported in their own shallow saddles.
                for(int n=0;n<3;n++)
                {
                    var p=new Vector3(x-.25f+n*.25f,1.055f,-.02f);
                    Part(t,p+new Vector3(0,-.065f,0),new Vector3(.18f,.026f,.55f),ArchiveCard);
                    ArchiveRod(t,p-Vector3.forward*.235f,p+Vector3.forward*.235f,.122f,n==1?"#c3b794":ArchivePaper);
                    ArchiveRod(t,p+Vector3.forward*.232f,p+Vector3.forward*.241f,.108f,ArchiveCard);
                    ArchiveRod(t,p+Vector3.forward*.239f,p+Vector3.forward*.245f,.093f,"#d5c8a3");
                    ArchiveRod(t,p+Vector3.forward*.245f,p+Vector3.forward*.248f,.028f,ArchiveShadow);
                    ArchiveRod(t,p+Vector3.forward*.04f,p+Vector3.forward*.09f,.127f,ArchiveRed);
                }
                // Flat, ribbon-bound folios use visible leaves beneath a reinforced cover.
                for(int n=0;n<3;n++)
                {
                    var p=new Vector3(x,1.625f+n*.096f,-.03f);
                    Part(t,p,new Vector3(.79f,.068f,.62f),ArchivePaper);
                    Part(t,p+Vector3.up*.036f,new Vector3(.81f,.009f,.64f),n==1?ArchiveRed:ArchiveCard);
                    Part(t,p-Vector3.up*.036f,new Vector3(.81f,.009f,.64f),ArchiveCard);
                    foreach(int side in new[]{-1,1})
                    {
                        Part(t,p+new Vector3(side*.23f,.043f,0),new Vector3(.014f,.005f,.60f),"#756b51");
                        Part(t,p+new Vector3(side*.23f,0,.316f),new Vector3(.014f,.070f,.006f),"#756b51");
                    }
                    Part(t,p+new Vector3(0,0,.316f),new Vector3(.21f,.038f,.007f),"#d3c7a5");
                    Part(t,p+new Vector3(0,0,.321f),new Vector3(.13f,.007f,.003f),ArchiveShadow);
                }
            }
        }

        void ArchiveShelves(Transform root)
        {
            var s1=Group(root,"S1 sealed mobile archive");s1.localPosition=new Vector3(-2.80f,0,-3.45f);
            ArchiveClosed(s1);
            var s2=Group(root,"S2 paper collection");s2.localPosition=new Vector3(2.65f,0,-3.45f);
            ArchiveOpen(s2,21);
            var s3=Group(root,"S3 conservation records");s3.localPosition=new Vector3(3.80f,0,3.65f);
            s3.localRotation=Quaternion.Euler(0,180,0);
            ArchiveConservation(s3);
        }
    }
}
