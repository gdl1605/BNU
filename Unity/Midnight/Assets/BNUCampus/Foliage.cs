#if !MIDNIGHT_SERVER
using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.Rendering;

namespace Bnu
{
    // Builds spatially chunked, vertex-colored organic trees & hedges at the exact real-world
    // coordinates extracted from GitHub campus/v2 (canopy.glb, trees.glb, hedge.glb).
    static class CampusFoliage
    {
        const int Magic = 0x46554E42; // "BNUF"

        struct Vtx
        {
            public Vector3 p, n;
            public Color32 c;
        }

        sealed class CellBuilder
        {
            public readonly List<Vtx> verts = new List<Vtx>(4096);
            public readonly List<int> inds = new List<int>(8192);
        }

        public static void Build(Transform root, Material exteriorMat, List<UnityEngine.Object> assets)
        {
            var asset = Resources.Load<TextAsset>("BNUFoliage");
            if (!asset || asset.bytes == null || asset.bytes.Length < 8) return;

            var cells = new Dictionary<int, CellBuilder>();
            using (var ms = new MemoryStream(asset.bytes, false))
            using (var br = new BinaryReader(ms))
            {
                if (br.ReadInt32() != Magic) return;
                int count = br.ReadInt32();
                for (int i = 0; i < count; i++)
                {
                    byte kind = br.ReadByte();
                    br.ReadBytes(3);
                    float x = br.ReadSingle(), y = br.ReadSingle(), z = br.ReadSingle();
                    float yaw = br.ReadSingle(), sc = br.ReadSingle();

                    int cx = Mathf.FloorToInt((x + 800f) / 160f);
                    int cz = Mathf.FloorToInt((z + 120f) / 160f);
                    int key = cx * 32 + cz;
                    if (!cells.TryGetValue(key, out var cb)) cells[key] = cb = new CellBuilder();

                    uint h = (uint)(i * 2654435761u ^ 0x9E3779B9u);
                    float jitter = ((h & 255) / 255f - 0.5f) * 0.14f;
                    var pos = new Vector3(x, y, z);
                    var rot = Quaternion.Euler(0, yaw, 0);

                    if (kind == 4) AddShrub(cb, pos, rot, sc, jitter, h);
                    else if (kind == 5) AddHedge(cb, pos, rot, sc, jitter);
                    else if (kind == 2 || kind == 3) AddConifer(cb, pos, rot, sc, kind == 3, jitter, h);
                    else AddBroadTree(cb, pos, rot, sc, kind == 1, jitter, h);
                }
            }

            var foliageRoot = new GameObject("Campus Foliage");
            foliageRoot.transform.SetParent(root, false);
            int cellIdx = 0;
            foreach (var kv in cells)
            {
                var cb = kv.Value;
                if (cb.verts.Count == 0 || cb.inds.Count == 0) continue;
                var m = new Mesh { name = "FoliageCell " + cellIdx++ };
                if (cb.verts.Count > 65000) m.indexFormat = IndexFormat.UInt32;
                var vPos = new Vector3[cb.verts.Count];
                var vNor = new Vector3[cb.verts.Count];
                var vCol = new Color32[cb.verts.Count];
                for (int i = 0; i < cb.verts.Count; i++)
                {
                    vPos[i] = cb.verts[i].p;
                    vNor[i] = cb.verts[i].n;
                    vCol[i] = cb.verts[i].c;
                }
                m.vertices = vPos;
                m.normals = vNor;
                m.colors32 = vCol;
                m.SetTriangles(cb.inds, 0, true);
                m.UploadMeshData(true);
                assets.Add(m);

                var go = new GameObject(m.name);
                go.transform.SetParent(foliageRoot.transform, false);
                go.AddComponent<MeshFilter>().sharedMesh = m;
                var mr = go.AddComponent<MeshRenderer>();
                mr.sharedMaterial = exteriorMat;
                mr.shadowCastingMode = ShadowCastingMode.On;
            }
        }

        static Color32 LeafCol(float r, float g, float b, float delta)
        {
            return new Color32(
                (byte)Mathf.Clamp(Mathf.RoundToInt((r + delta * 0.5f) * 255f), 12, 240),
                (byte)Mathf.Clamp(Mathf.RoundToInt((g + delta) * 255f), 20, 240),
                (byte)Mathf.Clamp(Mathf.RoundToInt((b + delta * 0.35f) * 255f), 10, 220),
                240); // Tag 240 = botanical foliage wrap shading
        }

        static Color32 BarkCol(float tint)
        {
            return new Color32(
                (byte)Mathf.Clamp(Mathf.RoundToInt((0.30f + tint * 0.08f) * 255f), 30, 140),
                (byte)Mathf.Clamp(Mathf.RoundToInt((0.23f + tint * 0.06f) * 255f), 24, 115),
                (byte)Mathf.Clamp(Mathf.RoundToInt((0.17f + tint * 0.04f) * 255f), 18, 90),
                12); // Tag 12 = rough bark
        }

        static void AddTaperedTrunk(CellBuilder cb, Vector3 origin, Quaternion rot, Vector3 baseOff, Vector3 topOff, float r0, float r1, Color32 col, int sides = 6)
        {
            int start = cb.verts.Count;
            Vector3 p0 = origin + rot * baseOff;
            Vector3 p1 = origin + rot * topOff;
            Vector3 up = (p1 - p0).normalized;
            Vector3 refV = Mathf.Abs(up.y) < 0.9f ? Vector3.up : Vector3.right;
            Vector3 ax = Vector3.Cross(up, refV).normalized;
            Vector3 az = Vector3.Cross(ax, up).normalized;

            for (int i = 0; i < sides; i++)
            {
                float a = i * (Mathf.PI * 2f / sides);
                Vector3 dir = ax * Mathf.Cos(a) + az * Mathf.Sin(a);
                cb.verts.Add(new Vtx { p = p0 + dir * r0, n = dir, c = col });
                cb.verts.Add(new Vtx { p = p1 + dir * r1, n = dir, c = col });
            }
            for (int i = 0; i < sides; i++)
            {
                int i0 = start + i * 2;
                int i1 = start + ((i + 1) % sides) * 2;
                cb.inds.Add(i0); cb.inds.Add(i0 + 1); cb.inds.Add(i1 + 1);
                cb.inds.Add(i0); cb.inds.Add(i1 + 1); cb.inds.Add(i1);
            }
        }

        // Low-poly organic faceted canopy puff (icosahedron-like 12-vertex sphere deformed by scale + wobble)
        static readonly Vector3[] IcoVerts = BuildIcoVerts();
        static readonly int[] IcoTris = {
            0,11,5, 0,5,1, 0,1,7, 0,7,10, 0,10,11,
            1,5,9, 5,11,4, 11,10,2, 10,7,6, 7,1,8,
            3,9,4, 3,4,2, 3,2,6, 3,6,8, 3,8,9,
            4,9,5, 2,4,11, 6,2,10, 8,6,7, 9,8,1
        };
        static Vector3[] BuildIcoVerts()
        {
            float t = (1f + Mathf.Sqrt(5f)) * 0.5f;
            Vector3[] raw = {
                new Vector3(-1, t, 0), new Vector3(1, t, 0), new Vector3(-1, -t, 0), new Vector3(1, -t, 0),
                new Vector3(0, -1, t), new Vector3(0, 1, t), new Vector3(0, -1, -t), new Vector3(0, 1, -t),
                new Vector3(t, 0, -1), new Vector3(t, 0, 1), new Vector3(-t, 0, -1), new Vector3(-t, 0, 1)
            };
            for (int i = 0; i < raw.Length; i++) raw[i] = raw[i].normalized;
            return raw;
        }

        static void AddFoliageBlob(CellBuilder cb, Vector3 center, Vector3 radii, Color32 bottomCol, Color32 topCol, uint seed)
        {
            int start = cb.verts.Count;
            for (int i = 0; i < IcoVerts.Length; i++)
            {
                Vector3 d = IcoVerts[i];
                float wob = 0.88f + (((seed >> (i % 16)) & 7) / 7f) * 0.24f;
                Vector3 p = center + new Vector3(d.x * radii.x * wob, d.y * radii.y * wob, d.z * radii.z * wob);
                float t = Mathf.Clamp01(d.y * 0.5f + 0.55f);
                Color32 c = Color32.Lerp(bottomCol, topCol, t);
                c.a = 240;
                cb.verts.Add(new Vtx { p = p, n = Vector3.Lerp(d, Vector3.up, 0.25f).normalized, c = c });
            }
            for (int i = 0; i < IcoTris.Length; i++) cb.inds.Add(start + IcoTris[i]);
        }

        static void AddBroadTree(CellBuilder cb, Vector3 pos, Quaternion rot, float sc, bool maple, float jitter, uint h)
        {
            float H = 9.2f * sc;
            float rTrunk = 0.28f * sc;
            var bark = BarkCol(jitter);
            AddTaperedTrunk(cb, pos, rot, Vector3.zero, new Vector3(0, H * 0.44f, 0), rTrunk, rTrunk * 0.58f, bark, 6);
            // 3 forked upper limbs
            for (int b = 0; b < 3; b++)
            {
                float a = b * 2.094f + (h & 7) * 0.3f;
                Vector3 top = new Vector3(Mathf.Cos(a) * H * 0.22f, H * 0.66f, Mathf.Sin(a) * H * 0.22f);
                AddTaperedTrunk(cb, pos, rot, new Vector3(0, H * 0.36f, 0), top, rTrunk * 0.55f, rTrunk * 0.22f, bark, 5);
            }

            Color32 lo = maple ? LeafCol(0.36f, 0.39f, 0.14f, jitter) : LeafCol(0.18f, 0.36f, 0.14f, jitter);
            Color32 hi = maple ? LeafCol(0.56f, 0.48f, 0.17f, jitter) : LeafCol(0.32f, 0.52f, 0.20f, jitter);
            // Multi-cluster natural crown (7 overlapping organic blobs)
            AddFoliageBlob(cb, pos + rot * new Vector3(0, H * 0.78f, 0), new Vector3(H * 0.30f, H * 0.24f, H * 0.30f), lo, hi, h);
            for (int k = 0; k < 5; k++)
            {
                float a = k * 1.2566f + (h & 15) * 0.2f;
                float dist = H * (0.24f + ((k % 2) * 0.06f));
                float yOff = H * (0.58f + (k % 2) * 0.10f);
                Vector3 c = pos + rot * new Vector3(Mathf.Cos(a) * dist, yOff, Mathf.Sin(a) * dist);
                AddFoliageBlob(cb, c, new Vector3(H * 0.24f, H * 0.19f, H * 0.24f), lo, hi, h + (uint)(k * 31));
            }
        }

        static void AddConifer(CellBuilder cb, Vector3 pos, Quaternion rot, float sc, bool cedar, float jitter, uint h)
        {
            float H = (cedar ? 10.5f : 9.0f) * sc;
            var bark = BarkCol(jitter - 0.04f);
            AddTaperedTrunk(cb, pos, rot, Vector3.zero, new Vector3(0, H * 0.72f, 0), 0.26f * sc, 0.08f * sc, bark, 6);
            Color32 lo = cedar ? LeafCol(0.11f, 0.27f, 0.16f, jitter) : LeafCol(0.14f, 0.31f, 0.15f, jitter);
            Color32 hi = cedar ? LeafCol(0.20f, 0.41f, 0.25f, jitter) : LeafCol(0.24f, 0.45f, 0.20f, jitter);
            // 4 tiered conifer layers
            for (int tier = 0; tier < 4; tier++)
            {
                float t = tier / 3f;
                float y = H * (0.32f + t * 0.56f);
                float rad = H * Mathf.Lerp(0.32f, 0.11f, t);
                AddFoliageBlob(cb, pos + new Vector3(0, y, 0), new Vector3(rad, H * 0.15f, rad), lo, hi, h + (uint)(tier * 53));
            }
        }

        static void AddShrub(CellBuilder cb, Vector3 pos, Quaternion rot, float sc, float jitter, uint h)
        {
            float s = 1.25f * sc;
            Color32 lo = LeafCol(0.16f, 0.33f, 0.13f, jitter);
            Color32 hi = LeafCol(0.30f, 0.50f, 0.19f, jitter);
            AddFoliageBlob(cb, pos + new Vector3(0, s * 0.48f, 0), new Vector3(s * 0.78f, s * 0.54f, s * 0.78f), lo, hi, h);
        }

        static void AddHedge(CellBuilder cb, Vector3 pos, Quaternion rot, float sc, float jitter)
        {
            float w = 1.15f * sc, h = 1.0f * sc, l = 1.15f * sc;
            Color32 lo = LeafCol(0.15f, 0.32f, 0.13f, jitter);
            Color32 hi = LeafCol(0.28f, 0.48f, 0.18f, jitter);
            AddFoliageBlob(cb, pos + new Vector3(0, h * 0.5f, 0), new Vector3(w * 0.65f, h * 0.55f, l * 0.65f), lo, hi, 7);
        }
    }
}
#endif
