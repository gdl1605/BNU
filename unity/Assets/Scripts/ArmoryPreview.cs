using System;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        RenderTexture portrait;
        Camera portraitCamera;
        GameObject portraitModel;
        OperatorRig portraitBody,portraitWeapon;
        Material pedestalFinish;
        string portraitRole;
        int portraitGun=-1,portraitTier=-1;
        bool portraitDragging;
        int inspectMode,builtMode=-1;
        bool inspectWeapon => inspectMode!=0;
        bool inspectBlade => inspectMode==2;
        float framing;
        float portraitYaw=16,portraitPitch,portraitZoom=1;
        string purchaseNotice;
        float purchaseNoticeUntil;

        void ReleasePortraitModel()
        {
            if(portraitModel) {portraitModel.SetActive(false);Destroy(portraitModel);}
            portraitModel=null;
            portraitBody?.Dispose();portraitWeapon?.Dispose();
            portraitBody=portraitWeapon=null;
            if(pedestalFinish)Destroy(pedestalFinish);pedestalFinish=null;
        }
        void PreparePortrait(Operator role,Gun weapon)
        {
            if(!portrait)
            {
                portrait=new RenderTexture(820,960,24){name="战备检视"};
                portrait.Create();
                var go=new GameObject("战备展示相机");
                portraitCamera=go.AddComponent<Camera>();
                portraitCamera.enabled=false;
                portraitCamera.orthographic=true;
                portraitCamera.nearClipPlane=.01f;
                portraitCamera.farClipPlane=10;
                portraitCamera.clearFlags=CameraClearFlags.SolidColor;
                portraitCamera.backgroundColor=new Color(0,0,0,0);
                portraitCamera.cullingMask=1<<9;
                portraitCamera.allowHDR=false;
                portraitCamera.allowMSAA=true;
            }
            int tier=profile.ModTier(weapon.id);
            if(portraitRole==role.id && portraitGun==weapon.id && portraitTier==tier && builtMode==inspectMode && portraitModel) return;
            ReleasePortraitModel();
            portraitRole=role.id;portraitGun=weapon.id;portraitTier=tier;builtMode=inspectMode;
            portraitModel=new GameObject(inspectWeapon?"武器检视":"回收员检视");
            portraitModel.transform.position=new Vector3(0,-30,0);
            if(inspectWeapon)
            {
                var mount=new GameObject("武器").transform;
                mount.SetParent(portraitModel.transform,false);
                portraitWeapon=new OperatorRig();
                mount.localRotation=inspectBlade?Quaternion.Euler(0,0,-68):Quaternion.Euler(0,90,0);
                if(inspectBlade) portraitWeapon.BuildBlade(mount,role,false);
                else portraitWeapon.Build(mount,weapon,role,false,tier);
                var bounds=mount.GetComponent<MeshRenderer>().bounds;
                mount.position+=portraitModel.transform.position-bounds.center;
                framing=bounds.size.x*.65f;
            }
            else
            {
                portraitBody=new OperatorRig();
                portraitBody.FullBody(portraitModel.transform,role);
                var mount=new GameObject("配装").transform;
                mount.SetParent(portraitModel.transform,false);
                mount.localPosition=new Vector3(.34f,-.111f,-.307f);
                mount.localRotation=Quaternion.Euler(-10,-91,0);
                mount.localScale=Vector3.one*.77f;
                portraitWeapon=new OperatorRig();
                portraitWeapon.Build(mount,weapon,role,false,tier);
                var pedestal=GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                pedestal.name="装备展示台";
                pedestal.transform.SetParent(portraitModel.transform,false);
                pedestal.transform.localPosition=new Vector3(0,-1.37f,0);
                pedestal.transform.localScale=new Vector3(1.04f,.027f,.83f);
                pedestal.GetComponent<Collider>().enabled=false;
                pedestalFinish=new Material(Resources.Load<Shader>("Field"));
                pedestalFinish.color=new Color(.055f,.105f,.13f);
                pedestal.GetComponent<Renderer>().sharedMaterial=pedestalFinish;
            }
            foreach(var t in portraitModel.GetComponentsInChildren<Transform>()) t.gameObject.layer=9;
            portraitModel.SetActive(false);
        }
        void DrawPortrait(Rect rect)
        {
            EnsureStudioTextures();
            GUI.DrawTexture(rect,studioGradient,ScaleMode.StretchToFill);
            GUI.DrawTexture(new Rect(rect.x+rect.width*.14f,rect.y+rect.height*.79f,rect.width*.72f,rect.height*.17f),studioGlow,ScaleMode.StretchToFill,true);
            var e=Event.current;
            if(rect.Contains(e.mousePosition) && !(e.mousePosition.x>rect.xMax-88 && e.mousePosition.y>rect.yMax-42))
            {
                if(e.type==EventType.MouseDown && e.button==0) {portraitDragging=true;e.Use();}
                if(e.type==EventType.ScrollWheel) {portraitZoom=Mathf.Clamp(portraitZoom+e.delta.y*.065f,.58f,1.38f);e.Use();}
            }
            if(e.type==EventType.MouseUp) portraitDragging=false;
            if(portraitDragging && e.type==EventType.MouseDrag)
            {
                portraitYaw+=e.delta.x*.72f;
                portraitPitch=Mathf.Clamp(portraitPitch+e.delta.y*.45f,-27,27);
                e.Use();
            }
            if(e.type!=EventType.Repaint) return;
            var role=Array.Find(rules.operators,o=>o.id==profile.operatorId);
            var weapon=Array.Find(rules.guns,g=>g.id==profile.gun);
            PreparePortrait(role,weapon);
            portraitModel.transform.rotation=Quaternion.Euler(portraitPitch,portraitYaw,0);
            // The operator rotates around the torso. A vertical pivot keeps its boots within the frame.
            if(!inspectWeapon) portraitModel.transform.position=new Vector3(0,-30,0)+new Vector3(0,-.39f,0)-portraitModel.transform.rotation*new Vector3(0,-.39f,0);
            else portraitModel.transform.position=new Vector3(0,-30,0);
            var center=new Vector3(0,-30+(inspectWeapon?0:-.39f),0);
            portraitCamera.transform.position=center+Vector3.back*3;
            portraitCamera.transform.rotation=Quaternion.identity;
            portraitCamera.orthographicSize=(inspectWeapon?framing:1.07f)*portraitZoom;
            portraitCamera.aspect=rect.width/rect.height;
            portraitCamera.targetTexture=portrait;
            portraitModel.SetActive(true);
            portraitCamera.Render();
            portraitModel.SetActive(false);
            portraitCamera.targetTexture=null;
            GUI.DrawTexture(rect,portrait,ScaleMode.StretchToFill,true);
            for(int i=0;i<14;i++) Fill(rect.x+10+i*(rect.width-20)/13,rect.y+rect.height-11,1,i%3==0?7:3,new Color(.34f,.65f,.7f,.36f));
        }
        bool ArmoryChoice(float x,float y,float w,float h,string title,string detail,Color tint,bool selected)
        {
            var area=new Rect(x,y,w,h);
            bool hover=area.Contains(Event.current.mousePosition);
            if(selected || hover)Fill(x,y,w,h,selected?Color.Lerp(new Color(.034f,.083f,.107f),tint,.16f):new Color(.06f,.12f,.15f,.82f));
            Fill(x+12,y+h-1,w-24,1,new Color(.4f,.55f,.59f,.19f));
            if(selected)Fill(x,y+9,3,h-18,tint);
            Text(x+15,y+8,w-33,28,title,17,selected?white:tint,true);
            Text(x+15,y+37,w-29,h-40,detail,13,muted);
            if(selected)Fill(x+w-15,y+18,5,5,tint);
            return GUI.Button(area,GUIContent.none,GUIStyle.none);
        }
        void SetInspect(int next)
        {
            if(inspectMode==next)return;
            inspectMode=next;portraitYaw=inspectWeapon?-18:16;portraitPitch=0;portraitZoom=1;
        }
        void GunProgress(float x,float y,float w,Gun gun)
        {
            int runs=profile.GunRuns(gun.id),tier=profile.ModTier(gun.id);
            string line=tier>=3?"带物资撤离 "+runs+" 次  ·  抑制器已实装":
                "带物资撤离 "+runs+" / "+Profile.ModGoal(tier+1)+"  ·  下级 "+Profile.ModName(tier+1);
            Text(x,y,w-105,28,line,13,tier>=3?gold:muted);
            float right=x+w-94;
            for(int i=0;i<6;i++)
            {
                bool milestone=i==0 || i==2 || i==5;
                float h=milestone?8:5;
                var tint=runs>i?(milestone?gold:mint):new Color(.22f,.31f,.34f);
                Fill(right+i*16,y+15-h*.5f,11,h,tint);
            }
        }
        void Loadout()
        {
            Fill(0,0,width,height,new Color(.008f,.023f,.034f,.96f));
            float x=(width-1200)*.5f,y=(height-672)*.5f;
            Text(x,y,700,28,"战备中心   /   战地改装",14,orange,true);
            Text(x,y+29,640,57,"准备下一次撤离",32,white,true);
            Text(x+882,y+31,318,42,"回收币    "+profile.credits,23,gold,true,TextAnchor.MiddleRight);
            Fill(x,y+89,1200,1,new Color(.3f,.45f,.5f,.5f));
            var role=Array.Find(rules.operators,o=>o.id==profile.operatorId);
            var weapon=Array.Find(rules.guns,g=>g.id==profile.gun);
            Text(x,y+104,222,29,"角色选择",15,muted,true);
            Fill(x,y+144,222,388,new Color(.023f,.055f,.073f,.76f));
            for(int i=0;i<rules.operators.Length;i++)
            {
                var op=rules.operators[i];
                if(ArmoryChoice(x,y+144+i*78,222,69,op.name+"  /  "+op.role,op.trait,RaidView.ColorOf(op.color),profile.operatorId==op.id))
                {profile.operatorId=op.id;SetInspect(0);Store();PlayTone("loot");}
            }
            Text(x+13,y+548,210,26,"角色与武器自由搭配",13,muted);
            float cx=x+240;
            for(int i=0;i<3;i++)
            {
                var tab=new Rect(cx+i*152,y+105,144,32);
                Text(tab.x,tab.y,tab.width,32,i==0?"角色装备":i==1?"主武器":"战术刀",15,inspectMode==i?white:muted,inspectMode==i,TextAnchor.MiddleCenter);
                if(inspectMode==i)Fill(tab.x+23,tab.y+31,tab.width-46,2,orange);
                if(GUI.Button(tab,GUIContent.none,GUIStyle.none))SetInspect(i);
            }
            var preview=new Rect(cx,y+145,448,426);
            DrawPortrait(preview);
            Text(cx+18,y+155,408,27,inspectBlade?"折光  /  战术刀":inspectWeapon?weapon.name:role.name+"  /  "+role.role,18,RaidView.ColorOf(role.color),true);
            Text(cx+18,y+183,408,26,inspectBlade?"横斩 94     重刺 175":inspectWeapon?"拖动检查结构与材质":"护甲、装具与持枪姿态",13,muted);
            Text(cx+18,y+541,330,28,"拖动旋转    滚轮缩放",13,muted);
            if(Button(cx+364,y+535,69,27,"重置")){portraitYaw=inspectWeapon?-18:16;portraitPitch=0;portraitZoom=1;}
            float rx=x+706;
            Text(rx,y+104,494,29,"主武器配装",15,muted,true);
            Fill(rx,y+144,494,228,new Color(.023f,.055f,.073f,.76f));
            for(int i=0;i<rules.guns.Length;i++)
            {
                var g=rules.guns[i];
                string detail=(g.pellets>1?g.damage+"×"+g.pellets:g.damage.ToString())+" 伤害   "+g.size+" 发   "+g.zoom+"×";
                if(ArmoryChoice(rx+(i%2)*253,y+144+(i/2)*79,241,70,g.name,detail,RaidView.ColorOf(g.color),profile.gun==g.id))
                {profile.gun=g.id;SetInspect(1);Store();PlayTone("loot");}
            }
            GunProgress(rx,y+381,494,weapon);
            Text(rx,y+414,494,29,"永久升级",15,muted,true);
            for(int i=0;i<rules.upgrades.Length;i++)
            {
                var u=rules.upgrades[i];bool owned=profile.Owns(u.id);
                float uy=y+451+i*41;
                Fill(rx,uy,494,35,owned?new Color(.06f,.15f,.14f):new Color(.028f,.066f,.084f));
                Text(rx+13,uy,148,34,u.name,15,owned?mint:white,true);
                Text(rx+157,uy,205,34,u.effect,12,muted);
                if(Button(rx+370,uy+3,114,29,owned?"已装配":u.price+" 币"))
                {
                    if(!owned && profile.credits>=u.price){profile.Buy(u);Store();PlayTone("loot");purchaseNotice="升级已装配";}
                    else purchaseNotice=owned?"装备已启用":"回收币 "+profile.credits+" / "+u.price;
                    purchaseNoticeUntil=Time.unscaledTime+2.5f;
                }
            }
            Fill(x,y+594,1200,1,new Color(.3f,.45f,.5f,.5f));
            if(Button(x,y+613,222,56,"返回大厅")){Store();portraitDragging=false;SetMode(ScreenMode.Lobby);return;}
            Text(cx,y+608,448,31,"生命 "+(role.hp+(profile.armor?30:0))+"    背包 "+(role.slots+(profile.pack?3:0))+"    治疗剂 "+(role.kits+(profile.med?2:0)),15,white,true);
            Text(cx,y+638,448,28,hardRaid?"高危合约   ·   03:00   ·   收益 ×1.6":"标准行动   ·   04:00   ·   免费进入",13,hardRaid?frontRed:muted);
            if(Time.unscaledTime<purchaseNoticeUntil) Text(rx,y+571,494,21,purchaseNotice,13,gold,true);
            if(Button(rx,y+613,494,56,"确认配装并部署     〉〉",true)){portraitDragging=false;StartRound();}
        }
        void OnDestroy()
        {
            DisposeAudio();
            if(ocular)Destroy(ocular);
            if(coverArt)Destroy(coverArt);
            ReleasePortraitModel();
            if(studioGradient)Destroy(studioGradient);if(studioGlow)Destroy(studioGlow);if(frontFade)Destroy(frontFade);
            if(portraitCamera)Destroy(portraitCamera.gameObject);
            if(portrait){portrait.Release();Destroy(portrait);}
        }
    }
}
