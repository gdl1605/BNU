#if !MIDNIGHT_SERVER
using UnityEngine;

namespace Bnu
{
    public enum ActorRole { Monitor, Assistant, Teacher, Student, Warden, Beast, PlayerAlly, PlayerEnemy }

    public struct RigJoints
    {
        public Transform leftLeg, rightLeg, leftArm, rightArm, torso, tail;
    }

    static class CharacterRig
    {
        static readonly Color Skin = new Color(.90f, .73f, .60f);
        static readonly Color SkinShadow = new Color(.80f, .62f, .50f);
        static readonly Color HairDark = new Color(.11f, .10f, .12f);
        static readonly Color HairBrown = new Color(.22f, .15f, .11f);
        static readonly Color ShirtWhite = new Color(.93f, .94f, .95f);
        static readonly Color PantsDark = new Color(.15f, .17f, .22f);
        static readonly Color PantsSlate = new Color(.22f, .25f, .30f);
        static readonly Color ShoeWhite = new Color(.91f, .91f, .90f);
        static readonly Color ShoeDark = new Color(.14f, .13f, .14f);
        static readonly Color GoldTrim = new Color(.94f, .76f, .32f);
        static readonly Color GlassDark = new Color(.14f, .18f, .24f);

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
        static Transform Cap(Campus map, Transform parent, float x, float y, float z, float w, float h, float l, Color c, float rx = 0, float ry = 0, float rz = 0)
        {
            var t = map.Part(PrimitiveType.Capsule, new Vector3(x, y, z), new Vector3(w, h, l), c, parent).transform;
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

        public static RigJoints BuildHuman(Campus map, Transform root, ActorRole role, Material glowMat = null)
        {
            var joints = new RigJoints();
            Color coat, sleeve, pants, shoe, hair;
            bool glasses = false, capHat = false, backpack = false, armband = false, clipboard = false, briefcase = false, bookProp = false, flashlight = false, tie = false;

            switch (role)
            {
                case ActorRole.Monitor:
                    coat = new Color(.16f, .24f, .40f); sleeve = coat; pants = PantsDark; shoe = ShoeWhite; hair = HairDark;
                    armband = true; clipboard = true; backpack = true;
                    break;
                case ActorRole.Assistant:
                    coat = new Color(.74f, .52f, .24f); sleeve = ShirtWhite; pants = PantsSlate; shoe = ShoeDark; hair = HairBrown;
                    glasses = true; bookProp = true; tie = true;
                    break;
                case ActorRole.Teacher:
                    coat = new Color(.22f, .23f, .26f); sleeve = coat; pants = PantsDark; shoe = ShoeDark; hair = HairDark;
                    glasses = true; briefcase = true; tie = true;
                    break;
                case ActorRole.Warden:
                    coat = new Color(.25f, .18f, .38f); sleeve = coat; pants = PantsDark; shoe = ShoeDark; hair = HairDark;
                    capHat = true; flashlight = true;
                    break;
                case ActorRole.PlayerAlly:
                    coat = new Color(.14f, .64f, .56f); sleeve = new Color(.18f, .70f, .62f); pants = PantsDark; shoe = ShoeWhite; hair = HairDark;
                    backpack = true;
                    break;
                case ActorRole.PlayerEnemy:
                    coat = new Color(.78f, .24f, .20f); sleeve = new Color(.84f, .30f, .25f); pants = PantsDark; shoe = ShoeWhite; hair = HairDark;
                    backpack = true;
                    break;
                default: // Student
                    coat = new Color(.18f, .52f, .68f); sleeve = new Color(.88f, .89f, .87f); pants = PantsSlate; shoe = ShoeWhite; hair = HairDark;
                    backpack = true;
                    break;
            }

            // Torso pivot (for natural walk bob)
            joints.torso = Pivot("Torso", root, 0, 0.88f, 0);
            // Pelvis / belt
            Box(map, joints.torso, 0, 0.02f, 0, 0.34f, 0.14f, 0.21f, pants);
            Box(map, joints.torso, 0, 0.08f, 0, 0.35f, 0.045f, 0.22f, ShoeDark);
            Box(map, joints.torso, 0, 0.08f, 0.112f, 0.055f, 0.048f, 0.015f, GoldTrim);

            // Chest / jacket silhouette
            Box(map, joints.torso, 0, 0.31f, 0, 0.38f, 0.44f, 0.22f, coat);
            // Shirt V-front + lapels
            Box(map, joints.torso, 0, 0.41f, 0.105f, 0.11f, 0.22f, 0.025f, ShirtWhite);
            Box(map, joints.torso, -0.09f, 0.43f, 0.108f, 0.075f, 0.20f, 0.025f, coat, 0, 0, 12);
            Box(map, joints.torso, 0.09f, 0.43f, 0.108f, 0.075f, 0.20f, 0.025f, coat, 0, 0, -12);
            // Collar & shoulders
            Box(map, joints.torso, 0, 0.54f, 0, 0.41f, 0.07f, 0.23f, coat);
            Box(map, joints.torso, 0, 0.56f, 0.01f, 0.16f, 0.05f, 0.15f, ShirtWhite);
            if (tie)
            {
                Color tieCol = role == ActorRole.Teacher ? new Color(.68f, .14f, .15f) : new Color(.45f, .16f, .18f);
                Box(map, joints.torso, 0, 0.39f, 0.12f, 0.042f, 0.24f, 0.018f, tieCol);
            }
            if (role == ActorRole.Teacher)
            {
                // Longer coat tails
                Box(map, joints.torso, 0, -0.05f, -0.03f, 0.39f, 0.28f, 0.20f, coat);
            }
            if (role == ActorRole.Warden)
            {
                // Gold uniform buttons & epaulettes
                for (int b = 0; b < 3; b++) Box(map, joints.torso, 0, 0.22f + b * 0.11f, 0.118f, 0.026f, 0.026f, 0.015f, GoldTrim);
                Box(map, joints.torso, -0.17f, 0.58f, 0, 0.09f, 0.025f, 0.08f, GoldTrim);
                Box(map, joints.torso, 0.17f, 0.58f, 0, 0.09f, 0.025f, 0.08f, GoldTrim);
            }
            if (role == ActorRole.Monitor)
            {
                // Bright red monitor ID lanyard on chest for clear readability
                Box(map, joints.torso, 0, 0.35f, 0.118f, 0.075f, 0.095f, 0.015f, new Color(.92f, .20f, .16f));
                Box(map, joints.torso, 0, 0.36f, 0.125f, 0.055f, 0.055f, 0.008f, ShirtWhite);
            }

            // Backpack
            if (backpack)
            {
                Color packCol = role == ActorRole.Monitor ? new Color(.14f, .15f, .19f) : new Color(.22f, .27f, .34f);
                Color trimCol = role == ActorRole.Monitor ? new Color(.86f, .22f, .18f) : new Color(.78f, .54f, .22f);
                Box(map, joints.torso, 0, 0.30f, -0.175f, 0.30f, 0.38f, 0.14f, packCol);
                Box(map, joints.torso, 0, 0.21f, -0.25f, 0.24f, 0.16f, 0.05f, trimCol);
                Box(map, joints.torso, -0.14f, 0.34f, 0.11f, 0.042f, 0.34f, 0.02f, packCol);
                Box(map, joints.torso, 0.14f, 0.34f, 0.11f, 0.042f, 0.34f, 0.02f, packCol);
            }

            // Neck & sculpted Head
            Cyl(map, joints.torso, 0, 0.60f, 0, 0.105f, 0.06f, 0.105f, SkinShadow);
            var head = Pivot("Head", joints.torso, 0, 0.74f, 0);
            Sph(map, head, 0, 0, 0, 0.23f, 0.26f, 0.24f, Skin);
            // Nose & ears
            Box(map, head, 0, -0.01f, 0.115f, 0.028f, 0.048f, 0.03f, SkinShadow);
            Sph(map, head, -0.115f, -0.01f, 0, 0.035f, 0.06f, 0.045f, SkinShadow);
            Sph(map, head, 0.115f, -0.01f, 0, 0.035f, 0.06f, 0.045f, SkinShadow);
            // Eyes & brows
            for (int s = -1; s <= 1; s += 2)
            {
                Box(map, head, s * 0.046f, 0.022f, 0.106f, 0.036f, 0.022f, 0.018f, ShirtWhite);
                Box(map, head, s * 0.046f, 0.022f, 0.114f, 0.020f, 0.020f, 0.012f, HairDark);
                Box(map, head, s * 0.046f, 0.050f, 0.108f, 0.044f, 0.012f, 0.015f, hair);
            }
            if (glasses)
            {
                for (int s = -1; s <= 1; s += 2)
                    Box(map, head, s * 0.048f, 0.022f, 0.123f, 0.055f, 0.036f, 0.012f, GlassDark);
                Box(map, head, 0, 0.025f, 0.124f, 0.026f, 0.010f, 0.010f, GlassDark);
            }
            // Layered hairstyle
            Sph(map, head, 0, 0.055f, -0.018f, 0.25f, 0.20f, 0.255f, hair);
            Box(map, head, 0, 0.095f, 0.088f, 0.19f, 0.065f, 0.07f, hair, 12, 0, 0);
            Box(map, head, 0, -0.01f, -0.10f, 0.21f, 0.14f, 0.06f, hair);
            if (capHat)
            {
                // Security peaked cap
                Cyl(map, head, 0, 0.125f, 0, 0.25f, 0.055f, 0.25f, new Color(.14f, .12f, .24f));
                Box(map, head, 0, 0.095f, 0.115f, 0.21f, 0.02f, 0.12f, ShoeDark, 10, 0, 0);
                Box(map, head, 0, 0.132f, 0.12f, 0.045f, 0.045f, 0.015f, GoldTrim);
            }

            // Articulated Arms (pivoted at shoulders)
            joints.leftArm = Pivot("LeftArm", joints.torso, -0.24f, 0.49f, 0);
            joints.rightArm = Pivot("RightArm", joints.torso, 0.24f, 0.49f, 0);
            for (int side = 0; side < 2; side++)
            {
                var arm = side == 0 ? joints.leftArm : joints.rightArm;
                Cap(map, arm, 0, -0.13f, 0, 0.105f, 0.15f, 0.105f, sleeve);
                Cap(map, arm, 0, -0.34f, 0.015f, 0.092f, 0.14f, 0.092f, sleeve, -6, 0, 0);
                Sph(map, arm, 0, -0.49f, 0.03f, 0.082f, 0.095f, 0.082f, Skin);
            }
            if (armband)
            {
                // Signature red monitor armband with gold band on left upper arm!
                Cyl(map, joints.leftArm, 0, -0.13f, 0, 0.122f, 0.068f, 0.122f, new Color(.94f, .14f, .12f));
                Cyl(map, joints.leftArm, 0, -0.13f, 0, 0.125f, 0.014f, 0.125f, GoldTrim);
            }
            if (clipboard)
            {
                // Wooden clipboard with attendance sheet in right hand
                Box(map, joints.rightArm, 0.01f, -0.50f, 0.14f, 0.025f, 0.28f, 0.21f, new Color(.58f, .38f, .20f), 15, 0, 0);
                Box(map, joints.rightArm, 0.022f, -0.50f, 0.14f, 0.01f, 0.23f, 0.17f, ShirtWhite, 15, 0, 0);
            }
            if (bookProp)
            {
                Box(map, joints.rightArm, 0.03f, -0.45f, 0.08f, 0.06f, 0.25f, 0.19f, new Color(.64f, .16f, .16f));
                Box(map, joints.rightArm, 0.03f, -0.45f, 0.08f, 0.045f, 0.23f, 0.175f, ShirtWhite);
            }
            if (briefcase)
            {
                Box(map, joints.rightArm, 0.04f, -0.60f, 0.03f, 0.09f, 0.26f, 0.36f, new Color(.20f, .13f, .09f));
                Box(map, joints.rightArm, 0.04f, -0.45f, 0.03f, 0.03f, 0.05f, 0.11f, GoldTrim);
            }
            if (flashlight)
            {
                Cyl(map, joints.rightArm, 0, -0.48f, 0.14f, 0.048f, 0.12f, 0.048f, ShoeDark, 85, 0, 0);
                var lens = Cyl(map, joints.rightArm, 0, -0.47f, 0.26f, 0.065f, 0.018f, 0.065f, GoldTrim, 85, 0, 0);
                if (glowMat) lens.GetComponent<Renderer>().sharedMaterial = glowMat;
            }

            // Articulated Legs (pivoted at hips)
            joints.leftLeg = Pivot("LeftLeg", root, -0.105f, 0.84f, 0);
            joints.rightLeg = Pivot("RightLeg", root, 0.105f, 0.84f, 0);
            for (int side = 0; side < 2; side++)
            {
                var leg = side == 0 ? joints.leftLeg : joints.rightLeg;
                Cap(map, leg, 0, -0.21f, 0, 0.135f, 0.22f, 0.14f, pants);
                Cap(map, leg, 0, -0.58f, 0, 0.115f, 0.22f, 0.12f, pants);
                Box(map, leg, 0, -0.79f, 0.035f, 0.12f, 0.09f, 0.23f, shoe);
                Box(map, leg, 0, -0.83f, 0.035f, 0.126f, 0.025f, 0.24f, ShoeDark);
            }
            return joints;
        }

        public static RigJoints BuildBeast(Campus map, Transform root, Color coat, Material eyeGlow)
        {
            var joints = new RigJoints();
            Color dark = new Color(.07f, .08f, .13f);
            Color bone = new Color(.84f, .80f, .72f);

            joints.torso = Pivot("BeastTorso", root, 0, 0.72f, 0);
            // Hunched muscular torso & narrow waist
            Sph(map, joints.torso, 0, 0.18f, 0.18f, 0.78f, 0.72f, 0.92f, coat);
            Sph(map, joints.torso, 0, 0.06f, -0.26f, 0.56f, 0.52f, 0.72f, dark);
            // Dorsal spine spikes
            for (int i = 0; i < 4; i++)
                Box(map, joints.torso, 0, 0.54f - i * 0.07f, 0.36f - i * 0.24f, 0.08f, 0.24f - i * 0.025f, 0.11f, dark, -28, 0, 0);

            // Predatory head with snout, ears/horns, brow ridge, glowing eyes & fangs
            var head = Pivot("BeastHead", joints.torso, 0, 0.38f, 0.64f);
            Sph(map, head, 0, 0, 0, 0.56f, 0.48f, 0.58f, dark);
            Box(map, head, 0, -0.07f, 0.32f, 0.32f, 0.24f, 0.36f, dark, 8, 0, 0);
            for (int s = -1; s <= 1; s += 2)
            {
                // Swept horns/ears
                Box(map, head, s * 0.22f, 0.28f, -0.08f, 0.10f, 0.36f, 0.12f, coat, -32, 0, -s * 24);
                // Angry brow + glowing amber eye
                Box(map, head, s * 0.15f, 0.11f, 0.24f, 0.15f, 0.05f, 0.09f, coat, 0, 0, -s * 18);
                var eye = Sph(map, head, s * 0.14f, 0.05f, 0.27f, 0.12f, 0.075f, 0.07f, Color.yellow);
                if (eyeGlow) eye.GetComponent<Renderer>().sharedMaterial = eyeGlow;
                // Fangs
                Box(map, head, s * 0.09f, -0.18f, 0.42f, 0.035f, 0.10f, 0.035f, bone);
            }

            // Clawed forelimbs & hind legs
            joints.leftArm = Pivot("FrontL", joints.torso, -0.38f, 0.12f, 0.36f);
            joints.rightArm = Pivot("FrontR", joints.torso, 0.38f, 0.12f, 0.36f);
            for (int side = 0; side < 2; side++)
            {
                var a = side == 0 ? joints.leftArm : joints.rightArm;
                Cap(map, a, 0, -0.28f, 0.05f, 0.18f, 0.34f, 0.19f, coat, 12, 0, 0);
                Box(map, a, 0, -0.62f, 0.12f, 0.19f, 0.10f, 0.24f, dark);
                for (int c = -1; c <= 1; c++) Box(map, a, c * 0.055f, -0.64f, 0.25f, 0.028f, 0.055f, 0.09f, bone);
            }

            joints.leftLeg = Pivot("BackL", root, -0.26f, 0.68f, -0.34f);
            joints.rightLeg = Pivot("BackR", root, 0.26f, 0.68f, -0.34f);
            for (int side = 0; side < 2; side++)
            {
                var l = side == 0 ? joints.leftLeg : joints.rightLeg;
                Cap(map, l, 0, -0.24f, 0, 0.20f, 0.28f, 0.22f, dark, -14, 0, 0);
                Cap(map, l, 0, -0.52f, -0.04f, 0.15f, 0.20f, 0.16f, dark, 16, 0, 0);
                Box(map, l, 0, -0.65f, 0.04f, 0.18f, 0.08f, 0.24f, coat);
            }

            joints.tail = Pivot("Tail", joints.torso, 0, 0.04f, -0.58f);
            Box(map, joints.tail, 0, 0.04f, -0.26f, 0.09f, 0.09f, 0.56f, coat, 14, 0, 0);
            Box(map, joints.tail, 0, 0.12f, -0.56f, 0.07f, 0.07f, 0.34f, dark, 22, 0, 0);
            return joints;
        }

        public static GameObject BuildHeldWeapon(Campus map, Item weapon, Transform camParent)
        {
            var held = new GameObject(CampusGame.Gear[(int)weapon]);
            held.transform.SetParent(camParent, false);
            if (weapon == Item.Book)
            {
                // Hardcover BNU crimson textbook with cream pages & gold title stripe
                Box(map, held.transform, 0, 0, 0, 0.24f, 0.32f, 0.044f, new Color(.95f, .93f, .86f));
                Box(map, held.transform, 0, 0, 0.025f, 0.255f, 0.335f, 0.010f, new Color(.58f, .14f, .16f));
                Box(map, held.transform, 0, 0, -0.025f, 0.255f, 0.335f, 0.010f, new Color(.58f, .14f, .16f));
                Box(map, held.transform, -0.124f, 0, 0, 0.012f, 0.335f, 0.058f, new Color(.45f, .10f, .12f));
                Box(map, held.transform, 0, 0.07f, 0.031f, 0.17f, 0.032f, 0.004f, GoldTrim);
            }
            else if (weapon == Item.Pen)
            {
                // Sleek metallic/navy gel pen with pocket clip & silver nib
                Cyl(map, held.transform, 0, 0, 0, 0.022f, 0.145f, 0.022f, new Color(.14f, .34f, .72f));
                Cyl(map, held.transform, 0, -0.045f, 0, 0.026f, 0.048f, 0.026f, new Color(.12f, .14f, .18f));
                Cyl(map, held.transform, 0, 0.155f, 0, 0.011f, 0.024f, 0.011f, new Color(.84f, .86f, .90f));
                Box(map, held.transform, 0.015f, 0.04f, 0, 0.006f, 0.09f, 0.008f, new Color(.84f, .86f, .90f));
            }
            else
            {
                // Chalk stick with paper wrapper band
                Cyl(map, held.transform, 0, 0, 0, 0.026f, 0.078f, 0.026f, new Color(.97f, .97f, .95f));
                Cyl(map, held.transform, 0, -0.018f, 0, 0.028f, 0.032f, 0.028f, new Color(.22f, .64f, .58f));
            }
            return held;
        }
    }
}
#endif
