#if !MIDNIGHT_SERVER
using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace Bnu
{
    // The three arrays are baked from the same street geometry as the desktop and web meshes.
    static partial class CampusFoliage
    {
        static Vector3 Point(BinaryReader reader) => Campus.P(reader.ReadSingle(), reader.ReadSingle());

        static void PlantRoads(Dictionary<int, CellBuilder> cells, Bike[] bikes)
        {
            var data = Resources.Load<TextAsset>("BNUVerges");
            if (!data) return;
            using var stream = new MemoryStream(data.bytes, false);
            using var r = new BinaryReader(stream);
            int lamps = r.ReadInt32();
            stream.Position += lamps * 8;
            CellBuilder At(Vector3 p)
            {
                int key = CellKey(p.x,p.z);
                if (!cells.TryGetValue(key, out var cell)) cells.Add(key, cell = new CellBuilder());
                return cell;
            }
            bool Reserved(Vector3 p)
            {
                foreach (var door in Campus.Doors)
                    if ((p-door).sqrMagnitude < 36) return true;
                foreach (var bike in bikes)
                    if ((p-bike.pos).sqrMagnitude < 8) return true;
                return false;
            }
            // Each row of six parked cycles has one continuous marked bay.
            for(int j=0;j+5<bikes.Length;j+=6)
            {
                var center=(bikes[j].pos+bikes[j+5].pos)*.5f;
                CycleBay(At(center),center);
            }
            // Local random stream so the dressing never changes match RNG.
            var rng = new System.Random(1923);
            float Rand() => (float)rng.NextDouble();
            int pits = r.ReadInt32();
            for (int i = 0; i < pits; i++)
            {
                Vector3 p = Point(r);
                if (Reserved(p) || CampusWalls.Solid(p.x,p.z,.85f)) continue;
                var cell = At(p);
                // The original planter fill is below the tiled walk. Fit the top between its raised stones.
                p.y = .064f;
                Turf(cell, p, Vector3.right * .79f, Vector3.forward * .79f);
                float size = .45f + Rand() * .26f;
                var yaw = Quaternion.Euler(0, Rand()*180, 0);
                // Leave space around the existing tree rows at Jingshi Square.
                bool avenue = p.x < -215 || p.z > 355 || p.x > 78;
                if ((avenue && i%3==0) || (p.x < -215 && i%3==2 && i%5!=1))
                    StreetTree(cell,p,yaw,6.9f + Rand()*2.5f,i);
                else if (i%5!=1) {
                    AddShrub(cell, p + yaw*Vector3.right*.19f, yaw, size, false, Rand()*.16f, (uint)i);
                    AddShrub(cell, p - yaw*Vector3.right*.28f, yaw, size*.74f, true, .13f, (uint)i);
                }
                Tuft(cell, p + yaw*new Vector3(.38f,0,.29f), .19f + Rand()*.14f, Rand()*6);
            }

            int count = r.ReadInt32();
            for (int i = 0; i < count; i++)
            {
                Vector3 start = Point(r), line = Point(r) - start;
                Vector3 along = line.normalized, across = Vector3.Cross(along,Vector3.up);
                int steps = Mathf.CeilToInt(line.magnitude / 4);
                float half = line.magnitude / (steps*2);
                float width = 1.02f + .26f*Rand();
                int gate = rng.Next(7,12);
                var edging=new Color32(155,150,137,19);
                for (int j = 0; j < steps; j++)
                {
                    Vector3 p = start + along * (half * (2*j+1));
                    if (((j+3)%gate==0 && !HedgeCover.Shared.Contains(p,0)) || Reserved(p) || CampusWalls.Solid(p.x,p.z,1.35f)) continue;
                    var cell = At(p);
                    p.y = .058f;
                    Turf(cell,p,along*half,across*width);
                    for(int side=-1;side<=1;side+=2)
                    {
                        var rim=p+across*(side*width);
                        Strip(cell,rim,along*half,across*.054f,edging);
                        Strip(cell,rim+across*(side*.054f)-Vector3.up*.045f,
                            along*(half*side),Vector3.down*.045f,new Color32(74,73,66,17));
                    }
                    for (int k = -1; k <= 1; k+=2)
                    {
                        var basePos = p + along*(k*half*.52f) + across*((Rand()-.5f)*width*1.36f);
                        float h=.13f+Rand()*.14f;
                        Tuft(cell,basePos,h,Rand()*6);
                        Tuft(cell,basePos+along*.42f,h*.72f,Rand()*6);
                        // Low ground cover follows the margin, leaving the middle mown.
                        var border=p+along*(k*half*.65f)+across*(width-.22f)*((i+j)%2==0?1:-1);
                        Tuft(cell,border,h*.81f,(i+j)*.73f);
                        if (Rand()<.27f)
                        {
                            float sc = .53f + .30f * Rand();
                            AddShrub(cell,basePos,Quaternion.Euler(0,Rand()*180,0),sc,true,.04f,(uint)j);
                            AddShrub(cell,basePos+along*.49f,Quaternion.identity,sc*.81f,false,.12f,(uint)i);
                        }
                    }
                }
            }
            foreach (var box in HedgeCover.Shared.boxes) Hedge(At(box.center),box);
            var flowers=new System.Random(426);
            var petals=new[]{new Color32(255,177,56,244),new Color32(237,89,96,244),new Color32(255,228,175,244)};
            // Four pocket lawns beside the eastern walk at Jingshi Square.
            // Follow the original stone edges, without enclosing the crossing paths.
            for(int bed=0;bed<4;bed++)
            for(int side=-1;side<=1;side+=2)
            for(int j=0;j<24;j++)
            {
                var p=new Vector3(30+side*(2.45f+.16f*Rand()),.049f,49.90f+bed*9f+j*.208f);
                Tuft(At(p),p,.14f+.12f*Rand(),Rand()*6);
                if(j%8>=4 && j%2==0)
                    Flowers(At(p),p,petals[(bed+j/8)%3],flowers);
                if(j%8<3)
                    AddShrub(At(p),p,Quaternion.Euler(0,j*27,0),.29f+Rand()*.14f,true,.13f,(uint)j);
            }
            // Existing lawns along the two walks beside the flagpole. Keep the central path clear.
            for (int side=-1;side<=1;side+=2)
            for (int j=0;j<62;j++)
            {
                if (j>=22 && j<=30) continue;
                Vector3 p = new Vector3(side*(20.9f-Rand()*.9f),.044f,49+j*.48f);
                Tuft(At(p),p,.17f+Rand()*.17f,Rand()*6);
                if (j%12<6) AddShrub(At(p),p,Quaternion.Euler(0,j*30,0),.54f+Rand()*.28f,true,.09f,(uint)j);
            }

            // Dorm forecourt south of the spawn road. Leave the two breaks
            // in the verge open, and step back where the east wing projects.
            DormLawn(-574,-559,63.8f);
            DormLawn(-554,-535,63.8f);
            DormLawn(-529,-521,63.8f);
            DormLawn(-518,-502,65.7f);

            void DormLawn(float west,float east,float south)
            {
                const float north=69.7f;
                float halfDepth=(north-south)*.5f;
                float halfWidth=(east-west)*.5f;
                var center=new Vector3((west+east)*.5f,.057f,south+halfDepth);
                var cell=At(center);
                var x=Vector3.right*halfWidth;
                var z=Vector3.forward*halfDepth;
                Turf(cell,center,x,z);
                // 145 selects stone detail without the continuous paving grid.
                var edge=new Color32(180,174,161,145);
                for(int s=-1;s<=1;s+=2)
                {
                    Strip(cell,center+x*s+Vector3.up*.006f,z,Vector3.right*.075f,edge);
                    Strip(cell,center+z*s+Vector3.up*.006f,Vector3.forward*.075f,x,edge);
                }

                // Twin rows of precast stepping stones, with grass joints.
                int rows=Mathf.RoundToInt(halfDepth*2/.75f);
                float pitch=(north-south)/rows;
                for(int j=0;j<rows;j++)
                for(int side=-1;side<=1;side+=2)
                {
                    var p=new Vector3(center.x+side*.56f,.068f,south+pitch*(j+.5f));
                    byte grey=(byte)rng.Next(195,216);
                    Strip(cell,p,Vector3.forward*(pitch*.37f),Vector3.right*.39f,
                        new Color32(grey,(byte)(grey-3),(byte)(grey-10),145));
                }
                var tree=center-Vector3.right*(halfWidth*.59f);
                StreetTree(cell,tree,Quaternion.Euler(0,180*Rand(),0),6.8f+Rand()*1.4f,(int)-west);
                // Sparse planting on the outer edges keeps the crossing visible.
                for(float px=west+.45f;px<east-.25f;px+=.38f+Rand()*.32f)
                {
                    if(Mathf.Abs(px-center.x)<1.34f) continue;
                    var p=new Vector3(px,.057f,south+.25f+Rand()*.43f);
                    Tuft(cell,p,.15f+Rand()*.17f,Rand()*6);
                    if(Rand()<.32f)
                        AddShrub(cell,p,Quaternion.Euler(0,180*Rand(),0),.43f+.25f*Rand(),true,.08f,(uint)(px-west));
                    if(Rand()<.5f)
                        Tuft(cell,new Vector3(px,.057f,north-.33f),.13f+Rand()*.09f,Rand()*6);
                }
            }
            Districts(At,Reserved);
        }

        // BNL1 is baked against the desktop source used by both map formats.
        // The material index belongs to the whole triangle, positions are in 1/32 m.
        static void Districts(Func<Vector3,CellBuilder> at, Func<Vector3,bool> reserved)
        {
            var data=Resources.Load<TextAsset>("BNULandscape");
            if(!data) throw new InvalidDataException("Missing BNULandscape");
            using var r=new BinaryReader(new MemoryStream(data.bytes,false));
            if(r.ReadUInt32()!=0x314c4e42) throw new InvalidDataException("Expected BNL1");
            int faces=r.ReadInt32(), plants=r.ReadInt32(), sections=r.ReadInt32();
            var colors=new[] {
                new Color32(103,143,76,175), new Color32(112,148,79,175),
                new Color32(100,139,80,175), new Color32(154,150,138,145),
                new Color32(178,159,141,140)
            };
            Vector3 ReadPoint(float height) => new Vector3(r.ReadInt16()/32f,height,r.ReadInt16()/32f);
            for(int i=0;i<faces;i++)
            {
                int kind=r.ReadByte();
                float h=kind==4 ? .036f : .048f;
                Vector3 a=ReadPoint(h), b=ReadPoint(h), c=ReadPoint(h);
                var cell=at((a+b+c)/3);
                void Vertex(Vector3 p)
                {
                    cell.woodI.Add(cell.woodV.Count);
                    cell.woodV.Add(new WoodVtx{p=p,n=Vector3.up,c=colors[kind]});
                }
                Vertex(a);
                Vertex(b);
                Vertex(c);
            }

            var rng=new System.Random(9391);
            float Rand() => (float)rng.NextDouble();
            int trees=0, shrubs=0;
            for(int i=0;i<plants;i++)
            {
                byte kind=r.ReadByte();
                var p=Point(r);
                if(reserved(p) || CampusWalls.Solid(p.x,p.z,.85f) || HedgeCover.Shared.Contains(p,.8f)) continue;
                p.y=.048f;
                var cell=at(p);
                float angle=Rand()*360f;
                var yaw=Quaternion.Euler(0,angle,0);
                uint seed=(uint)(i*2654435761u ^ 0x9E3779B9u);
                float jitter=(Rand()-.5f)*.16f;
                if(kind>=1 && kind<=4)
                {
                    if(CampusWalls.Solid(p.x,p.z,1.15f)) continue;
                    if(kind==1)
                        StreetTree(cell,p,yaw,6.4f+Rand()*2.6f,i);
                    else if(kind==2)
                        AddBroadTree(cell,p,yaw,.78f+Rand()*.28f,false,jitter,seed);
                    else if(kind==3)
                        AddBroadTree(cell,p,yaw,.80f+Rand()*.28f,true,jitter,seed);
                    else
                        AddConifer(cell,p,yaw,.76f+Rand()*.28f,i%3!=0,jitter,seed);
                    Tuft(cell,p+yaw*new Vector3(.34f,0,.22f),.15f+Rand()*.12f,Rand()*6f);
                    trees++;
                }
                else if(kind==5)
                {
                    // Foundation wall shrub cluster (贴墙灌木丛): dense hedge bush + softer companion + grass tufts.
                    float sc=.64f+Rand()*.28f;
                    AddShrub(cell,p,yaw,sc,true,jitter,seed);
                    var off=yaw*new Vector3(.58f+Rand()*.20f,0,(Rand()-.5f)*.24f);
                    if(!CampusWalls.Solid(p.x+off.x,p.z+off.z,.72f))
                        AddShrub(cell,p+off,Quaternion.Euler(0,angle+47f,0),sc*(.76f+Rand()*.18f),false,jitter*.8f,seed^7u);
                    if(i%2==0)
                    {
                        var off2=yaw*new Vector3(-.52f,0,(Rand()-.5f)*.22f);
                        if(!CampusWalls.Solid(p.x+off2.x,p.z+off2.z,.72f))
                            AddShrub(cell,p+off2,Quaternion.Euler(0,angle+113f,0),sc*.66f,true,jitter*.6f,seed^19u);
                    }
                    Tuft(cell,p+yaw*new Vector3(-.36f,0,.34f),.17f+Rand()*.12f,Rand()*6f);
                    shrubs++;
                }
                else if(kind==6)
                {
                    // Open-lawn grass tuft group (草簇), vertex-sunk smoothly beyond 24-47 m.
                    float h=.15f+Rand()*.15f;
                    Tuft(cell,p,h,Rand()*6f);
                    Tuft(cell,p+yaw*new Vector3(.42f,0,.26f),h*.78f,Rand()*6f);
                }
                else
                {
                    // Multi-bush courtyard / path-edge shrub cluster (灌木丛).
                    float sc=.60f+Rand()*.34f;
                    AddShrub(cell,p,yaw,sc,false,jitter,seed);
                    var off=yaw*new Vector3(.60f+Rand()*.24f,0,.18f);
                    if(!CampusWalls.Solid(p.x+off.x,p.z+off.z,.75f))
                        AddShrub(cell,p+off,Quaternion.Euler(0,angle+63f,0),sc*(.70f+Rand()*.20f),i%2==0,jitter*.7f,seed^13u);
                    if(i%2==0)
                    {
                        var off2=yaw*new Vector3(-.46f,0,.50f);
                        if(!CampusWalls.Solid(p.x+off2.x,p.z+off2.z,.75f))
                            AddShrub(cell,p+off2,Quaternion.Euler(0,angle+131f,0),sc*.58f,true,jitter*.5f,seed^29u);
                    }
                    Tuft(cell,p+yaw*Vector3.forward*.54f,.18f+Rand()*.13f,Rand()*6f);
                    Tuft(cell,p-yaw*Vector3.right*.46f,.15f+Rand()*.10f,Rand()*6f);
                    shrubs++;
                }
            }
            for(int i=0;i<sections;i++)
            {
                float from=r.ReadSingle(), to=r.ReadSingle(), z=r.ReadSingle();
                var cell=at(Campus.P((from+to)/2,z));
                ExtendWalk(cell,from,to,z,r.ReadSingle(),r.ReadSingle());
            }
#if UNITY_EDITOR
            Debug.Log($"BNU DISTRICTS triangles={faces} trees={trees} shrubs={shrubs} sections={sections}");
#endif
        }

        // Only straight segments with verified curb lines. Taper back to the
        // original carriageway before each junction and keep its centre line.
        static void ExtendWalk(CellBuilder cell,float from,float to,float z,float width,float inset)
        {
            var paving=new Color32(174,154,138,140);
            var curb=new Color32(230,154,60,140);
            var granite=new Color32(155,150,140,19);
            void Quad(Vector3 a,Vector3 b,Vector3 c,Vector3 d,Color32 color,Vector3 normal)
            {
                int index=cell.woodV.Count;
                cell.woodV.Add(new WoodVtx{p=a,n=normal,c=color});
                cell.woodV.Add(new WoodVtx{p=b,n=normal,c=color});
                cell.woodV.Add(new WoodVtx{p=c,n=normal,c=color});
                cell.woodV.Add(new WoodVtx{p=d,n=normal,c=color});
                cell.woodI.Add(index);cell.woodI.Add(index+1);cell.woodI.Add(index+2);
                cell.woodI.Add(index);cell.woodI.Add(index+2);cell.woodI.Add(index+3);
            }
            for(int side=-1;side<=1;side+=2)
            {
                Vector3 Edge(float x,float shift,float height) => new Vector3(x,height,z+side*(width-shift));
                const float top=.068f;
                // A shallow bevel conceals the former kerb beneath the new paving.
                Quad(Edge(from,-.38f,.036f),Edge(to,-.38f,.036f),
                     Edge(to,-.19f,top),Edge(from,-.19f,top),granite,Vector3.up);
                for(int part=0;part<3;part++)
                {
                    float x0=part==0 ? from : part==1 ? from+2 : to-2;
                    float x1=part==0 ? from+2 : part==1 ? to-2 : to;
                    float left=part==0 ? .01f : inset, right=part==2 ? .01f : inset;
                    var a=Edge(x0,left,top);
                    var b=Edge(x1,right,top);
                    var lip=Vector3.forward*(side*.12f);
                    Quad(Edge(x0,-.19f,top),Edge(x1,-.19f,top),b+lip,a+lip,paving,Vector3.up);
                    Quad(a+lip,b+lip,b,a,curb,Vector3.up);
                    Quad(a,b,b-Vector3.up*.09f,a-Vector3.up*.09f,curb,Vector3.back*side);
                }
            }
        }

        // Each low flowering group shares the existing vegetation mesh. The centre
        // of each lawn stays clear, matching the sight lines at the square.
        static void Flowers(CellBuilder c,Vector3 basePoint,Color32 petal,System.Random random)
        {
            var stem=new Color32(73,113,38,240);
            for(int k=0;k<7;k++)
            {
                float angle=k*2.4f;
                var dir=new Vector3(Mathf.Cos(angle),0,Mathf.Sin(angle));
                var root=basePoint+dir*(k*.042f);
                var head=root+Vector3.up*(.175f+.11f*(float)random.NextDouble());
                Strip(c,(root+head)*.5f,dir*.007f,(head-root)*.5f,stem);
                float radius=.048f+.026f*(float)random.NextDouble();
                int middle=c.woodV.Count;
                c.woodV.Add(new WoodVtx{p=head,n=Vector3.up,c=new Color32(239,146,38,244)});
                // Five lobes, with a different lean for each flower.
                const int rim=10;
                for(int j=0;j<rim;j++)
                {
                    bool tip=j%2==0;
                    var outwards=Quaternion.Euler(0,360f*j/rim,0)*dir;
                    float tilt=Vector3.Dot(outwards,dir)*.025f;
                    var point=head+outwards*radius*(tip?1:.54f)+Vector3.up*(tilt+(tip ? .028f : .006f));
                    c.woodV.Add(new WoodVtx{p=point,n=(Vector3.up+outwards*.48f).normalized,c=petal});
                    c.woodI.Add(middle);c.woodI.Add(middle+1+j);c.woodI.Add(middle+1+(j+1)%rim);
                }
            }
        }

        // Paint and stone edging are baked into the same spatial meshes as the verges.
        static void Strip(CellBuilder c, Vector3 p, Vector3 length, Vector3 width, Color32 color)
        {
            var normal=Vector3.Cross(width,length).normalized;
            if(normal.y<0)normal=-normal;
            int start=c.woodV.Count;
            c.woodV.Add(new WoodVtx{p=p-length-width,n=normal,c=color});
            c.woodV.Add(new WoodVtx{p=p+length-width,n=normal,c=color});
            c.woodV.Add(new WoodVtx{p=p+length+width,n=normal,c=color});
            c.woodV.Add(new WoodVtx{p=p-length+width,n=normal,c=color});
            c.woodI.Add(start);c.woodI.Add(start+1);c.woodI.Add(start+2);
            c.woodI.Add(start);c.woodI.Add(start+2);c.woodI.Add(start+3);
        }

        static void CycleBay(CellBuilder c, Vector3 p)
        {
            var paint=new Color32(210,205,187,208);
            var pad=new Color32(172,147,127,140);
            p.y=.044f;
            Strip(c,p,Vector3.right*4.48f,Vector3.forward*1.14f,pad);
            p.y+=.006f;
            for(int side=-1;side<=1;side+=2)
                Strip(c,p+Vector3.forward*(side*1.04f),Vector3.right*4.36f,Vector3.forward*.036f,paint);
            for(int i=-3;i<=3;i++)
                Strip(c,p+Vector3.right*(i*1.45f),Vector3.forward*1.04f,Vector3.right*(Math.Abs(i)==3 ? .035f : .02f),paint);
        }

        // A solid shaded interior keeps cover opaque even at distant leaf mip levels.
        // The overlapping leaf cards share the existing atlas, wind and cell batches.
        static void Hedge(CellBuilder c, HedgeCover.Box box)
        {
            var p=box.center;
            var along=box.east?Vector3.right:Vector3.forward;
            var across=Vector3.Cross(along,Vector3.up);
            var length=along*HedgeCover.HalfLength;
            var width=across*HedgeCover.HalfWidth;
            var up=Vector3.up*HedgeCover.Height;
            var dark=new Color32(24,47,26,240);
            var light=new Color32(62,100,45,240);
            void Face(Vector3 foot,Vector3 span,Vector3 rise,Vector3 normal,Color32 bottom)
            {
                int i=c.woodV.Count;
                c.woodV.Add(new WoodVtx{p=foot-span,n=normal,c=bottom});
                c.woodV.Add(new WoodVtx{p=foot+span,n=normal,c=bottom});
                c.woodV.Add(new WoodVtx{p=foot+span+rise,n=normal,c=light});
                c.woodV.Add(new WoodVtx{p=foot-span+rise,n=normal,c=light});
                c.woodI.Add(i);c.woodI.Add(i+1);c.woodI.Add(i+2);
                c.woodI.Add(i);c.woodI.Add(i+2);c.woodI.Add(i+3);
            }
            Face(p+up+width,length,-width*2,Vector3.up,light);
            var bottom=TintCol(.48f,.57f,.46f,.01f);
            var top=TintCol(.88f,.97f,.77f,.24f);
            var center=p+up*.5f;
            for (int side=-1;side<=1;side+=2)
            {
                Face(p+width*side,length*side,up,across*side,dark);
                Face(p+length*side,-width*side,up,along*side,dark);
                AddLeafCard(c,center+length*(side*1.025f),across*.83f,up*.65f,center,UvShrub,side>0,bottom,top);
                for(int i=-2;i<=2;i++)
                {
                    var mid=center+along*(i*.72f);
                    var edge=mid+width*(side*1.1f);
                    AddLeafCard(c,edge,along*.93f,up*(.65f+.012f*((i+side)&3)),mid-across*side,UvShrub,i%2==0,bottom,top);
                    // Stagger the crown above the seams, with the roots inside the core.
                    var crown=mid+up*.35f+width*(side*.91f)-along*(i*.11f);
                    AddLeafCard(c,crown,along*.77f,across*(side*.19f)+Vector3.up*.54f,
                        mid,UvShrub,i%2==0,bottom,top);
                }
            }
        }

        // Slim ornamental trees in existing planters. Layered branches break up the silhouette.
        static void StreetTree(CellBuilder c, Vector3 p, Quaternion yaw, float h, int seed)
        {
            var bark = BarkCol(.1f);
            var white = LimeBarkCol(0);
            var fork = new Vector3(.09f, h*.57f, 0);
            AddTaperedTrunk(c,p,yaw,Vector3.zero,Vector3.up*1.05f,.135f,.118f,white,white,5);
            AddTaperedTrunk(c,p,yaw,Vector3.up*1.05f,fork,.118f,.066f,bark,bark,5);
            for (int side=-1;side<=1;side+=2)
                AddTaperedTrunk(c,p,yaw,fork*.68f,new Vector3(h*.16f*side,h*.65f,.12f),.073f,.023f,bark,bark,3);
            Vector3 center=p+Vector3.up*(.73f*h);
            bool ginkgo = IsGinkgoZone(p);
            Rect leafUv = (ginkgo || seed%7==0) ? UvMaple : UvBroad;
            var bot1 = ginkgo ? GoldCol(.74f,.54f,.16f,.13f) : TintCol(.47f,.58f,.52f,.13f);
            var top1 = ginkgo ? GoldCol(.98f,.78f,.22f,.72f) : TintCol(.89f,.98f,.77f,.72f);
            var bot2 = ginkgo ? GoldCol(.82f,.62f,.18f,.15f) : TintCol(.62f,.71f,.65f,.15f);
            var top2 = ginkgo ? GoldCol(1f,.84f,.25f,.85f) : TintCol(.96f,1,.91f,.85f);
            for (int k=0;k<3;k++) {
                var lateral=yaw*Quaternion.Euler(0,k*120,0)*Vector3.right;
                var branch=center+lateral*(h*.185f)-Vector3.up*((.10f+.025f*((seed+k)%4))*h);
                AddLeafCard(c,branch,Vector3.Cross(lateral,Vector3.up)*(.235f*h),Vector3.up*(.19f*h),center,
                    leafUv,k==0,bot1,top1);
                Vector3 span=yaw*Quaternion.Euler(0,k*60,0)*Vector3.right*(.355f*h);
                AddLeafCard(c,center,span,Vector3.up*(.32f*h),center,
                    leafUv,k%2==0,bot2,top2);
            }
            // Overhead umbrella cap card so top-down minimap, M big map and aerial views show a full leafy crown instead of spokes.
            for (int k=0;k<2;k++) {
                var capQ=yaw*Quaternion.Euler(k==0?64f:-64f,k*90f+25f,0);
                AddLeafCard(c,center+Vector3.up*(.06f*h),capQ*Vector3.right*(.31f*h),capQ*Vector3.up*(.29f*h),center,
                    leafUv,k==1,bot2,top2);
            }
        }

        // Folded, darkened edges give the lawn a shallow contact line. Use the existing turf texture.
        static void Turf(CellBuilder cell, Vector3 p, Vector3 length, Vector3 width)
        {
            int index = cell.woodV.Count;
            for (int i=0;i<4;i++)
            {
                bool outer = i==0 || i==3;
                Vector3 mid = p + width*(i<2?-1:1)*(outer?1:.68f);
                if (outer) mid.y -= .013f;
                var col = outer ? new Color32(51,83,46,175) : new Color32(106,148,83,175);
                cell.woodV.Add(new WoodVtx{p=mid-length, n=Vector3.up, c=col});
                cell.woodV.Add(new WoodVtx{p=mid+length, n=Vector3.up, c=col});
                if (i==0) continue;
                cell.woodI.Add(index);cell.woodI.Add(index+2);cell.woodI.Add(index+1);
                cell.woodI.Add(index+1);cell.woodI.Add(index+2);cell.woodI.Add(index+3);
                index+=2;
            }
        }

        // One small, mipmapped cutout shared by every clump. No per-frame generation.
        static Texture2D GrassMask()
        {
            const int w=192,h=64;
            var pixels=new Color32[w*h];
            var rng=new System.Random(43);
            float Rand() => (float)rng.NextDouble();
            for(int clump=0;clump<18;clump++){
                float center=24+Rand()*(w-48);
                float height=(.42f+Rand()*.58f)*(1-.48f*Mathf.Abs(2*center/w-1));
                for(int blade=0;blade<16;blade++){
                    float baseX=center+Rand()*12-6, bend=Rand()*49-24;
                    float length=height*(.39f+Rand()*.6f)*h;
                    float light=.58f+.42f*Rand();
                    Color32 color=new Color(.53f*light,.71f*light,.31f*light,1);
                    for(int y=0;y<length;y++){
                        float t=y/length;
                        float x=baseX+bend*t*(.32f+.68f*t);
                        float radius=1.55f-.95f*t;
                        for(int i=Mathf.Max(0,Mathf.CeilToInt(x-radius));i<w && i<=x+radius;i++)
                            pixels[y*w+i]=color;
                    }
                }
            }
            var mask=new Texture2D(w,h,TextureFormat.RGBA32,true,true){
                name="Roadside grass",wrapMode=TextureWrapMode.Clamp,filterMode=FilterMode.Trilinear
            };
            mask.SetPixels32(pixels);
            mask.Apply(true,true);
            return mask;
        }

        // Negative U selects grass in the shared leaf batch. Cards sink into turf beyond 24 m.
        static void Tuft(CellBuilder cell, Vector3 p, float height, float phase)
        {
            Vector3 up=Vector3.up*(height*.6f);
            Vector3 center=p+up-Vector3.up*.012f;
            for (int k=0;k<2;k++)
            {
                float a=phase+k*1.43f;
                Vector3 span=new Vector3(Mathf.Sin(a),0,Mathf.Cos(a))*(height*1.9f);
                AddLeafCard(cell,center,span,up,p-Vector3.up*.35f,new Rect(-1,0,.999f,1),
                    k==1,TintCol(.18f,.24f,.23f,0),TintCol(.82f,.91f,.68f,.36f));
            }
        }
    }
}
#endif
