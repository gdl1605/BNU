#if !MIDNIGHT_SERVER
using UnityEngine;
using System.Collections.Generic;

namespace Bnu
{
    public enum ActorRole { Monitor, Assistant, Teacher, Student, Warden, Beast, PlayerAlly, PlayerEnemy }

    public struct RigJoints
    {
        public Transform leftLeg, rightLeg, kneeL, kneeR, leftArm, rightArm, elbowL, elbowR, torso, head, tail;
    }

    static class CharacterRig
    {
        // PUBG-inspired grounded military / tactical palette (realistic desaturated cloth, matte olive, charcoal, coyote tan)
        static readonly Color Skin = new Color(.84f, .67f, .54f);
        static readonly Color SkinShade = new Color(.74f, .56f, .44f);
        static readonly Color HairDark = new Color(.10f, .09f, .11f);
        static readonly Color HairBrown = new Color(.22f, .16f, .12f);
        static readonly Color ShirtWhite = new Color(.88f, .88f, .86f);
        static readonly Color TacticalBlack = new Color(.13f, .14f, .16f);
        static readonly Color Gunmetal = new Color(.22f, .24f, .27f);
        static readonly Color SteelVisor = new Color(.29f, .31f, .33f);
        static readonly Color OliveDrab = new Color(.26f, .30f, .22f);
        static readonly Color OliveDark = new Color(.19f, .22f, .17f);
        static readonly Color CoyoteTan = new Color(.56f, .48f, .36f);
        static readonly Color KhakiLight = new Color(.64f, .57f, .45f);
        static readonly Color NavyTac = new Color(.16f, .21f, .30f);
        static readonly Color CargoSlate = new Color(.23f, .25f, .27f);
        static readonly Color LeatherDark = new Color(.17f, .13f, .11f);
        static readonly Color PubgAmber = new Color(.94f, .67f, .06f);
        static readonly Color ArmbandRed = new Color(.84f, .15f, .14f);
        static readonly Color GlassTint = new Color(.08f, .10f, .13f);
        static readonly Color GloveMatte = new Color(.16f, .16f, .17f);

        // Cached smoothly sculpted procedural meshes (shared across all characters for crisp silhouettes & fast WebGL batching)
        static Mesh torsoMesh, vestMesh, headMesh, helmetMesh, visorMesh, upperLimbMesh, lowerLimbMesh, bootMesh, packMesh, panMesh, beastTorsoMesh;

        struct Ring
        {
            public float y, rx, rz, zOff;
            public Ring(float y, float rx, float rz, float zOff = 0f) { this.y = y; this.rx = rx; this.rz = rz; this.zOff = zOff; }
        }

        static Mesh BuildLoft(string name, Ring[] rings, int segs, bool capBottom = true, bool capTop = true)
        {
            var verts = new List<Vector3>();
            var tris = new List<int>();
            int ringStride = segs + 1;

            for (int r = 0; r < rings.Length; r++)
            {
                var rg = rings[r];
                for (int i = 0; i <= segs; i++)
                {
                    float a = (float)i / segs * Mathf.PI * 2f;
                    verts.Add(new Vector3(Mathf.Cos(a) * rg.rx, rg.y, Mathf.Sin(a) * rg.rz + rg.zOff));
                }
            }

            for (int r = 0; r < rings.Length - 1; r++)
            {
                int rowA = r * ringStride;
                int rowB = (r + 1) * ringStride;
                for (int i = 0; i < segs; i++)
                {
                    int p00 = rowA + i, p01 = rowA + i + 1;
                    int p10 = rowB + i, p11 = rowB + i + 1;
                    tris.Add(p00); tris.Add(p10); tris.Add(p11);
                    tris.Add(p00); tris.Add(p11); tris.Add(p01);
                }
            }

            if (capBottom)
            {
                var first = rings[0];
                int cIdx = verts.Count;
                verts.Add(new Vector3(0, first.y, first.zOff));
                for (int i = 0; i < segs; i++)
                {
                    tris.Add(cIdx); tris.Add(i); tris.Add(i + 1);
                }
            }
            if (capTop)
            {
                var last = rings[rings.Length - 1];
                int topStart = (rings.Length - 1) * ringStride;
                int cIdx = verts.Count;
                verts.Add(new Vector3(0, last.y, last.zOff));
                for (int i = 0; i < segs; i++)
                {
                    tris.Add(cIdx); tris.Add(topStart + i + 1); tris.Add(topStart + i);
                }
            }

            var mesh = new Mesh { name = name };
            mesh.SetVertices(verts);
            mesh.SetTriangles(tris, 0);
            mesh.RecalculateNormals();
            mesh.RecalculateBounds();
            return mesh;
        }

        static void EnsureMeshes()
        {
            if (torsoMesh) return;

            // Athletic realistic human torso (pelvis -> narrow waist -> ribcage -> broad pecs/deltoids -> collar)
            torsoMesh = BuildLoft("PubgTorso", new[]
            {
                new Ring(-0.04f, 0.162f, 0.105f, 0.00f),
                new Ring( 0.05f, 0.168f, 0.108f, 0.00f),
                new Ring( 0.14f, 0.152f, 0.098f, 0.005f),
                new Ring( 0.25f, 0.172f, 0.112f, 0.012f),
                new Ring( 0.38f, 0.200f, 0.124f, 0.014f),
                new Ring( 0.49f, 0.214f, 0.116f, 0.006f),
                new Ring( 0.54f, 0.178f, 0.096f, 0.00f),
                new Ring( 0.57f, 0.088f, 0.076f, 0.00f),
            }, 14);

            // Contoured PUBG Plate Carrier / Ballistic Vest wrapping ribcage & chest
            vestMesh = BuildLoft("PubgVest", new[]
            {
                new Ring( 0.11f, 0.178f, 0.126f, 0.008f),
                new Ring( 0.20f, 0.194f, 0.140f, 0.014f),
                new Ring( 0.34f, 0.206f, 0.146f, 0.016f),
                new Ring( 0.46f, 0.192f, 0.132f, 0.010f),
                new Ring( 0.51f, 0.156f, 0.108f, 0.002f),
            }, 12);

            // Sculpted realistic human head (tapered chin/jaw -> cheekbones -> cranium)
            headMesh = BuildLoft("PubgHead", new[]
            {
                new Ring(-0.115f, 0.046f, 0.052f, 0.018f),
                new Ring(-0.080f, 0.078f, 0.088f, 0.016f),
                new Ring(-0.032f, 0.098f, 0.106f, 0.010f),
                new Ring( 0.025f, 0.104f, 0.114f, 0.004f),
                new Ring( 0.078f, 0.102f, 0.114f, -0.004f),
                new Ring( 0.118f, 0.076f, 0.088f, -0.008f),
                new Ring( 0.136f, 0.032f, 0.038f, -0.008f),
            }, 14);

            // PUBG PASGT / Spetsnaz Combat Helmet Dome (flared ear cover + rounded tactical crown)
            helmetMesh = BuildLoft("PubgHelmet", new[]
            {
                new Ring(-0.008f, 0.132f, 0.144f, -0.010f),
                new Ring( 0.032f, 0.129f, 0.140f, -0.006f),
                new Ring( 0.078f, 0.123f, 0.134f, -0.004f),
                new Ring( 0.116f, 0.104f, 0.116f, -0.004f),
                new Ring( 0.144f, 0.068f, 0.078f, -0.004f),
                new Ring( 0.158f, 0.022f, 0.026f, -0.004f),
            }, 14, false, true);

            // Curved Spetsnaz Level-3 welded steel face shield
            visorMesh = BuildLoft("PubgVisor", new[]
            {
                new Ring(-0.102f, 0.118f, 0.134f, 0.016f),
                new Ring(-0.045f, 0.126f, 0.144f, 0.018f),
                new Ring( 0.020f, 0.128f, 0.146f, 0.016f),
                new Ring( 0.062f, 0.124f, 0.138f, 0.010f),
            }, 12);

            // Tapered athletic upper limb (top origin at y=0, extends down to y=-1)
            upperLimbMesh = BuildLoft("PubgUpperLimb", new[]
            {
                new Ring(-1.00f, 0.72f, 0.72f),
                new Ring(-0.72f, 0.86f, 0.88f, 0.03f),
                new Ring(-0.35f, 0.98f, 1.00f, 0.02f),
                new Ring(-0.08f, 1.04f, 1.02f),
                new Ring( 0.04f, 0.72f, 0.72f),
            }, 10);

            // Tapered athletic lower limb (calf / forearm, origin at y=0, extends down to y=-1)
            lowerLimbMesh = BuildLoft("PubgLowerLimb", new[]
            {
                new Ring(-1.00f, 0.62f, 0.64f),
                new Ring(-0.62f, 0.78f, 0.80f, -0.04f),
                new Ring(-0.28f, 0.96f, 1.00f, -0.06f),
                new Ring( 0.00f, 0.82f, 0.82f),
            }, 10);

            // Contoured high-top combat boot
            bootMesh = BuildLoft("PubgBoot", new[]
            {
                new Ring( 0.00f, 0.064f, 0.128f, 0.036f),
                new Ring( 0.032f, 0.060f, 0.122f, 0.034f),
                new Ring( 0.072f, 0.056f, 0.090f, 0.012f),
                new Ring( 0.135f, 0.058f, 0.064f, 0.000f),
                new Ring( 0.175f, 0.062f, 0.066f, 0.000f),
            }, 10);

            // PUBG Level-2/3 Tactical Backpack body
            packMesh = BuildLoft("PubgBackpack", new[]
            {
                new Ring(-0.18f, 0.145f, 0.075f),
                new Ring(-0.10f, 0.165f, 0.095f, -0.01f),
                new Ring( 0.06f, 0.162f, 0.096f, -0.01f),
                new Ring( 0.17f, 0.142f, 0.082f, 0.00f),
                new Ring( 0.22f, 0.095f, 0.052f, 0.01f),
            }, 12);

            // PUBG Cast-Iron Frying Pan skillet disc
            panMesh = BuildLoft("PubgPan", new[]
            {
                new Ring(-0.018f, 0.125f, 0.125f),
                new Ring( 0.002f, 0.142f, 0.142f),
                new Ring( 0.022f, 0.146f, 0.146f),
            }, 14);

            // Muscular Night Beast torso
            beastTorsoMesh = BuildLoft("BeastTorsoMesh", new[]
            {
                new Ring(-0.56f, 0.20f, 0.19f),
                new Ring(-0.28f, 0.27f, 0.25f, 0.03f),
                new Ring( 0.05f, 0.34f, 0.32f, 0.06f),
                new Ring( 0.34f, 0.38f, 0.34f, 0.04f),
                new Ring( 0.56f, 0.26f, 0.24f, 0.00f),
            }, 12);
        }

        static Transform MPart(Campus map, Mesh mesh, Transform parent, float x, float y, float z, float sx, float sy, float sz, Color c, float rx = 0, float ry = 0, float rz = 0)
        {
            var t = map.MeshPart(mesh, new Vector3(x, y, z), new Vector3(sx, sy, sz), c, parent).transform;
            if (rx != 0 || ry != 0 || rz != 0) t.localRotation = Quaternion.Euler(rx, ry, rz);
            return t;
        }
        static Transform Box(Campus map, Transform parent, float x, float y, float z, float w, float h, float l, Color c, float rx = 0, float ry = 0, float rz = 0)
        {
            var t = map.Part(PrimitiveType.Cube, new Vector3(x, y, z), new Vector3(w, h, l), c, parent).transform;
            if (rx != 0 || ry != 0 || rz != 0) t.localRotation = Quaternion.Euler(rx, ry, rz);
            return t;
        }
        static Transform Sph(Campus map, Transform parent, float x, float y, float z, float w, float h, float l, Color c)
            => map.Part(PrimitiveType.Sphere, new Vector3(x, y, z), new Vector3(w, h, l), c, parent).transform;
        static Transform Cyl(Campus map, Transform parent, float x, float y, float z, float w, float h, float l, Color c, float rx = 0, float ry = 0, float rz = 0)
        {
            var t = map.Part(PrimitiveType.Cylinder, new Vector3(x, y, z), new Vector3(w, h, l), c, parent).transform;
            if (rx != 0 || ry != 0 || rz != 0) t.localRotation = Quaternion.Euler(rx, ry, rz);
            return t;
        }
        static Transform Pivot(string name, Transform parent, float x, float y, float z)
        {
            var t = new GameObject(name).transform;
            t.SetParent(parent, false);
            t.localPosition = new Vector3(x, y, z);
            return t;
        }

        public static RigJoints BuildHuman(Campus map,Transform root,ActorRole role,Material glowMat=null)
            => Students.Make(root,role);
        public static RigJoints BuildBeast(Campus map, Transform root, Color coat, Material eyeGlow)
        {
            EnsureMeshes();
            var joints = new RigJoints();
            Color dark = new Color(.08f, .09f, .12f);
            Color bone = new Color(.84f, .80f, .72f);

            joints.torso = Pivot("BeastTorso", root, 0, 0.74f, 0);
            MPart(map, beastTorsoMesh, joints.torso, 0, 0.10f, 0.04f, 1.05f, 1.05f, 1.05f, coat, 82, 0, 0);
            // Armored dorsal spine plates
            for (int i = 0; i < 5; i++)
                Box(map, joints.torso, 0, 0.44f - i * 0.055f, 0.38f - i * 0.21f, 0.075f, 0.22f - i * 0.022f, 0.10f, dark, -26, 0, 0);

            joints.head = Pivot("BeastHead", joints.torso, 0, 0.34f, 0.64f);
            MPart(map, headMesh, joints.head, 0, 0, 0, 2.3f, 2.0f, 2.5f, dark, 75, 0, 0);
            Box(map, joints.head, 0, -0.06f, 0.34f, 0.30f, 0.22f, 0.36f, dark, 8, 0, 0);
            for (int s = -1; s <= 1; s += 2)
            {
                Box(map, joints.head, s * 0.21f, 0.26f, -0.06f, 0.09f, 0.34f, 0.11f, coat, -32, 0, -s * 24);
                Box(map, joints.head, s * 0.14f, 0.10f, 0.24f, 0.14f, 0.048f, 0.085f, coat, 0, 0, -s * 18);
                var eye = Sph(map, joints.head, s * 0.135f, 0.045f, 0.27f, 0.115f, 0.072f, 0.068f, Color.yellow);
                if (eyeGlow) eye.GetComponent<Renderer>().sharedMaterial = eyeGlow;
                Box(map, joints.head, s * 0.085f, -0.17f, 0.42f, 0.032f, 0.095f, 0.032f, bone);
            }

            joints.leftArm = Pivot("FrontL", joints.torso, -0.36f, 0.10f, 0.36f);
            joints.rightArm = Pivot("FrontR", joints.torso, 0.36f, 0.10f, 0.36f);
            for (int side = 0; side < 2; side++)
            {
                var a = side == 0 ? joints.leftArm : joints.rightArm;
                MPart(map, upperLimbMesh, a, 0, 0, 0, 0.105f, 0.38f, 0.11f, coat, 14, 0, 0);
                var el = Pivot(side == 0 ? "FElbowL" : "FElbowR", a, 0, -0.35f, 0.08f);
                if (side == 0) joints.elbowL = el; else joints.elbowR = el;
                MPart(map, lowerLimbMesh, el, 0, 0, 0, 0.085f, 0.32f, 0.09f, dark, -12, 0, 0);
                Box(map, el, 0, -0.30f, 0.05f, 0.18f, 0.09f, 0.23f, dark);
                for (int c = -1; c <= 1; c++) Box(map, el, c * 0.052f, -0.32f, 0.17f, 0.026f, 0.052f, 0.085f, bone);
            }

            joints.leftLeg = Pivot("BackL", root, -0.25f, 0.68f, -0.34f);
            joints.rightLeg = Pivot("BackR", root, 0.25f, 0.68f, -0.34f);
            for (int side = 0; side < 2; side++)
            {
                var l = side == 0 ? joints.leftLeg : joints.rightLeg;
                MPart(map, upperLimbMesh, l, 0, 0, 0, 0.115f, 0.38f, 0.125f, dark, -16, 0, 0);
                var kn = Pivot(side == 0 ? "BKneeL" : "BKneeR", l, 0, -0.34f, -0.09f);
                if (side == 0) joints.kneeL = kn; else joints.kneeR = kn;
                MPart(map, lowerLimbMesh, kn, 0, 0, 0, 0.085f, 0.34f, 0.09f, dark, 18, 0, 0);
                Box(map, kn, 0, -0.33f, 0.08f, 0.17f, 0.075f, 0.23f, coat);
            }

            joints.tail = Pivot("Tail", joints.torso, 0, 0.04f, -0.58f);
            Box(map, joints.tail, 0, 0.04f, -0.26f, 0.085f, 0.085f, 0.56f, coat, 14, 0, 0);
            Box(map, joints.tail, 0, 0.12f, -0.56f, 0.065f, 0.065f, 0.34f, dark, 22, 0, 0);
            return joints;
        }

        public static GameObject BuildHeldWeapon(Campus map, Item weapon, Transform camParent)
        {
            EnsureMeshes();
            var held = new GameObject(CampusGame.Gear[(int)weapon]);
            held.transform.SetParent(camParent, false);

            // PUBG First-Person Tactical Sleeve & Fingerless Combat Glove holding the item!
            var hand = Pivot("FpsHand", held.transform, 0.02f, -0.11f, -0.08f);
            hand.localRotation = Quaternion.Euler(68, -14, 18);
            MPart(map, lowerLimbMesh, hand, 0, 0.02f, 0, 0.044f, 0.26f, 0.044f, ShirtWhite); // PUBG white shirt rolled sleeve
            Cyl(map, hand, 0, 0.03f, 0, 0.076f, 0.024f, 0.076f, GloveMatte); // tactical watch/wrist strap
            Box(map, hand, 0, 0.065f, 0.01f, 0.072f, 0.082f, 0.046f, GloveMatte); // gloved palm
            Box(map, hand, 0, 0.095f, 0.035f, 0.064f, 0.036f, 0.034f, Skin); // wrapped fingers

            if (weapon == Item.Book)
            {
                // Hardbound tactical field textbook with crimson cover, cream pages & brass corners
                Box(map, held.transform, 0, 0.02f, 0, 0.23f, 0.31f, 0.044f, new Color(.94f, .92f, .85f));
                Box(map, held.transform, 0, 0.02f, 0.025f, 0.246f, 0.326f, 0.010f, new Color(.52f, .13f, .15f));
                Box(map, held.transform, 0, 0.02f, -0.025f, 0.246f, 0.326f, 0.010f, new Color(.52f, .13f, .15f));
                Box(map, held.transform, -0.12f, 0.02f, 0, 0.012f, 0.326f, 0.058f, TacticalBlack);
                Box(map, held.transform, 0, 0.09f, 0.031f, 0.165f, 0.028f, 0.004f, PubgAmber);
            }
            else if (weapon == Item.Pen)
            {
                // Tactical matte anodized metal pen with knurled grip & pocket clip
                Cyl(map, held.transform, 0, 0.03f, 0, 0.021f, 0.145f, 0.021f, Gunmetal);
                Cyl(map, held.transform, 0, -0.02f, 0, 0.026f, 0.048f, 0.026f, TacticalBlack);
                Cyl(map, held.transform, 0, 0.182f, 0, 0.010f, 0.024f, 0.010f, new Color(.84f, .86f, .88f));
                Box(map, held.transform, 0.015f, 0.07f, 0, 0.006f, 0.09f, 0.008f, PubgAmber);
            }
            else
            {
                // Crisp chalk stick with tactical olive band
                Cyl(map, held.transform, 0, 0.02f, 0, 0.025f, 0.078f, 0.025f, new Color(.96f, .96f, .94f));
                Cyl(map, held.transform, 0, 0.00f, 0, 0.027f, 0.032f, 0.027f, PubgAmber);
            }
            return held;
        }
    }
}
#endif
