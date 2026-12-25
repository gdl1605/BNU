#if !MIDNIGHT_SERVER
using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.Rendering;

namespace Bnu
{
    // Builds spatially chunked realistic campus trees & shrubs at the exact GitHub campus/v2 coordinates:
    // - 3D solid limewashed + rough-bark trunks & scaffold limbs (rendered with exteriorMat)
    // - Multi-card volumetric alpha-cutout leaf canopies baked directly from GitHub trees.glb & hedge.glb
    static partial class CampusFoliage
    {
        const int Magic = 0x46554E42; // "BNUF"

        struct WoodVtx
        {
            public Vector3 p, n;
            public Color32 c;
        }

        struct LeafVtx
        {
            public Vector3 p, n;
            public Vector2 uv;
            public Color32 c;
        }

        sealed class CellBuilder
        {
            public readonly List<WoodVtx> woodV = new List<WoodVtx>(1024);
            public readonly List<int> woodI = new List<int>(2048);
            public readonly List<LeafVtx> leafV = new List<LeafVtx>(1024);
            public readonly List<int> leafI = new List<int>(1536);
        }

        // Atlas cells (2x2 of 512x512 in BNUFoliageAtlas.png, Unity UV bottom-left origin)
        // Inset slightly by 0.003 to prevent bilinear bleed across adjacent cells
        static readonly Rect UvBroad = new Rect(0.003f, 0.503f, 0.494f, 0.494f);
        static readonly Rect UvMaple = new Rect(0.503f, 0.503f, 0.494f, 0.494f);
        static readonly Rect UvCedar = new Rect(0.003f, 0.003f, 0.494f, 0.494f);
        static readonly Rect UvShrub = new Rect(0.503f, 0.003f, 0.494f, 0.494f);

        static int CellKey(float x, float z) => Mathf.FloorToInt((x+800)/160)*32 + Mathf.FloorToInt((z+120)/160);

        public static void Build(Transform root, Material exteriorMat, List<UnityEngine.Object> assets, Bike[] bikes)
        {
            var asset = Resources.Load<TextAsset>("BNUFoliage");
            if (!asset || asset.bytes == null || asset.bytes.Length < 8) return;

            var atlasTex = Resources.Load<Texture2D>("BNUFoliageAtlas");
            var leafShader = Resources.Load<Shader>("BNUFoliage");
            Material leafMat = null;
            if (atlasTex && leafShader)
            {
                atlasTex.wrapMode = TextureWrapMode.Clamp;
                atlasTex.anisoLevel = 4;
                leafMat = new Material(leafShader);
                leafMat.SetTexture("_MainTex", atlasTex);
                leafMat.SetFloat("_Cutoff", 0.40f);
                var grass=GrassMask();
                leafMat.SetTexture("_GrassMask",grass);
                assets.Add(grass);
                assets.Add(leafMat);
            }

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

                    int key = CellKey(x,z);
                    if (!cells.TryGetValue(key, out var cb)) cells[key] = cb = new CellBuilder();

                    uint h = (uint)(i * 2654435761u ^ 0x9E3779B9u);
                    float jitter = ((h & 255) / 255f - 0.5f) * 0.16f;
                    var pos = new Vector3(x, y, z);
                    var rot = Quaternion.Euler(0, yaw, 0);

                    if (kind == 4) AddShrub(cb, pos, rot, sc, false, jitter, h);
                    else if (kind == 5) AddShrub(cb, pos, rot, sc, true, jitter, h);
                    else if (kind == 2 || kind == 3) AddConifer(cb, pos, rot, sc, kind == 3, jitter, h);
                    else AddBroadTree(cb, pos, rot, sc, kind == 1, jitter, h);
                }
            }

            PlantRoads(cells,bikes);
            var foliageRoot = new GameObject("Campus Foliage");
            foliageRoot.transform.SetParent(root, false);
            int cellIdx = 0;
            foreach (var kv in cells)
            {
                var cb = kv.Value;
                if (cb.woodV.Count > 0 && cb.woodI.Count > 0)
                {
                    var m = new Mesh { name = "FoliageTrunk " + cellIdx };
                    if (cb.woodV.Count > 65000) m.indexFormat = IndexFormat.UInt32;
                    int n = cb.woodV.Count;
                    var vp = new Vector3[n]; var vn = new Vector3[n]; var vc = new Color32[n];
                    for (int i = 0; i < n; i++) { vp[i] = cb.woodV[i].p; vn[i] = cb.woodV[i].n; vc[i] = cb.woodV[i].c; }
                    m.vertices = vp; m.normals = vn; m.colors32 = vc;
                    m.SetTriangles(cb.woodI, 0, true);
                    m.UploadMeshData(true);
                    assets.Add(m);

                    var go = new GameObject(m.name);
                    go.transform.SetParent(foliageRoot.transform, false);
                    go.AddComponent<MeshFilter>().sharedMesh = m;
                    var mr = go.AddComponent<MeshRenderer>();
                    mr.sharedMaterial = exteriorMat;
                    mr.shadowCastingMode = ShadowCastingMode.On;
                }

                if (leafMat && cb.leafV.Count > 0 && cb.leafI.Count > 0)
                {
                    var m = new Mesh { name = "FoliageLeaves " + cellIdx };
                    if (cb.leafV.Count > 65000) m.indexFormat = IndexFormat.UInt32;
                    int n = cb.leafV.Count;
                    var vp = new Vector3[n]; var vn = new Vector3[n]; var vu = new Vector2[n]; var vc = new Color32[n];
                    for (int i = 0; i < n; i++) { vp[i] = cb.leafV[i].p; vn[i] = cb.leafV[i].n; vu[i] = cb.leafV[i].uv; vc[i] = cb.leafV[i].c; }
                    m.vertices = vp; m.normals = vn; m.uv = vu; m.colors32 = vc;
                    m.SetTriangles(cb.leafI, 0, true);
                    m.UploadMeshData(true);
                    assets.Add(m);

                    var go = new GameObject(m.name);
                    go.transform.SetParent(foliageRoot.transform, false);
                    go.AddComponent<MeshFilter>().sharedMesh = m;
                    var mr = go.AddComponent<MeshRenderer>();
                    mr.sharedMaterial = leafMat;
                    mr.shadowCastingMode = ShadowCastingMode.On;
                }
                cellIdx++;
            }
        }

        static Color32 BarkCol(float tint)
        {
            return new Color32(
                (byte)Mathf.Clamp(Mathf.RoundToInt((0.28f + tint * 0.06f) * 255f), 32, 130),
                (byte)Mathf.Clamp(Mathf.RoundToInt((0.21f + tint * 0.05f) * 255f), 24, 110),
                (byte)Mathf.Clamp(Mathf.RoundToInt((0.16f + tint * 0.04f) * 255f), 18, 90),
                12); // Tag 12 = rough bark
        }

        // Authentic BNU campus limewashed lower trunk (防虫涂白树干)
        static Color32 LimeBarkCol(float tint)
        {
            return new Color32(
                (byte)Mathf.Clamp(Mathf.RoundToInt((0.62f + tint * 0.05f) * 255f), 130, 195),
                (byte)Mathf.Clamp(Mathf.RoundToInt((0.60f + tint * 0.05f) * 255f), 125, 190),
                (byte)Mathf.Clamp(Mathf.RoundToInt((0.56f + tint * 0.04f) * 255f), 115, 180),
                16); // Tag 16 = matte limewash
        }

        static Color32 TintCol(float r, float g, float b, float windWeight)
        {
            return new Color32(
                (byte)Mathf.Clamp(Mathf.RoundToInt(r * 255f), 140, 255),
                (byte)Mathf.Clamp(Mathf.RoundToInt(g * 255f), 140, 255),
                (byte)Mathf.Clamp(Mathf.RoundToInt(b * 255f), 140, 255),
                (byte)Mathf.Clamp(Mathf.RoundToInt(windWeight * 255f), 0, 255));
        }

        static void AddTaperedTrunk(CellBuilder cb, Vector3 origin, Quaternion rot, Vector3 baseOff, Vector3 topOff, float r0, float r1, Color32 c0, Color32 c1, int sides = 7)
        {
            int start = cb.woodV.Count;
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
                cb.woodV.Add(new WoodVtx { p = p0 + dir * r0, n = dir, c = c0 });
                cb.woodV.Add(new WoodVtx { p = p1 + dir * r1, n = dir, c = c1 });
            }
            for (int i = 0; i < sides; i++)
            {
                int i0 = start + i * 2;
                int i1 = start + ((i + 1) % sides) * 2;
                cb.woodI.Add(i0); cb.woodI.Add(i0 + 1); cb.woodI.Add(i1 + 1);
                cb.woodI.Add(i0); cb.woodI.Add(i1 + 1); cb.woodI.Add(i1);
            }
        }

        // Adds one textured leaf card with smooth spherical normals radiating from canopyCenter
        static void AddLeafCard(CellBuilder cb, Vector3 center, Vector3 right, Vector3 up, Vector3 canopyCenter, Rect uv, bool flipU, Color32 cBot, Color32 cTop)
        {
            int start = cb.leafV.Count;
            Vector3 p0 = center - right - up;
            Vector3 p1 = center + right - up;
            Vector3 p2 = center + right + up;
            Vector3 p3 = center - right + up;

            Vector3 N(Vector3 p)
            {
                Vector3 d = (p - canopyCenter).normalized;
                return Vector3.Lerp(d, Vector3.up, 0.32f).normalized;
            }

            float u0 = flipU ? uv.xMax : uv.xMin;
            float u1 = flipU ? uv.xMin : uv.xMax;
            cb.leafV.Add(new LeafVtx { p = p0, n = N(p0), uv = new Vector2(u0, uv.yMin), c = cBot });
            cb.leafV.Add(new LeafVtx { p = p1, n = N(p1), uv = new Vector2(u1, uv.yMin), c = cBot });
            cb.leafV.Add(new LeafVtx { p = p2, n = N(p2), uv = new Vector2(u1, uv.yMax), c = cTop });
            cb.leafV.Add(new LeafVtx { p = p3, n = N(p3), uv = new Vector2(u0, uv.yMax), c = cTop });

            cb.leafI.Add(start); cb.leafI.Add(start + 1); cb.leafI.Add(start + 2);
            cb.leafI.Add(start); cb.leafI.Add(start + 2); cb.leafI.Add(start + 3);
        }

        static bool IsGinkgoZone(Vector3 p)
        {
            // Twin Stadium central lane & perimeter ginkgo rows (03-Ginkgo.jpg, 05-Tracks.jpg)
            if (p.x >= -624f && p.x <= -356f && p.z >= 262f && p.z <= 476f) return true;
            // 晨曦路 / 邱季端体育馆北侧银杏大道 (F/03 real photo & BNU.mp4 00:16)
            if (p.x >= -620f && p.x <= -198f && p.z >= 196f && p.z <= 216f) return true;
            // 教七楼南侧至牡丹园东侧银杏林带 (01-Main-Hall.jpg, 13-Garden.jpg)
            if (p.x >= -166f && p.x <= -58f && p.z >= 166f && p.z <= 252f) return true;
            return false;
        }

        static Color32 GoldCol(float r, float g, float b, float windWeight)
        {
            return new Color32(
                (byte)Mathf.Clamp(Mathf.RoundToInt(r * 255f), 40, 255),
                (byte)Mathf.Clamp(Mathf.RoundToInt(g * 255f), 40, 255),
                (byte)Mathf.Clamp(Mathf.RoundToInt(b * 255f), 20, 255),
                (byte)Mathf.Clamp(Mathf.RoundToInt(windWeight * 255f), 0, 255));
        }

        static void AddBroadTree(CellBuilder cb, Vector3 pos, Quaternion rot, float sc, bool maple, float jitter, uint h)
        {
            bool ginkgo = IsGinkgoZone(pos) || (maple && ((h & 3) != 0));
            float H = (maple ? 9.6f : 10.8f) * sc;
            float rTrunk = Mathf.Clamp(0.28f * sc, 0.16f, 0.38f);
            float limeH = Mathf.Min(1.18f, H * 0.20f);
            float splitH = H * (maple ? 0.30f : 0.39f);
            var bark = BarkCol(jitter);
            var lime = LimeBarkCol(jitter);

            // Solid 3D lower limewashed trunk + upper bark trunk
            AddTaperedTrunk(cb, pos, rot, new Vector3(0, -0.15f, 0), new Vector3(0, limeH, 0), rTrunk * 1.12f, rTrunk * 0.94f, lime, lime, 7);
            AddTaperedTrunk(cb, pos, rot, new Vector3(0, limeH, 0), new Vector3(0, splitH, 0), rTrunk * 0.94f, rTrunk * 0.64f, bark, bark, 7);

            // 3 forked scaffold limbs supporting the leafy crown
            for (int b = 0; b < 3; b++)
            {
                float a = b * 2.0944f + (h & 7) * 0.35f;
                Vector3 top = new Vector3(Mathf.Cos(a) * H * 0.19f, H * (maple ? 0.56f : 0.64f), Mathf.Sin(a) * H * 0.19f);
                AddTaperedTrunk(cb, pos, rot, new Vector3(0, splitH * 0.90f, 0), top, rTrunk * 0.50f, rTrunk * 0.16f, bark, bark, 5);
            }

            // Volumetric multi-card textured crown (3 intersecting vertical planes + 2 tilted canopy caps)
            float crownBot = H * (maple ? 0.25f : 0.34f);
            float crownTop = H * 1.04f;
            float crownH = crownTop - crownBot;
            float halfH = crownH * 0.5f;
            float halfW = halfH * (maple ? 0.96f : 1.08f);
            Vector3 cCenter = pos + new Vector3(0, crownBot + halfH, 0);

            float t = 0.92f + jitter * 0.7f;
            Color32 cBot = ginkgo
                ? GoldCol(t * 0.88f, t * 0.66f, t * 0.19f, 0.35f)
                : TintCol(t * 0.88f, t * 0.90f, t * 0.88f, 0.35f);
            Color32 cTop = ginkgo
                ? GoldCol(Mathf.Min(1f, t * 1.05f), t * 0.84f, t * 0.24f, 1.0f)
                : TintCol(t, t * 1.02f, t, 1.0f);
            Rect uv = (maple || ginkgo) ? UvMaple : UvBroad;

            for (int k = 0; k < 3; k++)
            {
                Quaternion q = rot * Quaternion.Euler(0, k * 60f, 0);
                AddLeafCard(cb, cCenter, q * Vector3.right * halfW, Vector3.up * halfH, cCenter, uv, (k & 1) == 1, cBot, cTop);
            }
            // Two gently tilted crown umbrella planes so looking up or down feels dense and volumetric
            for (int k = 0; k < 2; k++)
            {
                Quaternion q = rot * Quaternion.Euler(k == 0 ? 58f : -58f, k * 90f + 30f, 0);
                Vector3 capPos = cCenter + Vector3.up * (halfH * 0.18f);
                AddLeafCard(cb, capPos, q * Vector3.right * (halfW * 0.88f), q * Vector3.up * (halfW * 0.82f), cCenter, uv, k == 1, cBot, cTop);
            }
        }

        static void AddConifer(CellBuilder cb, Vector3 pos, Quaternion rot, float sc, bool cedar, float jitter, uint h)
        {
            float H = (cedar ? 11.4f : 10.2f) * sc;
            float rTrunk = Mathf.Clamp(0.27f * sc, 0.16f, 0.36f);
            float limeH = Mathf.Min(1.10f, H * 0.16f);
            var bark = BarkCol(jitter - 0.04f);
            var lime = LimeBarkCol(jitter);

            // Tall straight conifer trunk with limewashed base
            AddTaperedTrunk(cb, pos, rot, new Vector3(0, -0.15f, 0), new Vector3(0, limeH, 0), rTrunk * 1.12f, rTrunk * 0.95f, lime, lime, 7);
            AddTaperedTrunk(cb, pos, rot, new Vector3(0, limeH, 0), new Vector3(0, H * 0.82f, 0), rTrunk * 0.95f, rTrunk * 0.14f, bark, bark, 7);

            float crownBot = H * (cedar ? 0.08f : 0.16f);
            float crownTop = H * 1.04f;
            float halfH = (crownTop - crownBot) * 0.5f;
            float halfW = halfH * (cedar ? 0.86f : 0.72f);
            Vector3 cCenter = pos + new Vector3(0, crownBot + halfH, 0);

            float t = 0.90f + jitter * 0.6f;
            Color32 cBot = TintCol(t * (cedar ? 0.86f : 0.82f), t * (cedar ? 0.92f : 0.88f), t * (cedar ? 0.92f : 0.84f), 0.25f);
            Color32 cTop = TintCol(t * (cedar ? 0.96f : 0.92f), t * 1.02f, t * (cedar ? 1.02f : 0.92f), 0.95f);

            for (int k = 0; k < 3; k++)
            {
                Quaternion q = rot * Quaternion.Euler(0, k * 60f, 0);
                AddLeafCard(cb, cCenter, q * Vector3.right * halfW, Vector3.up * halfH, cCenter, UvCedar, (k & 1) == 1, cBot, cTop);
            }
            // Lower bough skirt cards so walking under conifers feels volumetric
            for (int k = 0; k < 2; k++)
            {
                Quaternion q = rot * Quaternion.Euler(k == 0 ? 66f : -66f, k * 90f + 15f, 0);
                Vector3 skirtPos = pos + new Vector3(0, H * 0.34f, 0);
                AddLeafCard(cb, skirtPos, q * Vector3.right * (halfW * 0.82f), q * Vector3.up * (halfW * 0.78f), cCenter, UvCedar, k == 1, cBot, cTop);
            }
        }

        static void AddShrub(CellBuilder cb, Vector3 pos, Quaternion rot, float sc, bool hedge, float jitter, uint h)
        {
            float H = (hedge ? 1.25f : 1.48f) * sc;
            float halfH = H * 0.5f;
            float halfW = halfH * (hedge ? 1.38f : 1.52f);
            Vector3 cCenter = pos + new Vector3(0, halfH - 0.04f, 0);

            float t = (hedge ? 0.86f : 0.92f) + jitter * 0.65f;
            Color32 cBot = TintCol(t * 0.84f, t * 0.88f, t * 0.84f, 0.05f);
            Color32 cTop = TintCol(t, t * 1.03f, t * 0.98f, 0.45f);

            for (int k = 0; k < 3; k++)
            {
                Quaternion q = rot * Quaternion.Euler(0, k * 60f, 0);
                AddLeafCard(cb, cCenter, q * Vector3.right * halfW, Vector3.up * halfH, cCenter, UvShrub, (k & 1) == 1, cBot, cTop);
            }
            // Top cap card so looking down at hedges/shrubs shows lush leaves instead of an X seam
            Quaternion topQ = rot * Quaternion.Euler(74f, (h & 7) * 45f, 0);
            Vector3 capPos = pos + new Vector3(0, H * 0.62f, 0);
            AddLeafCard(cb, capPos, topQ * Vector3.right * (halfW * 0.84f), topQ * Vector3.up * (halfW * 0.76f), cCenter, UvShrub, false, cBot, cTop);
        }
    }
}
#endif
