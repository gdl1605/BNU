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
        static readonly Color Skin=new Color(.98f,.7f,.49f);
        static readonly Color Indigo=new Color(.09f,.23f,.58f);
        static readonly Color Ivory=new Color(1,.94f,.79f);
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
            => Students.Make(root,role);
        public static RigJoints BuildBeast(Campus map, Transform root, Color coat, Material eyeGlow)
            => Students.Make(root,ActorRole.Beast);
        public static GameObject BuildHeldWeapon(Campus map, Item weapon, Transform camParent)
        {

            var held = new GameObject(CampusGame.Gear[(int)weapon]);
            held.transform.SetParent(camParent, false);

            // Bare fingers and the cuff of the blue and cream college jacket.
            var hand=Pivot("Hand",held.transform,.023f,-.087f,-.042f);
            hand.localRotation=Quaternion.Euler(43,-8,15);
            Cyl(map,hand,0,-.156f,0,.104f,.094f,.111f,Ivory);
            Cyl(map,hand,0,-.066f,0,.098f,.032f,.098f,Indigo);
            Cyl(map,hand,0,-.067f,0,.10f,.005f,.10f,Ivory);
            Sph(map,hand,0,.012f,.003f,.088f,.117f,.066f,Skin);
            for(int i=0;i<4;i++)Sph(map,hand,-.013f,.061f-i*.018f,.032f,.085f-i*.006f,.025f,.032f,Skin);
            Sph(map,hand,-.039f,.039f,.012f,.035f,.073f,.036f,Skin);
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
    }
}
#endif
