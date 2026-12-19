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
        string portraitRole;
        int portraitGun=-1;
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
                portraitCamera.backgroundColor=new Color(.043f,.086f,.118f);
                portraitCamera.cullingMask=1<<9;
                portraitCamera.allowHDR=false;
                portraitCamera.allowMSAA=true;
            }
            if(portraitRole==role.id && portraitGun==weapon.id && builtMode==inspectMode && portraitModel) return;
            ReleasePortraitModel();
            portraitRole=role.id;portraitGun=weapon.id;builtMode=inspectMode;
            portraitModel=new GameObject(inspectWeapon?"武器检视":"回收员检视");
            portraitModel.transform.position=new Vector3(0,-30,0);
            if(inspectWeapon)
            {
                var mount=new GameObject("武器").transform;
                mount.SetParent(portraitModel.transform,false);
                portraitWeapon=new OperatorRig();
                mount.localRotation=inspectBlade?Quaternion.Euler(0,0,-68):Quaternion.Euler(0,90,0);
                if(inspectBlade) portraitWeapon.BuildBlade(mount,role,false);
                else portraitWeapon.Build(mount,weapon,role,false);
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
                portraitWeapon.Build(mount,weapon,role,false);
            }
            foreach(var t in portraitModel.GetComponentsInChildren<Transform>()) t.gameObject.layer=9;
            portraitModel.SetActive(false);
        }
        void DrawPortrait(Rect rect)
        {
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
            portraitCamera.orthographicSize=(inspectWeapon?framing:1.13f)*portraitZoom;
            portraitCamera.aspect=rect.width/rect.height;
            portraitCamera.targetTexture=portrait;
            portraitModel.SetActive(true);
            portraitCamera.Render();
            portraitModel.SetActive(false);
            portraitCamera.targetTexture=null;
            GUI.DrawTexture(rect,portrait,ScaleMode.StretchToFill,false);
            for(int i=0;i<14;i++) Fill(rect.x+10+i*(rect.width-20)/13,rect.y+rect.height-11,1,i%3==0?7:3,new Color(.34f,.65f,.7f,.36f));
        }
        bool ArmoryChoice(float x,float y,float w,float h,string title,string detail,Color tint,bool selected)
        {
            var area=new Rect(x,y,w,h);
            bool hover=area.Contains(Event.current.mousePosition);
            Fill(x,y,w,h,selected?Color.Lerp(panel,tint,.19f):hover?new Color(.12f,.22f,.27f):new Color(.052f,.103f,.139f));
            Fill(x,y,selected?4:2,h,tint);
            Text(x+14,y+8,w-28,28,title,17,selected?white:tint,true);
            Text(x+14,y+37,w-28,h-40,detail,13,muted);
            return GUI.Button(area,GUIContent.none,GUIStyle.none);
        }
        void SetInspect(int next)
        {
            if(inspectMode==next)return;
            inspectMode=next;portraitYaw=inspectWeapon?-18:16;portraitPitch=0;portraitZoom=1;
        }
        void Loadout()
        {
            Fill(0,0,width,height,new Color(.012f,.035f,.051f,.97f));
            float x=(width-1200)*.5f,y=(height-672)*.5f;
            Text(x,y,700,28,"BNU    /    FIELD EQUIPMENT",14,orange,true);
            Text(x,y+29,640,57,"战备仓库",35,white,true);
            Text(x+882,y+31,318,42,"回收币    "+profile.credits,23,gold,true,TextAnchor.MiddleRight);
            Fill(x,y+89,1200,1,new Color(.3f,.45f,.5f,.5f));
            var role=Array.Find(rules.operators,o=>o.id==profile.operatorId);
            var weapon=Array.Find(rules.guns,g=>g.id==profile.gun);
            Text(x,y+104,248,29,"01    选择角色",15,muted,true);
            for(int i=0;i<rules.operators.Length;i++)
            {
                var op=rules.operators[i];
                if(ArmoryChoice(x,y+144+i*78,248,69,op.name+"  /  "+op.role,op.trait,RaidView.ColorOf(op.color),profile.operatorId==op.id))
                {profile.operatorId=op.id;SetInspect(0);Store();PlayTone("loot");}
            }
            float cx=x+266;
            for(int i=0;i<3;i++)
            {
                var tab=new Rect(cx+i*134,y+105,128,32);
                Fill(tab.x,tab.y,tab.width,tab.height,inspectMode==i?new Color(.17f,.28f,.31f):panel);
                Center(tab.x,tab.y,tab.width,32,i==0?"角色全身":i==1?"武器检视":"战术刀",15,inspectMode==i?white:muted);
                if(GUI.Button(tab,GUIContent.none,GUIStyle.none)) SetInspect(i);
            }
            var preview=new Rect(cx,y+145,396,426);
            Fill(preview.x,preview.y,preview.width,preview.height,new Color(.043f,.086f,.118f));
            DrawPortrait(preview);
            Text(cx+14,y+153,367,27,inspectBlade?"折光  /  战术刀":inspectWeapon?weapon.name:role.name+"  /  "+role.role,18,RaidView.ColorOf(role.color),true);
            Text(cx+14,y+180,365,26,inspectBlade?"横斩 94     重刺 175":inspectWeapon?"精密导轨 · 金属与聚合物":"护甲 · 装具 · 全身展示",13,muted);
            Text(cx+13,y+542,310,28,"拖动旋转    滚轮缩放",13,muted);
            if(Button(cx+314,y+535,69,27,"重置")){portraitYaw=inspectWeapon?-18:16;portraitPitch=0;portraitZoom=1;}
            float rx=x+680;
            Text(rx,y+104,520,29,"02    武器配装",15,muted,true);
            for(int i=0;i<rules.guns.Length;i++)
            {
                var g=rules.guns[i];
                string detail=(g.pellets>1?g.damage+"×"+g.pellets:g.damage.ToString())+" 伤害   "+g.size+" 发   "+g.zoom+"×";
                if(ArmoryChoice(rx+(i%2)*264,y+144+(i/2)*79,256,70,g.name,detail,RaidView.ColorOf(g.color),profile.gun==g.id))
                {profile.gun=g.id;if(inspectBlade)SetInspect(1);Store();PlayTone("loot");}
            }
            Text(rx,y+387,520,29,"03    永久升级",15,muted,true);
            for(int i=0;i<rules.upgrades.Length;i++)
            {
                var u=rules.upgrades[i];bool owned=profile.Owns(u.id);
                float uy=y+425+i*46;
                Fill(rx,uy,520,40,owned?new Color(.09f,.22f,.21f):panel);
                Text(rx+13,uy,160,39,u.name,16,owned?mint:white,true);
                Text(rx+165,uy,215,39,u.effect,13,muted);
                if(Button(rx+392,uy+4,118,32,owned?"已装配":u.price+" 币"))
                {
                    if(!owned && profile.credits>=u.price){profile.Buy(u);Store();PlayTone("loot");purchaseNotice="升级已装配";}
                    else purchaseNotice=owned?"装备已启用":"回收币 "+profile.credits+" / "+u.price;
                    purchaseNoticeUntil=Time.unscaledTime+2.5f;
                }
            }
            Fill(x,y+594,1200,1,new Color(.3f,.45f,.5f,.5f));
            if(Button(x,y+613,248,56,"返回大厅")){Store();portraitDragging=false;SetMode(ScreenMode.Lobby);return;}
            Text(cx,y+610,396,31,"生命 "+(role.hp+(profile.armor?30:0))+"    背包 "+(role.slots+(profile.pack?3:0))+"    治疗剂 "+(role.kits+(profile.med?2:0)),15,white,true);
            Text(cx,y+638,396,28,"行动 "+profile.runs+"    撤离 "+profile.escapes+"    最高收益 "+profile.best,13,muted);
            if(Time.unscaledTime<purchaseNoticeUntil) Text(rx,y+568,520,24,purchaseNotice,14,gold,true);
            if(Button(rx,y+613,520,56,"开始行动     〉〉",true)){portraitDragging=false;StartRound();}
        }
        void OnDestroy()
        {
            ReleasePortraitModel();
            if(portraitCamera)Destroy(portraitCamera.gameObject);
            if(portrait){portrait.Release();Destroy(portrait);}
        }
    }
}
