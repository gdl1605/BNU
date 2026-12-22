using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace Bnu
{
    // Static geometry shared by the renderer, local simulation and authoritative rooms.
    internal sealed class HedgeCover
    {
        public const float Height = 1.82f, HalfLength = 1.95f, HalfWidth = .62f;
        public readonly struct Box
        {
            public readonly Vector3 center;
            public readonly bool east;
            public readonly float dx, dz;
            public Box(Vector3 p, bool east)
            {
                center = p;
                this.east = east;
                dx = east ? HalfLength : HalfWidth;
                dz = east ? HalfWidth : HalfLength;
            }
        }

        public static readonly HedgeCover Shared = new HedgeCover();
        public readonly List<Box> boxes = new List<Box>();
        readonly Dictionary<int,List<Box>> cells = new Dictionary<int,List<Box>>();
        static int Cell(float v) => (int)Math.Floor(v / 12);
        static int Key(int x,int z) => x + z * 1024;

        HedgeCover()
        {
#if MIDNIGHT_SERVER
            using var data = typeof(HedgeCover).Assembly.GetManifestResourceStream("BNUVerges.bytes");
#else
            using var data = new MemoryStream(Resources.Load<TextAsset>("BNUVerges").bytes, false);
#endif
            using var r = new BinaryReader(data);
            for (int i=0;i<2;i++) data.Seek(r.ReadInt32()*8,SeekOrigin.Current); // lamps, pits
            var bikes = Bike.Park();
            int count = r.ReadInt32();
            for (int i=0;i<count;i++)
            {
                var start = Campus.P(r.ReadSingle(),r.ReadSingle());
                var line = Campus.P(r.ReadSingle(),r.ReadSingle()) - start;
                bool east = Math.Abs(line.x)>Math.Abs(line.z);
                int steps = Mathf.CeilToInt(Math.Max(Math.Abs(line.x),Math.Abs(line.z))/4);
                // Stagger the two sides, leave the ends of the verge open at crossings.
                for (int j=2+i%4;j<steps-2;j+=5)
                    Place(new Box(start+line*((j+.5f)/steps),east),bikes);
            }
            foreach (int side in new[]{-1,1})
                foreach (int z in new[]{54,69,76})
                    Place(new Box(Campus.P(side*20.5f,z),false),bikes);
        }

        void Place(Box b, Bike[] bikes)
        {
            var p = b.center;
            foreach (var door in Campus.Doors) if ((p-door).sqrMagnitude<64) return;
            foreach (var start in Campus.Starts) if ((p-start).sqrMagnitude<49) return;
            foreach (var bike in bikes) if ((p-bike.pos).sqrMagnitude<25) return;
            for (int k=-2;k<=2;k++)
                if (CampusWalls.Solid(p.x+(b.east?k:0),p.z+(b.east?0:k),1.35f)) return;
            foreach (var other in boxes)
                if ((p-other.center).sqrMagnitude<64) return;
            boxes.Add(b);
            // Include a metre of clearance for body and pathfinding queries.
            for (int x=Cell(p.x-b.dx-1);x<=Cell(p.x+b.dx+1);x++)
            for (int z=Cell(p.z-b.dz-1);z<=Cell(p.z+b.dz+1);z++)
            {
                int key = Key(x,z);
                if (!cells.TryGetValue(key,out var bucket)) cells.Add(key,bucket=new List<Box>());
                bucket.Add(b);
            }
        }

        public bool Contains(Vector3 p,float pad)
        {
            if (cells.TryGetValue(Key(Cell(p.x),Cell(p.z)),out var bucket))
                foreach (var b in bucket)
                    if (Math.Abs(p.x-b.center.x)<=b.dx+pad && Math.Abs(p.z-b.center.z)<=b.dz+pad) return true;
            return false;
        }

        static bool Clip(float start,float delta,float extent,ref float enter,ref float exit)
        {
            if (Math.Abs(delta)<.000001f) return Math.Abs(start)<=extent;
            float t0=(-extent-start)/delta, t1=(extent-start)/delta;
            enter=Math.Max(enter,Math.Min(t0,t1));
            exit=Math.Min(exit,Math.Max(t0,t1));
            return enter<=exit;
        }

        // Segment vs box. Return nearest impact as a fraction, or >1 when clear.
        public float Hit(Vector3 a,Vector3 b,float pad=0)
        {
            var d=b-a;
            float first=2;
            for (int x=Cell(Math.Min(a.x,b.x));x<=Cell(Math.Max(a.x,b.x));x++)
            for (int z=Cell(Math.Min(a.z,b.z));z<=Cell(Math.Max(a.z,b.z));z++)
            {
                if (!cells.TryGetValue(Key(x,z),out var bucket)) continue;
                foreach (var box in bucket)
                {
                    float enter=0, exit=Math.Min(1,first);
                    if (Clip(a.x-box.center.x,d.x,box.dx+pad,ref enter,ref exit)
                        && Clip(a.z-box.center.z,d.z,box.dz+pad,ref enter,ref exit)
                        && Clip(a.y-Height*.5f,d.y,Height*.5f,ref enter,ref exit))
                        first=enter;
                }
            }
            return first;
        }
    }
}
