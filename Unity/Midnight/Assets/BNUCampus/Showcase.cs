#if !MIDNIGHT_SERVER
using UnityEngine;
using System.Collections.Generic;

namespace Bnu
{
    public sealed partial class CampusGame
    {
        const int ShowcaseLayer = 29;
        static readonly Vector3 ShowcaseOrigin = new Vector3(0f, 720f, 0f);

        Camera showcaseCam;
        RenderTexture showcaseTex;
        GameObject showcaseStage, showcaseActor, showcaseRefHuman, showcaseGun;
        RigJoints showcaseRig;
        Transform scCritBody, scCritHandL, scCritHandR;
        Renderer scCritRenderer;
        readonly List<(GameObject go, float age, Vector3 start, Vector3 end)> scBolts = new List<(GameObject, float, Vector3, Vector3)>();

        int scTab;        // 0 = Models/Monsters, 1 = Critter Guns, 2 = Gear & Bikes
        int scModelIdx = 4;   // index into ScRoles
        int scModelAnim;  // 0=Idle, 1=Walk, 2=Run/Chase, 3=Hop/Jump, 4=Stun/Frozen, 5=Attack
        bool scShowScaleRef = true;
        int scCritIdx = 2; // Default to 奶狗 (2) so user immediately sees 奶狗双耳开镜与挤压换弹!
        int scCritMode;    // 0=Hip, 1=ADS, 2=AutoFire, 3=SquishReload
        int scGearIdx;     // 0=Chalk, 1=Pen, 2=Book, 3=Bike, 4=Ebike
        bool scGearPlay = true;
        bool scFirstPerson = true;
        float scYaw = 158f, scPitch = 8f, scDist = 3.2f;
        float scAdsBlend, scFireCd, scRecoil, scAnimClock;
        bool scDragging;
        Vector2 scLastMouse;

        static readonly ActorRole[] ScRoles = {
            ActorRole.BeastDog, ActorRole.Beast, ActorRole.BeastPink, ActorRole.BeastMouse,
            ActorRole.Player, ActorRole.PlayerAlly, ActorRole.PlayerEnemy, ActorRole.Monitor, ActorRole.Student, ActorRole.Assistant, ActorRole.Teacher
        };
        static readonly string[] ScRoleNames = {
            "奶狗 (2.04m)", "奶蛙·黄 (2.03m)", "奶蛙·粉 (2.03m)", "奶鼠 (2.00m)",
            "玩家", "队友", "对手", "班委", "学生", "助教", "班主任"
        };
        static readonly string[] ScModelAnims = { "待机", "行走", "追击/奔跑", "跳跃/蹦跳", "眩晕/定身", "攻击动画" };
        static readonly string[] ScCritLabels = { "奶蛙·黄 枪", "奶蛙·粉 枪", "奶狗 枪", "奶鼠 喷子" };
        static readonly string[] ScCritModes = { "腰射持握", "右键双耳开镜", "持续连射", "R 挤压换弹" };
        static readonly string[] ScGearLabels = { "粉笔 (抛掷)", "签字笔 (近战)", "课本 (拍/投)", "自行车车把", "电动车车把" };

        static void SetLayerRecursive(GameObject go, int layer)
        {
            if (!go) return;
            go.layer = layer;
            foreach (Transform ch in go.transform) SetLayerRecursive(ch.gameObject, layer);
        }

        void ClearShowcaseObjects()
        {
            if (showcaseActor) { Destroy(showcaseActor); showcaseActor = null; }
            if (showcaseRefHuman) { Destroy(showcaseRefHuman); showcaseRefHuman = null; }
            if (showcaseGun) { Destroy(showcaseGun); showcaseGun = null; }
            scCritBody = scCritHandL = scCritHandR = null;
            scCritRenderer = null;
            foreach (var b in scBolts) if (b.go) Destroy(b.go);
            scBolts.Clear();
        }

        void CleanShowcase()
        {
            ClearShowcaseObjects();
            if (showcaseStage) { Destroy(showcaseStage); showcaseStage = null; }
            if (showcaseTex) { showcaseTex.Release(); Destroy(showcaseTex); showcaseTex = null; }
            if (showcaseCam) { Destroy(showcaseCam.gameObject); showcaseCam = null; }
        }

        void EnsureShowcaseRig()
        {
            if (!showcaseCam)
            {
                showcaseTex = new RenderTexture(960, 720, 24, RenderTextureFormat.ARGB32);
                showcaseCam = new GameObject("ShowcaseCam").AddComponent<Camera>();
                showcaseCam.targetTexture = showcaseTex;
                showcaseCam.clearFlags = CameraClearFlags.SolidColor;
                showcaseCam.backgroundColor = new Color(.065f, .085f, .135f, 1f);
                showcaseCam.cullingMask = 1 << ShowcaseLayer;
                showcaseCam.nearClipPlane = 0.04f;
                showcaseCam.farClipPlane = 40f;
                showcaseCam.fieldOfView = 55f;
            }
            if (!showcaseStage)
            {
                showcaseStage = new GameObject("ShowcaseStage");
                showcaseStage.transform.position = ShowcaseOrigin;
                var floor = Map.Part(PrimitiveType.Cylinder, new Vector3(0, -0.04f, 0), new Vector3(5.6f, 0.04f, 5.6f), new Color(.14f, .17f, .23f), showcaseStage.transform);
                Map.Part(PrimitiveType.Cylinder, new Vector3(0, -0.01f, 0), new Vector3(3.4f, 0.015f, 3.4f), new Color(.22f, .27f, .35f), showcaseStage.transform);
                SetLayerRecursive(showcaseStage, ShowcaseLayer);
                if (floor) floor.layer = ShowcaseLayer;
            }
        }

        void RebuildShowcaseSubject()
        {
            EnsureShowcaseRig();
            ClearShowcaseObjects();
            scAnimClock = 0f;
            scFireCd = 0f;
            scRecoil = 0f;
            if (scTab == 0)
            {
                var role = ScRoles[scModelIdx];
                bool isBeast = scModelIdx < 4;
                showcaseActor = new GameObject("ShowcaseActor");
                showcaseActor.layer = ShowcaseLayer;
                showcaseActor.transform.position = ShowcaseOrigin;
                showcaseRig = Students.Make(showcaseActor.transform, role);
                float sz = scModelIdx == 0 ? 1.38f : scModelIdx == 3 ? 1.22f : isBeast ? 1.18f : 1f;
                if (isBeast) showcaseActor.transform.localScale = Vector3.one * sz;
                SetLayerRecursive(showcaseActor, ShowcaseLayer);
                if (isBeast && scShowScaleRef)
                {
                    showcaseRefHuman = new GameObject("ShowcaseScaleRef");
                    showcaseRefHuman.layer = ShowcaseLayer;
                    showcaseRefHuman.transform.position = ShowcaseOrigin + new Vector3(-1.35f, 0f, -0.25f);
                    Students.Make(showcaseRefHuman.transform, ActorRole.Player);
                    SetLayerRecursive(showcaseRefHuman, ShowcaseLayer);
                }
            }
            else if (scTab == 1)
            {
                showcaseGun = CharacterRig.BuildHeldCritter(Map, scCritIdx, showcaseCam.transform, out scCritBody, out scCritHandL, out scCritHandR, out scCritRenderer);
                SetLayerRecursive(showcaseGun, ShowcaseLayer);
            }
            else
            {
                if (scGearIdx <= 2)
                {
                    Item item = scGearIdx == 0 ? Item.Chalk : scGearIdx == 1 ? Item.Pen : Item.Book;
                    showcaseGun = CharacterRig.BuildHeldWeapon(Map, item, showcaseCam.transform);
                }
                else
                {
                    showcaseGun = CharacterRig.BuildRideRig(Map, scGearIdx == 4, showcaseCam.transform);
                }
                SetLayerRecursive(showcaseGun, ShowcaseLayer);
            }
        }

        void ShowcaseFrame(bool visible)
        {
            if (!visible)
            {
                if (showcaseCam) showcaseCam.enabled = false;
                return;
            }
            EnsureShowcaseRig();
            showcaseCam.enabled = true;
            if ((scTab == 0 && !showcaseActor) || (scTab != 0 && !showcaseGun)) RebuildShowcaseSubject();

            float dt = Mathf.Min(Time.unscaledDeltaTime, 0.05f);
            scAnimClock += dt;
            scRecoil = Mathf.Max(0f, scRecoil - dt * 7.5f);

            // Bright showcase lighting so model details & animations are crystal clear
            if (Map != null && Map.Sun)
            {
                Map.Sun.transform.rotation = Quaternion.Euler(36f, -32f, 0f);
                Map.Sun.color = new Color(.98f, .96f, .92f);
                Map.Sun.intensity = 1.05f;
                RenderSettings.ambientLight = new Color(.34f, .38f, .46f);
            }

            if (scTab == 0 && showcaseActor)
            {
                if (showcaseStage) showcaseStage.SetActive(true);
                showcaseCam.fieldOfView = 46f;
                Vector3 focus = ShowcaseOrigin + new Vector3(scShowScaleRef && scModelIdx < 4 ? -0.35f : 0f, 1.02f, 0f);
                // A longer, three-quarter view keeps the dog's forepaws in frame.
                bool dog=scModelIdx==0;
                Quaternion orbit = Quaternion.Euler(scPitch, scYaw-(dog?21f:0f), 0f);
                showcaseCam.transform.position = focus - orbit * Vector3.forward * scDist * (dog?1.23f:1f);
                showcaseCam.transform.LookAt(focus);

                bool isBeast = scModelIdx < 4;
                float t = scAnimClock;
                if (isBeast)
                {
                    if (scModelAnim == 5)
                    {
                        // 怪物专属攻击动画：奶狗用头冲撞，奶蛙/奶鼠捧腹大笑
                        showcaseActor.transform.position = ShowcaseOrigin;
                        showcaseActor.transform.rotation = Quaternion.identity;
                        if (scModelIdx == 0)
                        {
                            float u = (t % 1.05f) / 0.85f;
                            Students.SetNaiwaPose(showcaseRig.meshRenderer, u <= 1f ? 2f : 0f, Mathf.Clamp(u, 0f, 0.999f), 1f);
                        }
                        else
                        {
                            Students.SetNaiwaPose(showcaseRig.meshRenderer, 1f, t * 20f, 1f);
                        }
                    }
                    else
                    {
                        bool running=scModelAnim==2;
                        bool stunned=scModelAnim==4;
                        float hop=scModelAnim==3?Mathf.Max(0f,Mathf.Sin(t*4.2f)):0;
                        showcaseActor.transform.position=ShowcaseOrigin+Vector3.up*(hop*hop*.42f*showcaseActor.transform.localScale.y);
                        showcaseActor.transform.rotation=stunned?Quaternion.Euler(18,0,14*Mathf.Sin(t*16)):Quaternion.identity;
                        if(scModelAnim==1||running){
                            float frequency=scModelIdx==3?1.8f:scModelIdx==0?1.35f:1.55f;
                            CharacterRig.CritterStride(showcaseRig.meshRenderer,t*2*Mathf.PI*frequency*(running?2:1),running?1:.63f);
                        }else Students.SetNaiwaPose(showcaseRig.meshRenderer,0,0,0);
                    }
                }
                else
                {
                    float speedAmp = scModelAnim == 2 ? 1f : scModelAnim == 1 ? 0.65f : 0f;
                    float freq = scModelAnim == 2 ? 8.5f : 5.8f;
                    float sVal = Mathf.Sin(t * freq) * speedAmp;
                    float jumpH = scModelAnim == 3 ? Mathf.Max(0f, Mathf.Sin(t * 4.2f)) * 0.30f : 0f;
                    float atkWave = scModelAnim == 5 ? Mathf.Sin(((t % 0.85f) / 0.85f) * Mathf.PI) : 0f;
                    showcaseActor.transform.position = ShowcaseOrigin + Vector3.up * jumpH;
                    showcaseActor.transform.rotation = Quaternion.identity;
                    if ((speedAmp > 0 || (showcaseRig.ink && scModelAnim == 0)) && showcaseRig.ankleL)
                    {
                        CharacterRig.Stride(showcaseRig, t * freq, speedAmp);
                        return;
                    }
                    if (showcaseRig.ankleL)
                    {
                        showcaseRig.ankleL.localRotation = showcaseRig.ankleR.localRotation = Quaternion.identity;
                        showcaseRig.torso.localRotation = Quaternion.identity;
                    }
                    float swing = 32f * sVal;
                    if (showcaseRig.leftLeg) showcaseRig.leftLeg.localRotation = scModelAnim == 0 ? Quaternion.Euler(-7, 0, -3) : Quaternion.Euler(swing, 0, 0);
                    if (showcaseRig.rightLeg) showcaseRig.rightLeg.localRotation = scModelAnim == 0 ? Quaternion.Euler(6, 0, 4) : Quaternion.Euler(-swing, 0, 0);
                    if (showcaseRig.kneeL) showcaseRig.kneeL.localRotation = Quaternion.Euler(Mathf.Max(0, -sVal) * 44f + (scModelAnim == 3 ? 28f * (jumpH / 0.3f) : 4f), 0, 0);
                    if (showcaseRig.kneeR) showcaseRig.kneeR.localRotation = Quaternion.Euler(Mathf.Max(0, sVal) * 44f + (scModelAnim == 3 ? 28f * (jumpH / 0.3f) : 4f), 0, 0);
                    if (showcaseRig.leftArm) showcaseRig.leftArm.localRotation = scModelAnim == 4 ? Quaternion.Euler(-14, 0, -24) : scModelAnim == 0 ? Quaternion.Euler(-3, 0, -5) : Quaternion.Euler(-swing * .85f, 0, -4f);
                    if (showcaseRig.rightArm) showcaseRig.rightArm.localRotation = scModelAnim == 5 ? Quaternion.Euler(-110f * atkWave - 12f, 0, 12f) : scModelAnim == 4 ? Quaternion.Euler(-14, 0, 24) : scModelAnim == 0 ? Quaternion.Euler(8, 0, 6) : Quaternion.Euler(swing * .85f, 0, 4f);
                    if (showcaseRig.elbowL) showcaseRig.elbowL.localRotation = Quaternion.Euler(-22f - Mathf.Max(0, sVal) * 24f, 0, 0);
                    if (showcaseRig.elbowR) showcaseRig.elbowR.localRotation = Quaternion.Euler(-22f - Mathf.Max(0, -sVal) * 24f - 36f * atkWave, 0, 0);
                    if (showcaseRig.torso) showcaseRig.torso.localPosition = new Vector3(0, .89f + Mathf.Abs(sVal) * .03f, 0);
                    if (showcaseRig.head) showcaseRig.head.localRotation = scModelAnim == 4 ? Quaternion.Euler(14f, Mathf.Sin(t * 14f) * 18f, 0) : Quaternion.Euler(2f * Mathf.Sin(t), 6f * Mathf.Sin(t * .7f), 0);
                }
            }
            else if (scTab == 1 && showcaseGun)
            {
                if (showcaseStage) showcaseStage.SetActive(!scFirstPerson);
                bool dog = scCritIdx == 2;
                float adsY = dog ? 0.302f : scCritIdx == 3 ? 0.278f : 0.295f;
                float hzF = dog ? 0.095f : 0.065f;
                float hzB = dog ? -0.095f : -0.065f;

                bool wantAds = scCritMode == 1;
                scAdsBlend = Mathf.MoveTowards(scAdsBlend, wantAds ? 1f : 0f, dt * 7f);

                if (scFirstPerson)
                {
                    if (showcaseGun.transform.parent != showcaseCam.transform) showcaseGun.transform.SetParent(showcaseCam.transform, false);
                    showcaseCam.transform.SetPositionAndRotation(ShowcaseOrigin + new Vector3(0, 1.5f, 0), Quaternion.identity);
                    showcaseCam.fieldOfView = Mathf.Lerp(72f, 50f, scAdsBlend);
                }
                else
                {
                    if (showcaseGun.transform.parent != null) showcaseGun.transform.SetParent(null, false);
                    showcaseGun.transform.position = ShowcaseOrigin + new Vector3(0f, 1.05f, 0f);
                    showcaseGun.transform.rotation = Quaternion.identity;
                    showcaseCam.fieldOfView = 45f;
                    Vector3 focus = ShowcaseOrigin + new Vector3(0f, 1.15f, 0f);
                    Quaternion orbit = Quaternion.Euler(scPitch, scYaw, 0f);
                    showcaseCam.transform.position = focus - orbit * Vector3.forward * Mathf.Clamp(scDist * 0.42f, 0.52f, 1.6f);
                    showcaseCam.transform.LookAt(focus);
                }

                // Firing tracer bolts (奶鼠喷子 3 发散射弹丸，其余 10 rps 连射)
                if (scCritMode == 2)
                {
                    scFireCd -= dt;
                    if (scFireCd <= 0f)
                    {
                        bool isShotgun = scCritIdx == 3;
                        scFireCd = isShotgun ? 0.62f : 0.10f;
                        scRecoil = isShotgun ? 1.45f : 1f;
                        Vector3 start = showcaseGun.transform.TransformPoint(new Vector3(0f, 0.16f, 0.22f));
                        Color col = scCritIdx == 1 ? new Color(1f, .58f, .78f) : scCritIdx == 2 ? new Color(.98f, .92f, .68f) : scCritIdx == 3 ? new Color(.74f, .92f, 1f) : new Color(1f, .86f, .28f);
                        int pellets = isShotgun ? 3 : 1;
                        float[] yOff = { 0f, -3.5f, 3.5f };
                        float[] pOff = { -2.1f, 2.0f, 2.0f };
                        for (int pk = 0; pk < pellets; pk++)
                        {
                            Vector3 dir = isShotgun ? (showcaseGun.transform.rotation * Quaternion.Euler(pOff[pk], yOff[pk], 0f) * Vector3.forward) : showcaseGun.transform.forward;
                            Vector3 end = start + dir * 9f;
                            var bolt = Map.Part(PrimitiveType.Sphere, start, isShotgun ? new Vector3(.074f, .074f, .30f) : new Vector3(.052f, .052f, .24f), col);
                            bolt.transform.rotation = Quaternion.LookRotation(end - start);
                            SetLayerRecursive(bolt, ShowcaseLayer);
                            scBolts.Add((bolt, 0f, start, end));
                        }
                    }
                }
                for (int i = scBolts.Count - 1; i >= 0; i--)
                {
                    var b = scBolts[i];
                    b.age += dt;
                    float life = scCritIdx == 3 ? 0.26f : 0.14f;
                    if (b.age >= life) { if (b.go) Destroy(b.go); scBolts.RemoveAt(i); }
                    else { if (b.go) b.go.transform.position = Vector3.Lerp(b.start, b.end, b.age / life); scBolts[i] = b; }
                }

                if (scCritMode == 3)
                {
                    // 奶狗：挤压换弹；奶蛙/奶鼠：手弹脑袋瓜换弹
                    float u = (scAnimClock % (Runner.CritterReloadTime + 0.35f)) / Runner.CritterReloadTime;
                    if (u <= 1f)
                    {
                        ApplyCritterReloadPose(scCritIdx, u, scFirstPerson, showcaseGun.transform, scCritBody, scCritHandL, scCritHandR, scCritRenderer);
                    }
                    else
                    {
                        if (scFirstPerson)
                        {
                            showcaseGun.transform.localPosition = new Vector3(.20f, -.26f, .44f);
                            showcaseGun.transform.localRotation = Quaternion.Euler(0f, -7f, 0f);
                        }
                        if (scCritBody) { scCritBody.localPosition = Vector3.zero; scCritBody.localScale = Vector3.one; scCritBody.localRotation = Quaternion.identity; }
                        if (scCritHandL) { scCritHandL.localPosition = new Vector3(-.085f, .02f, hzF); scCritHandL.localRotation = Quaternion.Euler(28f, 34f, -38f); }
                        if (scCritHandR) { scCritHandR.localPosition = new Vector3(.085f, .02f, hzB); scCritHandR.localRotation = Quaternion.Euler(26f, -32f, 36f); }
                        Students.SetNaiwaPose(scCritRenderer, 0f, 0f, 0f);
                    }
                }
                else
                {
                    float swayX = Mathf.Sin(scAnimClock * 2.2f) * 0.004f * (1f - scAdsBlend * 0.85f);
                    float swayY = Mathf.Cos(scAnimClock * 4.4f) * 0.003f * (1f - scAdsBlend * 0.85f);
                    float rec = scRecoil;
                    if (scFirstPerson)
                    {
                        Vector3 hipPos = new Vector3(.20f + swayX, -.26f + swayY, .44f - .032f * rec);
                        Vector3 adsPos = new Vector3(swayX, -adsY + swayY, .35f - .024f * rec);
                        showcaseGun.transform.localPosition = Vector3.Lerp(hipPos, adsPos, scAdsBlend);
                        showcaseGun.transform.localRotation = Quaternion.Slerp(Quaternion.Euler(-2.8f * rec, -7f, 0f), Quaternion.Euler(-2.0f * rec, 0f, 0f), scAdsBlend);
                    }
                    if (scCritBody) { scCritBody.localPosition = Vector3.zero; scCritBody.localScale = new Vector3(1f + .05f * rec, 1f + .04f * rec, 1f - .08f * rec); scCritBody.localRotation = Quaternion.identity; }
                    if (scCritHandL) { scCritHandL.localPosition = new Vector3(-.085f, .02f, hzF); scCritHandL.localRotation = Quaternion.Euler(28f, 34f, -38f); }
                    if (scCritHandR) { scCritHandR.localPosition = new Vector3(.085f, .02f, hzB); scCritHandR.localRotation = Quaternion.Euler(26f, -32f, 36f); }
                    Students.SetNaiwaPose(scCritRenderer, 0f, 0f, 0f);
                }
            }
            else if (scTab == 2 && showcaseGun)
            {
                if (showcaseStage) showcaseStage.SetActive(!scFirstPerson);
                bool isBike = scGearIdx >= 3;
                if (scFirstPerson)
                {
                    if (showcaseGun.transform.parent != showcaseCam.transform) showcaseGun.transform.SetParent(showcaseCam.transform, false);
                    showcaseCam.transform.SetPositionAndRotation(ShowcaseOrigin + new Vector3(0, 1.5f, 0), Quaternion.identity);
                    showcaseCam.fieldOfView = 72f;
                    if (isBike)
                    {
                        float steer = scGearPlay ? Mathf.Sin(scAnimClock * 2.2f) * 20f : 0f;
                        float ped = scGearPlay ? Mathf.Sin(scAnimClock * 7f) * .008f : 0f;
                        showcaseGun.transform.localPosition = new Vector3(0, -.28f + ped, .45f);
                        showcaseGun.transform.localRotation = Quaternion.Euler(6f, steer * .72f, -steer * .35f);
                    }
                    else if (scGearIdx == 0 && scGearPlay)
                    {
                        float u = (scAnimClock % 0.9f) / 0.36f;
                        if (u <= 1f)
                        {
                            float px, py, pz, rx, ry, rz;
                            if (u < 0.28f) { float a = u / 0.28f; px = .29f + .06f * a; py = -.21f + .11f * a; pz = .49f - .14f * a; rx = 30f - 48f * a; ry = -34f + 12f * a; rz = -14f - 16f * a; }
                            else if (u < 0.66f) { float a = (u - 0.28f) / 0.38f; float snap = Mathf.Sin(a * Mathf.PI * 0.5f); px = Mathf.Lerp(.35f, .11f, snap); py = Mathf.Lerp(-.10f, -.16f, snap); pz = Mathf.Lerp(.35f, .76f, snap); rx = Mathf.Lerp(-18f, 92f, snap); ry = Mathf.Lerp(-22f, -44f, snap); rz = Mathf.Lerp(-30f, 32f, snap); }
                            else { float a = (u - 0.66f) / 0.34f; px = Mathf.Lerp(.11f, .29f, a); py = Mathf.Lerp(-.16f, -.21f, a); pz = Mathf.Lerp(.76f, .49f, a); rx = Mathf.Lerp(92f, 30f, a); ry = Mathf.Lerp(-44f, -34f, a); rz = Mathf.Lerp(32f, -14f, a); }
                            showcaseGun.transform.localPosition = new Vector3(px, py, pz);
                            showcaseGun.transform.localRotation = Quaternion.Euler(rx, ry, rz);
                        }
                        else { showcaseGun.transform.localPosition = new Vector3(.29f, -.21f, .49f); showcaseGun.transform.localRotation = Quaternion.Euler(30, -34, -14); }
                    }
                    else
                    {
                        float cyc = scGearPlay ? (scAnimClock % 0.85f) / 0.23f : 2f;
                        float k = cyc <= 1f ? Mathf.Sin(cyc * Mathf.PI) : 0f;
                        showcaseGun.transform.localPosition = new Vector3(.29f - .19f * k, -.21f + .16f * k, .49f + k * .26f);
                        showcaseGun.transform.localRotation = Quaternion.Euler(30 + 55 * k, -34, -14 + 60 * k);
                    }
                }
                else
                {
                    if (showcaseGun.transform.parent != null) showcaseGun.transform.SetParent(null, false);
                    showcaseGun.transform.position = ShowcaseOrigin + new Vector3(0f, 1.10f, 0f);
                    showcaseGun.transform.rotation = Quaternion.identity;
                    showcaseCam.fieldOfView = 45f;
                    Vector3 focus = ShowcaseOrigin + new Vector3(0f, 1.10f, 0f);
                    Quaternion orbit = Quaternion.Euler(scPitch, scYaw, 0f);
                    showcaseCam.transform.position = focus - orbit * Vector3.forward * Mathf.Clamp(scDist * 0.45f, 0.55f, 1.8f);
                    showcaseCam.transform.LookAt(focus);
                }
            }
        }

        void DrawShowcasePage(float h)
        {
            Box(0, 0, width, h, new Color(.03f, .04f, .065f, .96f));

            // Left control panel
            float lx = 26f, lw = 340f;
            Card(lx, 22f, lw, 676f, Gold);
            if (Tap(lx + 14, 36, 92, 34, "<  返回", Color.clear, White, 16))
            {
                ClearShowcaseObjects();
                Lighting();
                OpenMenuPage(0);
                return;
            }
            Label(lx + 114, 40, 210, "动画展示 · 测试模式", 18, Gold);
            Box(lx + 14, 78, lw - 28, 1, BorderCol);

            // 3 Top Category Tabs
            string[] tabs = { "怪与人物", "小怪枪械", "装备骑行" };
            for (int i = 0; i < 3; i++)
            {
                bool active = scTab == i;
                if (Tap(lx + 14 + i * 105, 88, 100, 34, tabs[i], active ? Gold : InkSoft, active ? InkDeep : White, 14))
                {
                    if (scTab != i) { scTab = i; RebuildShowcaseSubject(); }
                }
            }

            if (scTab == 0)
            {
                Label(lx + 16, 134, 300, "选择模型 (" + (scModelIdx + 1) + " / " + ScRoles.Length + ")", 14, Fog);
                if (Tap(lx + 14, 162, 54, 36, "<", InkSoft, White, 18)) { scModelIdx = (scModelIdx + ScRoles.Length - 1) % ScRoles.Length; RebuildShowcaseSubject(); }
                Label(lx + 72, 168, 196, ScRoleNames[scModelIdx], 15, White, true);
                if (Tap(lx + 272, 162, 54, 36, ">", InkSoft, White, 18)) { scModelIdx = (scModelIdx + 1) % ScRoles.Length; RebuildShowcaseSubject(); }

                // Quick grid of the entire cast
                for (int i = 0; i < ScRoles.Length; i++)
                {
                    int col = i % 2, row = i / 2;
                    bool sel = scModelIdx == i;
                    if (Tap(lx + 14 + col * 158, 208 + row * 33, 152, 30, ScRoleNames[i], sel ? new Color(.30f, .24f, .06f, .95f) : InkSoft, sel ? Gold : White, 13))
                    {
                        scModelIdx = i; RebuildShowcaseSubject();
                    }
                }

                Box(lx + 14, 412, lw - 28, 1, BorderCol);
                Label(lx + 16, 422, 300, "切换动作状态", 14, Fog);
                for (int i = 0; i < ScModelAnims.Length; i++)
                {
                    int col = i % 2, row = i / 2;
                    bool sel = scModelAnim == i;
                    if (Tap(lx + 14 + col * 158, 450 + row * 38, 152, 32, ScModelAnims[i], sel ? Gold : InkSoft, sel ? InkDeep : White, 13))
                        scModelAnim = i;
                }

                if (scModelIdx < 4)
                {
                    if (Tap(lx + 14, 570, lw - 28, 34, scShowScaleRef ? "● 已显示玩家身高参照" : "○ 显示玩家身高参照", InkSoft, scShowScaleRef ? Gold : Fog, 13))
                    {
                        scShowScaleRef = !scShowScaleRef; RebuildShowcaseSubject();
                    }
                    string atkNote = scModelIdx == 0 ? "攻击动作：用头蓄力冲撞" : "攻击动作：捧腹大笑（抱肚仰身狂笑）";
                    Label(lx + 16, 610, 310, atkNote, 12, Fog);
                }
            }
            else if (scTab == 1)
            {
                Label(lx + 16, 136, 300, "选择小怪模型武器", 14, Fog);
                for (int i = 0; i < 4; i++)
                {
                    int col = i % 2, row = i / 2;
                    bool sel = scCritIdx == i;
                    if (Tap(lx + 14 + col * 158, 166 + row * 42, 152, 36, ScCritLabels[i], sel ? new Color(.30f, .24f, .06f, .95f) : InkSoft, sel ? Gold : White, 14))
                    {
                        scCritIdx = i; RebuildShowcaseSubject();
                    }
                }

                Box(lx + 14, 260, lw - 28, 1, BorderCol);
                Label(lx + 16, 270, 300, "武器持握 / 开镜 / 换弹动画", 14, Fog);
                for (int i = 0; i < ScCritModes.Length; i++)
                {
                    bool sel = scCritMode == i;
                    string modeLabel = (i == 2 && scCritIdx == 3) ? "3 发散射喷子开火"
                        : (i == 3 && scCritIdx == 3) ? "R 拉尾回弹叫两声换弹"
                        : (i == 3 && scCritIdx != 2) ? "R 转身捧腹大笑换弹"
                        : ScCritModes[i];
                    if (Tap(lx + 14, 302 + i * 44, lw - 28, 36, modeLabel, sel ? Gold : InkSoft, sel ? InkDeep : White, 14))
                    {
                        scCritMode = i; scAnimClock = 0f;
                    }
                }

                Box(lx + 14, 488, lw - 28, 1, BorderCol);
                Label(lx + 16, 498, 300, "观察视角切换", 14, Fog);
                if (Tap(lx + 14, 528, 152, 36, "第一人称视角", scFirstPerson ? Gold : InkSoft, scFirstPerson ? InkDeep : White, 14)) scFirstPerson = true;
                if (Tap(lx + 172, 528, 152, 36, "360° 自由检视", !scFirstPerson ? Gold : InkSoft, !scFirstPerson ? InkDeep : White, 14)) { scFirstPerson = false; scYaw = 135f; scPitch = 14f; }
                string tip1 = scCritIdx == 2 ? "左手握前两条腿 · 右手握后两条腿" : scCritIdx == 3 ? "3发散射喷子 (近一枪死 / 远衰减散射)" : "左手握前两条腿 · 右手握后两条腿";
                string tip2 = scCritIdx == 2 ? "双耳居中对准单点 · R 挤压并回头叫两声" : scCritIdx == 3 ? "R 长拉尾巴弹回 · 转身叫两声换弹" : "R 转过来面朝玩家捧腹大笑换弹";
                Label(lx + 16, 574, 310, tip1, 12, Fog);
                Label(lx + 16, 596, 310, tip2, 12, Fog);
            }
            else
            {
                Label(lx + 16, 136, 300, "选择常规装备与骑行车把", 14, Fog);
                for (int i = 0; i < ScGearLabels.Length; i++)
                {
                    bool sel = scGearIdx == i;
                    if (Tap(lx + 14, 166 + i * 44, lw - 28, 36, ScGearLabels[i], sel ? Gold : InkSoft, sel ? InkDeep : White, 14))
                    {
                        scGearIdx = i; RebuildShowcaseSubject();
                    }
                }
                Box(lx + 14, 396, lw - 28, 1, BorderCol);
                if (Tap(lx + 14, 412, lw - 28, 36, scGearPlay ? "● 正在循环播放动作" : "○ 静置展示", InkSoft, scGearPlay ? Gold : White, 14)) scGearPlay = !scGearPlay;
                if (Tap(lx + 14, 462, 152, 36, "第一人称视角", scFirstPerson ? Gold : InkSoft, scFirstPerson ? InkDeep : White, 14)) scFirstPerson = true;
                if (Tap(lx + 172, 462, 152, 36, "360° 自由检视", !scFirstPerson ? Gold : InkSoft, !scFirstPerson ? InkDeep : White, 14)) { scFirstPerson = false; scYaw = 140f; scPitch = 12f; }
            }

            // Bottom camera zoom buttons
            if (Tap(lx + 14, 646, 98, 34, "拉近 (+)", InkSoft, White, 13)) scDist = Mathf.Clamp(scDist - 0.5f, 1.5f, 6.0f);
            if (Tap(lx + 120, 646, 98, 34, "拉远 (-)", InkSoft, White, 13)) scDist = Mathf.Clamp(scDist + 0.5f, 1.5f, 6.0f);
            if (Tap(lx + 226, 646, 100, 34, "重置视角", InkSoft, Gold, 13)) { scYaw = 158f; scPitch = 8f; scDist = 3.2f; }

            // Right 3D interactive preview viewport
            float vx = lx + lw + 20f, vy = 22f, vw = width - vx - 26f, vh = 676f;
            Rect vpRect = new Rect(vx, vy, vw, vh);
            var ev = Event.current;
            bool orbitable = scTab == 0 || !scFirstPerson;
            if (orbitable)
            {
                if (ev.type == EventType.MouseDown && ev.button == 0 && vpRect.Contains(ev.mousePosition))
                {
                    scDragging = true; scLastMouse = ev.mousePosition; ev.Use();
                }
                else if (ev.type == EventType.MouseUp && ev.button == 0) scDragging = false;
                else if (scDragging && ev.type == EventType.MouseDrag)
                {
                    Vector2 d = ev.mousePosition - scLastMouse; scLastMouse = ev.mousePosition;
                    scYaw += d.x * 0.55f;
                    scPitch = Mathf.Clamp(scPitch + d.y * 0.45f, -35f, 55f);
                    ev.Use();
                }
                else if (ev.type == EventType.ScrollWheel && vpRect.Contains(ev.mousePosition))
                {
                    scDist = Mathf.Clamp(scDist + ev.delta.y * 0.25f, 1.5f, 6.0f);
                    ev.Use();
                }
            }

            Box(vx, vy, vw, vh, InkDeep);
            if (showcaseTex) GUI.DrawTexture(vpRect, showcaseTex, ScaleMode.ScaleToFit, false);
            Frame(vx, vy, vw, vh, new Color(1, 1, 1, .30f));

            // Draw exact center dot crosshair overlay in first-person weapon preview so user can verify ear ADS alignment!
            if (scTab != 0 && scFirstPerson)
            {
                float cx = vx + vw * 0.5f, cy = vy + vh * 0.5f;
                Color dotCol = (scTab == 1 && scCritMode == 1) ? Gold : White;
                Box(cx - 2.5f, cy - 2.5f, 5f, 5f, new Color(0, 0, 0, .65f));
                Box(cx - 1.5f, cy - 1.5f, 3f, 3f, dotCol);
            }

            string tip = orbitable ? "左键拖拽 360° 旋转   ·   滚轮缩放   ·   测试模式" : "第一人称实机视角预览（可切换右侧 360° 自由检视）";
            ShadowLabel(vx + 16, vy + vh - 30, vw - 32, tip, 13, Fog, true);
        }
    }
}
#endif
