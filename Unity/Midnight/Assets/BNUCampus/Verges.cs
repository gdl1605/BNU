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
                if (avenue && i%3==0)
                    StreetTree(cell,p,yaw,5.2f + Rand()*2.2f,i);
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
                for (int j = 0; j < steps; j++)
                {
                    Vector3 p = start + along * (half * (2*j+1));
                    if (((j+3)%gate==0 && !HedgeCover.Shared.Contains(p,0)) || Reserved(p) || CampusWalls.Solid(p.x,p.z,1.35f)) continue;
                    var cell = At(p);
                    p.y = .058f;
                    Turf(cell,p,along*half,across*width);
                    for (int k = -1; k <= 1; k+=2)
                    {
                        var basePos = p + along*(k*half*.52f) + across*((Rand()-.5f)*width*1.36f);
                        float h=.15f+Rand()*.17f;
                        Tuft(cell,basePos,h,Rand()*6);
                        Tuft(cell,basePos+along*.42f,h*.72f,Rand()*6);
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
            // Existing lawns along the two walks beside the flagpole. Keep the central path clear.
            for (int side=-1;side<=1;side+=2)
            for (int j=0;j<62;j++)
            {
                if (j>=22 && j<=30) continue;
                Vector3 p = new Vector3(side*(20.9f-Rand()*.9f),.044f,49+j*.48f);
                Tuft(At(p),p,.17f+Rand()*.17f,Rand()*6);
                if (j%12<6) AddShrub(At(p),p,Quaternion.Euler(0,j*30,0),.54f+Rand()*.28f,true,.09f,(uint)j);
            }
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

        // Slim ornamental trees in existing planters. Two trunk sections and three crown cards.
        static void StreetTree(CellBuilder c, Vector3 p, Quaternion yaw, float h, int seed)
        {
            var bark = BarkCol(.1f);
            var white = LimeBarkCol(0);
            var fork = new Vector3(.09f, h*.57f, 0);
            AddTaperedTrunk(c,p,yaw,Vector3.zero,Vector3.up*1.05f,.135f,.118f,white,white,5);
            AddTaperedTrunk(c,p,yaw,Vector3.up*1.05f,fork,.118f,.066f,bark,bark,5);
            for (int side=-1;side<=1;side+=2)
                AddTaperedTrunk(c,p,yaw,fork*.68f,new Vector3(h*.16f*side,h*.65f,.12f),.073f,.023f,bark,bark,3);
            Vector3 center=p+Vector3.up*(.71f*h);
            for (int k=0;k<3;k++) {
                Vector3 span=yaw*Quaternion.Euler(0,k*60,0)*Vector3.right*(.31f*h);
                AddLeafCard(c,center,span,Vector3.up*(.34f*h),center,
                    seed%7==0?UvMaple:UvBroad,k%2==0,TintCol(.62f,.71f,.65f,.15f),TintCol(.96f,1,.91f,.85f));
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
                if (outer) mid.y -= .019f;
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
