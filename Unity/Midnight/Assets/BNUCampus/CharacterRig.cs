#if !MIDNIGHT_SERVER
using UnityEngine;
using System.Collections.Generic;

namespace Bnu
{
    public enum ActorRole { Monitor, Assistant, Teacher, Student, Warden, Beast, PlayerAlly, PlayerEnemy, BeastPink, BeastDog, BeastMouse, Player }

    public struct RigJoints
    {
        public Transform leftLeg, rightLeg, kneeL, kneeR, ankleL, ankleR, leftArm, rightArm, elbowL, elbowR, torso, head, tail;
        public Renderer meshRenderer;
        public bool ink;
    }

    public static class CharacterRig
    {
        static readonly Color PenColour=Students.InkColour(ActorRole.Player);
        static readonly Color Indigo=new Color(.09f,.23f,.58f);
        static readonly Color Yellow=new Color(1,.67f,.12f);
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
        {
            var rig=Students.Make(root,role);
            map?.GroundContact(root);
            return rig;
        }
        public static RigJoints BuildBeast(Campus map, Transform root, Color coat, Material eyeGlow, ActorRole role = ActorRole.Beast)
        {
            var rig=Students.Make(root,role,true);
            map?.GroundContact(root,role==ActorRole.BeastDog);
            return rig;
        }
        public static void CritterStride(Renderer skin,float phase,float amplitude){
            Students.SetNaiwaPose(skin,-1,Mathf.Sin(phase),amplitude,Mathf.Cos(phase));
        }
        // The game, replicas, showcase and editor all sample this same stride.
        public static void Stride(RigJoints rig,float phase,float speed)
        {
            float swing=Mathf.Sin(phase)*speed;
            float lift=Mathf.Cos(phase)*speed;
            for(int side=-1;side<=1;side+=2){
                float reach=swing*side;
                float recovery=Mathf.Max(0,lift*side);
                float thigh=-34*reach-15*recovery;
                float knee=4+Mathf.Max(0,-reach)*24+recovery*54;
                float foot=32*Mathf.Max(0,-reach)+22*recovery-9*Mathf.Max(0,reach);
                (side<0?rig.leftLeg:rig.rightLeg).localRotation=Quaternion.Euler(thigh,0,side*(rig.ink?16-10*speed:2));
                (side<0?rig.kneeL:rig.kneeR).localRotation=Quaternion.Euler(knee,0,0);
                (side<0?rig.ankleL:rig.ankleR).localRotation=Quaternion.Euler(foot-thigh-knee,0,0);
                (side<0?rig.leftArm:rig.rightArm).localRotation=Quaternion.Euler(31*reach,0,side*(rig.ink?18-9*speed:6+3*speed));
                (side<0?rig.elbowL:rig.elbowR).localRotation=Quaternion.Euler(-12-35*speed+9*reach,0,0);
            }
            rig.torso.localPosition=Vector3.up*(.89f+.012f*Mathf.Abs(swing));
            rig.torso.localRotation=Quaternion.Euler(7*speed,6*swing,0);
            rig.head.localRotation=Quaternion.Euler(-5*speed,-4*swing,0);
        }

        // A rounded pen stroke terminates at the existing grip pivot.
        static void PenArm(Campus map, Transform grip, float length) {
            const float width=.041f;
            Cyl(map,grip,0,-length*.5f,0,width,length*.5f,width,PenColour);
            Sph(map,grip,0,0,0,width,width,width,PenColour);
        }

        public static GameObject BuildHeldWeapon(Campus map, Item weapon, Transform camParent)
        {

            var held = new GameObject(CampusGame.Gear[(int)weapon]);
            held.transform.SetParent(camParent, false);

            // Keep the item pose and end the stroke at the grip.
            // The old finger meshes reached forward from the wrist. Seat the
            // rounded line end against each prop now that there are no fingers.
            var hand=Pivot("Hand",held.transform,0,0,0);
            hand.localPosition=weapon==Item.Book ? new Vector3(.052f,-.087f,-.033f)
                              :weapon==Item.Pen ? new Vector3(.012f,-.068f,-.012f)
                              :new Vector3(.012f,-.03f,-.012f);
            hand.localRotation=Quaternion.Euler(43,-8,15);
            PenArm(map,hand,.28f);
            if (weapon == Item.Book)
            {
                // Textbook
                Box(map, held.transform, 0, 0.02f, 0, 0.23f, 0.31f, 0.044f, new Color(.94f, .92f, .85f));
                Box(map, held.transform, 0, 0.02f, 0.025f, 0.246f, 0.326f, 0.010f, new Color(.52f, .13f, .15f));
                Box(map, held.transform, 0, 0.02f, -0.025f, 0.246f, 0.326f, 0.010f, new Color(.52f, .13f, .15f));
                Box(map, held.transform, -0.12f, 0.02f, 0, 0.012f, 0.326f, 0.058f, Indigo);
                Box(map, held.transform, 0, 0.09f, 0.031f, 0.165f, 0.028f, 0.004f, Yellow);
            }
            else if (weapon == Item.Pen)
            {
                // Blue click pen
                Cyl(map, held.transform, 0, 0.03f, 0, 0.021f, 0.145f, 0.021f, Indigo);
                Cyl(map, held.transform, 0, -0.02f, 0, 0.026f, 0.048f, 0.026f, Indigo);
                Cyl(map, held.transform, 0, 0.182f, 0, 0.010f, 0.024f, 0.010f, new Color(.84f, .86f, .88f));
                Box(map, held.transform, 0.015f, 0.07f, 0, 0.006f, 0.09f, 0.008f, Yellow);
            }
            else
            {
                // Chalk and paper wrapper
                Cyl(map, held.transform, 0, 0.02f, 0, 0.025f, 0.078f, 0.025f, new Color(.96f, .96f, .94f));
                Cyl(map, held.transform, 0, 0.00f, 0, 0.027f, 0.032f, 0.027f, Yellow);
            }
            return held;
        }

        // First-person held miniature critter (奶蛙/奶狗/奶鼠): left hand holds front legs, right hand holds hind legs.
        public static GameObject BuildHeldCritter(Campus map, int kind, Transform camParent, out Transform bodyPivot, out Transform handL, out Transform handR, out Renderer meshRenderer)
        {
            var root = new GameObject("HeldCritter_" + kind);
            root.transform.SetParent(camParent, false);

            bodyPivot = new GameObject("CritterBody").transform;
            bodyPivot.SetParent(root.transform, false);
            meshRenderer = null;
            bool dog = kind == 2;
            float sc = dog ? 0.21f : kind == 3 ? 0.185f : 0.175f;
            if (Students.GetNaiwaVisual(kind, out var nm, out var nmat))
            {
                var meshGo = new GameObject("Mesh");
                meshGo.transform.SetParent(bodyPivot, false);
                meshGo.transform.localScale = Vector3.one * sc;
                meshGo.AddComponent<MeshFilter>().sharedMesh = nm;
                var mr = meshGo.AddComponent<MeshRenderer>();
                mr.sharedMaterial = nmat;
                meshRenderer = mr;
            }
            else
            {
                Box(map, bodyPivot, 0, .14f, 0, .14f, .16f, .24f, Yellow);
            }

            // Left hand gripping the front two legs (+Z front side)
            float hzF = dog ? .095f : .065f;
            float hzB = dog ? -.095f : -.065f;
            handL = Pivot("LeftHand", root.transform, -.085f, .02f, hzF);
            handL.localRotation = Quaternion.Euler(28f, 34f, -38f);
            PenArm(map,handL,.27f);

            // Right hand gripping the hind two legs (-Z rear side)
            handR = Pivot("RightHand", root.transform, .085f, .02f, hzB);
            handR.localRotation = Quaternion.Euler(26f, -32f, 36f);
            PenArm(map,handR,.27f);

            return root;
        }

        // First-person bicycle / e-bike handlebars with both student hands gripping the bar.
        public static GameObject BuildRideRig(Campus map, bool electric, Transform camParent)
        {
            var rig = new GameObject(electric ? "RideEbike" : "RideBike");
            rig.transform.SetParent(camParent, false);
            var dark = new Color(.11f, .12f, .15f);
            var alloy = new Color(.62f, .65f, .68f);
            var gripCol = electric ? new Color(1f, .47f, .30f) : new Color(.22f, .76f, .94f);

            // Central stem & main handlebar crossbar
            Cyl(map, rig.transform, 0, -.09f, .02f, .032f, .11f, .032f, alloy, -12, 0, 0);
            Cyl(map, rig.transform, 0, 0, 0, .024f, .30f, .024f, dark, 0, 0, 90);
            if (electric)
            {
                // E-bike center meter console & glowing LED speed/battery bar
                Box(map, rig.transform, 0, .030f, .020f, .125f, .032f, .068f, dark, -28, 0, 0);
                Box(map, rig.transform, 0, .042f, .016f, .092f, .008f, .034f, new Color(.18f, .86f, .96f), -28, 0, 0);
                Box(map, rig.transform, 0, .044f, .005f, .060f, .006f, .008f, Yellow, -28, 0, 0);
            }
            else
            {
                // Classic campus bicycle bell + front wire basket rim peeking ahead
                Cyl(map, rig.transform, -.11f, .026f, .005f, .034f, .015f, .034f, alloy);
                Box(map, rig.transform, 0, -.045f, .155f, .24f, .012f, .012f, dark);
                Box(map, rig.transform, -.118f, -.045f, .095f, .012f, .012f, .12f, dark);
                Box(map, rig.transform, .118f, -.045f, .095f, .012f, .012f, .12f, dark);
            }

            // Left & right grips, brake levers, and pen strokes
            for (int s = -1; s <= 1; s += 2)
            {
                Cyl(map, rig.transform, s * .235f, 0, -.004f, .034f, .085f, .034f, gripCol, 0, s * 10, 90);
                Box(map, rig.transform, s * .175f, -.006f, .036f, .082f, .009f, .012f, alloy, 0, s * 18, 0);

                var hand = Pivot(s < 0 ? "HandL" : "HandR", rig.transform, s * .235f, .008f, -.018f);
                hand.localRotation = Quaternion.Euler(78, s * -16, s * -10);
                PenArm(map,hand,.37f);
            }
            return rig;
        }
    }
}
#endif
