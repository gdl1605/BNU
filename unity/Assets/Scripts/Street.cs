using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        const string StreetIron="#353d3d", StreetStone="#737773", StreetWood="#655344";

        static readonly System.Collections.Generic.Dictionary<string,Material> TimberFinishes=new System.Collections.Generic.Dictionary<string,Material>();
        GameObject TimberPart(Transform root,Vector3 p,Vector3 size,string tint)
        {
            var obj=Part(root,p,size,tint);
            if(!TimberFinishes.TryGetValue(tint,out var material))
            {
                material=new Material(Resources.Load<Shader>("Timber"));
                material.color=ColorOf(tint);TimberFinishes.Add(tint,material);
            }
            obj.GetComponent<Renderer>().sharedMaterial=material;
            return obj;
        }

        // Cylinder dimensions are given as a diameter and an actual height in metres.
        void StreetRod(Transform root,Vector3 from,Vector3 to,float diameter,string color,bool glow=false)
        {
            var t=Part(root,(from+to)*.5f,new Vector3(diameter,Vector3.Distance(from,to)*.5f,diameter),color,glow,PrimitiveType.Cylinder,4).transform;
            t.localRotation=Quaternion.FromToRotation(Vector3.up,(to-from).normalized);
        }

        void CampusLamp(Transform root,Vector3 p,int index)
        {
            var t=Group(root,"Campus lantern "+index); t.localPosition=p;
            StreetRod(t,Vector3.zero,Vector3.up*.115f,.38f,StreetStone);
            StreetRod(t,Vector3.up*.105f,Vector3.up*.23f,.25f,StreetIron);
            StreetRod(t,Vector3.up*.23f,Vector3.up*.76f,.17f,StreetIron);
            StreetRod(t,Vector3.up*.65f,Vector3.up*4.55f,.093f,StreetIron);
            foreach(float h in new[]{.26f,.72f,4.25f,4.43f})
                StreetRod(t,Vector3.up*h,Vector3.up*(h+.045f),h<1?.191f:.14f,"#596160");
            // A broad shallow shade shields a frosted warm LED lantern.
            Part(t,Vector3.up*4.52f,new Vector3(.48f,.10f,.48f),StreetIron);
            Part(t,Vector3.up*4.79f,new Vector3(.37f,.48f,.37f),"#b1a17e");
            Part(t,Vector3.up*4.80f,new Vector3(.319f,.39f,.319f),"#f1d6a1",true);
            Part(t,Vector3.up*5.055f,new Vector3(.57f,.095f,.57f),StreetIron);
            Part(t,Vector3.up*5.109f,new Vector3(.48f,.035f,.48f),"#61675f");
            Part(t,Vector3.up*5.15f,new Vector3(.25f,.055f,.25f),StreetIron);
            foreach(int s in new[]{-1,1}) foreach(int e in new[]{-1,1})
                StreetRod(t,new Vector3(s*.177f,4.54f,e*.177f),new Vector3(s*.177f,5.04f,e*.177f),.026f,StreetIron);
            foreach(float y in new[]{4.63f,4.78f,4.93f})
            {
                Part(t,new Vector3(0,y,0),new Vector3(.38f,.011f,.38f),"#c6b990");
                foreach(int s in new[]{-1,1})
                    Part(t,new Vector3(0,y+.01f,s*.162f),new Vector3(.275f,.007f,.005f),"#fff0c6",true);
            }
            // Inspection hatch, fasteners and a restrained original asset number.
            Part(t,new Vector3(0,.48f,-.091f),new Vector3(.105f,.20f,.017f),"#4f5754");
            foreach(int s in new[]{-1,1})
                Part(t,new Vector3(0,.48f+s*.077f,-.102f),new Vector3(.012f,.012f,.006f),"#a3a59a");
            Part(t,new Vector3(0,1.38f,-.054f),new Vector3(.115f,.20f,.013f),"#384c4b");
            for(int j=0;j<3;j++)
                Part(t,new Vector3(0,1.42f-j*.037f,-.062f),new Vector3(j==0?.071f:.045f,.011f,.004f),"#bdbda8");
        }

        void StreetFurniture(Transform root)
        {
            foreach(int side in new[]{-1,1})
            {
                for(int j=0;j<7;j++) CampusLamp(root,new Vector3(20.3f*side,0,j*17-24),j+1);
                // The edging lies on the garden side of the original walkable path.
                for(int j=0;j<55;j++)
                {
                    float z=-30f+j*2;
                    foreach(float edge in new[]{20.58f,31.42f})
                    {
                        var p=new Vector3(side*edge,.035f,z);
                        Part(root,p,new Vector3(.135f,.070f,1.984f),j%7==2?"#7b7e75":"#8b8d83",false,PrimitiveType.Cube,4);
                    }
                }
                // Short inset drainage grates sit flush beside each lamp.
                for(int j=0;j<7;j++)
                {
                    float z=j*17-24;
                    var gr=Group(root,"Drainage");gr.localPosition=new Vector3(side*20.1f,.012f,z+.85f);
                    Part(gr,Vector3.zero,new Vector3(.20f,.02f,.97f),"#414c4b");
                    for(int k=-5;k<=5;k++)
                        Part(gr,new Vector3(0,.012f,k*.078f),new Vector3(.145f,.006f,.034f),"#182627");
                    // Tactile warning tile and its raised longitudinal ribs.
                    var tile=new Vector3(side*19.55f,.014f,z+.90f);
                    Part(root,tile,new Vector3(.40f,.024f,.60f),"#b5a37d",false,PrimitiveType.Cube,4);
                    for(int k=-2;k<=2;k++)
                        Part(root,tile+new Vector3(k*.065f,.016f,0),new Vector3(.024f,.012f,.46f),"#c1ae84");
                }
                // Compact bicycle stand tucked into the outer planting strip.
                var rack=Group(root,"Bicycle stand");rack.localPosition=new Vector3(side*32.15f,0,-21);
                for(int j=0;j<3;j++)
                {
                    float z=j*.60f;
                    StreetRod(rack,new Vector3(-.32f,.05f,z),new Vector3(-.32f,.61f,z),.036f,"#7b8582");
                    StreetRod(rack,new Vector3(.32f,.05f,z),new Vector3(.32f,.61f,z),.036f,"#7b8582");
                    StreetRod(rack,new Vector3(-.32f,.61f,z),new Vector3(.32f,.61f,z),.036f,"#7b8582");
                    foreach(int s in new[]{-1,1})
                        Part(rack,new Vector3(s*.32f,.028f,z),new Vector3(.12f,.045f,.16f),"#555f5c");
                }
                // A maintenance coil and capped pipe stay beyond the planting strip.
                var coil=new Vector3(side*33.8f,.02f,25.8f);
                for(int n=0;n<5;n++)
                    for(int k=0;k<14;k++)
                    {
                        float a=k*Mathf.PI/7,b=(k+1)*Mathf.PI/7,r=.235f+n*.027f;
                        StreetRod(root,coil+new Vector3(Mathf.Cos(a)*r,n*.009f,Mathf.Sin(a)*r),
                            coil+new Vector3(Mathf.Cos(b)*r,n*.009f,Mathf.Sin(b)*r),.026f,"#263236");
                    }
            }
        }

        // Both variants remain within the exact centre and dimensions of map.cover.
        void PlazaCover(Transform t,Solid o)
        {
            float floor=-o.h*.5f;
            if(o.type=="bench")
            {
                float width=o.w-.12f;
                // Two opposed wooden seats surround a narrow planting bed.
                Part(t,new Vector3(0,floor+.25f,0),new Vector3(width,.50f,.65f),"#656d65",false,PrimitiveType.Cube,4);
                Part(t,new Vector3(0,floor+.51f,0),new Vector3(width+.03f,.045f,.69f),"#97968a",false,PrimitiveType.Cube,4);
                Part(t,new Vector3(0,floor+.54f,0),new Vector3(width-.16f,.03f,.48f),"#363f32");
                foreach(int s in new[]{-1,1})
                {
                    for(int j=0;j<5;j++)
                    {
                        float z=s*(.49f+j*.126f);
                        TimberPart(t,new Vector3(0,floor+.455f,z),new Vector3(width,.078f,.113f),j%3==0?"#74604a":StreetWood);
                        foreach(int end in new[]{-1,1})
                            Part(t,new Vector3(end*width*.40f,floor+.499f,z),new Vector3(.012f,.003f,.012f),"#b1aaa0");
                    }
                    for(int end=-1;end<=1;end++)
                    {
                        float x=end*width*.41f;
                        Part(t,new Vector3(x,floor+.24f,s*.77f),new Vector3(.082f,.43f,.59f),StreetIron);
                        Part(t,new Vector3(x,floor+.035f,s*.77f),new Vector3(.21f,.05f,.67f),StreetIron);
                    }
                    // Gently inclined back slats and tubular armrests.
                    for(int j=0;j<3;j++)
                        TimberPart(t,new Vector3(0,floor+.64f+j*.11f,s*(.35f-j*.023f)),new Vector3(width,.095f,.067f),j==1?"#79634e":StreetWood)
                            .transform.localRotation=Quaternion.Euler(s*9,0,0);
                    foreach(int end in new[]{-1,1})
                    {
                        float x=end*(width*.5f-.09f);
                        StreetRod(t,new Vector3(x,floor+.49f,s*.44f),new Vector3(x,floor+.68f,s*.44f),.042f,StreetIron);
                        StreetRod(t,new Vector3(x,floor+.68f,s*.44f),new Vector3(x,floor+.68f,s*1.03f),.042f,StreetIron);
                        StreetRod(t,new Vector3(x,floor+.68f,s*1.03f),new Vector3(x,floor+.49f,s*1.03f),.042f,StreetIron);
                    }
                }
            }
            else
            {
                // Honed stone pedestal with inset bronze memorial panels.
                Part(t,new Vector3(0,floor+.15f,0),new Vector3(o.w,.30f,o.d),"#73766d",false,PrimitiveType.Cube,4);
                Part(t,new Vector3(0,floor+.32f,0),new Vector3(o.w-.16f,.065f,o.d-.16f),"#9a9a8d",false,PrimitiveType.Cube,4);
                Part(t,new Vector3(0,floor+(o.h+.36f)*.5f,0),new Vector3(o.w-.40f,o.h-.36f,o.d-.40f),"#686e68",false,PrimitiveType.Cube,4);
                Part(t,new Vector3(0,o.h*.5f-.08f,0),new Vector3(o.w-.18f,.16f,o.d-.18f),"#939487",false,PrimitiveType.Cube,4);
                foreach(int s in new[]{-1,1})
                {
                    float z=s*(o.d*.5f-.189f);
                    Part(t,new Vector3(0,.07f,z),new Vector3(1.94f,.65f,.028f),"#504534");
                    Part(t,new Vector3(0,.07f,z+s*.017f),new Vector3(1.83f,.55f,.014f),"#786446");
                    for(int i=-3;i<=3;i++)
                        for(int j=0;j<3;j++)
                            Part(t,new Vector3(i*.20f,.22f-j*.14f,z+s*.028f),new Vector3(j==0?.105f:.066f,.035f,.007f),"#b3a27d");
                    for(int end=-1;end<=1;end+=2)
                        Part(t,new Vector3(end*(o.w*.5f-.35f),0,z),new Vector3(.035f,o.h-.38f,.015f),"#424e49");
                }
            }
        }
    }
}
