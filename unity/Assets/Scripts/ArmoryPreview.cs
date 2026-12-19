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
        int armoryPage,armoryDragControl;
        Vector2 armoryDragLast;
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
                portrait=new RenderTexture(1176,886,24){name="战备检视"};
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
                mount.localPosition=OperatorRig.PreviewMount;
                mount.localRotation=OperatorRig.PreviewTilt;
                mount.localScale=Vector3.one*OperatorRig.PreviewSize;
                portraitWeapon=new OperatorRig();
                portraitWeapon.Build(mount,weapon,role,false,tier);
                var pedestal=GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                pedestal.name="装备展示台";
                pedestal.transform.SetParent(portraitModel.transform,false);
                pedestal.transform.localPosition=new Vector3(0,-1.354f,0);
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
            var hit=new Rect(rect.x+4,rect.y+67,rect.width-8,rect.height-112);
            int control=GUIUtility.GetControlID(11683,FocusType.Passive,hit);
            Vector2 mouse=GUI.matrix.inverse.MultiplyPoint3x4(new Vector3(Input.mousePosition.x,Screen.height-Input.mousePosition.y,0));
            var kind=e.GetTypeForControl(control);
            if(kind==EventType.MouseDown && e.button==0 && hit.Contains(mouse))
            {portraitDragging=true;armoryDragControl=control;armoryDragLast=mouse;GUIUtility.hotControl=control;e.Use();}
            if(kind==EventType.ScrollWheel && rect.Contains(mouse))
            {portraitZoom=Mathf.Clamp(portraitZoom+e.delta.y*.055f,.58f,1.38f);e.Use();}
            if(portraitDragging && kind==EventType.MouseDrag)
            {
                var delta=mouse-armoryDragLast;armoryDragLast=mouse;
                portraitYaw+=delta.x*.62f;portraitPitch=Mathf.Clamp(portraitPitch+delta.y*.38f,-27,27);e.Use();
            }
            if(armoryDragControl==control && (e.rawType==EventType.MouseUp || kind==EventType.Ignore || e.type==EventType.Repaint && !Input.GetMouseButton(0)))
            {portraitDragging=false;armoryDragControl=0;if(GUIUtility.hotControl==control)GUIUtility.hotControl=0;}
            if(e.type!=EventType.Repaint) return;
            var role=Array.Find(rules.operators,o=>o.id==profile.operatorId);
            var weapon=Array.Find(rules.guns,g=>g.id==profile.gun);
            PreparePortrait(role,weapon);
            float drift=portraitDragging?0:Mathf.Sin(Time.unscaledTime*.55f)*(inspectWeapon?1.8f:1.0f);
            portraitModel.transform.rotation=Quaternion.Euler(portraitPitch,portraitYaw+drift,0);
            // The operator rotates around the torso. A vertical pivot keeps its boots within the frame.
            if(!inspectWeapon) portraitModel.transform.position=new Vector3(0,-30,0)+new Vector3(0,-.39f,0)-portraitModel.transform.rotation*new Vector3(0,-.39f,0);
            else portraitModel.transform.position=new Vector3(0,-30,0);
            var center=new Vector3(0,-30+(inspectWeapon?0:-.39f+Mathf.Max(0,1-portraitZoom)*.96f),0);
            portraitCamera.transform.position=center+Vector3.back*3;
            portraitCamera.transform.rotation=Quaternion.identity;
            portraitCamera.orthographicSize=(inspectWeapon?Mathf.Max(.24f,framing*.84f/(rect.width/rect.height)):1.07f)*portraitZoom;
            portraitCamera.aspect=rect.width/rect.height;
            portraitCamera.targetTexture=portrait;
            portraitModel.SetActive(true);
            portraitCamera.Render();
            portraitModel.SetActive(false);
            portraitCamera.targetTexture=null;
            GUI.DrawTexture(rect,portrait,ScaleMode.StretchToFill,true);

        }
        bool ArmoryChoice(float x,float y,float w,float h,string title,string detail,Color tint,bool selected)
        {
            var area=new Rect(x,y,w,h);
            bool hover=area.Contains(Event.current.mousePosition);
            if(selected || hover)Fill(x,y,w,h,new Color(.22f,.28f,.30f,selected?.58f:.3f));
            if(selected){Fill(x,y+8,3,h-16,orange);Stroke(x+w-28,y+17,x+w-23,y+22,1.6f,orange);Stroke(x+w-23,y+22,x+w-15,y+12,1.6f,orange);}
            Text(x+17,y+7,w-62,27,title,18,white,selected);
            Text(x+17,y+36,w-39,h-39,detail,14,muted);
            Rule(x+17,y+h-1,w-34);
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
            string line=tier>=3?"抑制器已实装  ·  带物资撤离 "+runs+" 次":
                "带物资撤离 "+runs+" / "+Profile.ModGoal(tier+1)+" 次  ·  下级 "+Profile.ModName(tier+1);
            Text(x,y,w-108,29,line,14,tier>=3?gold:muted);
            float right=x+w-94;
            for(int i=0;i<6;i++)
            {
                bool milestone=i==0 || i==2 || i==5;
                float h=milestone?7:4;
                Fill(right+i*16,y+15-h*.5f,11,h,runs>i?(milestone?gold:mint):slate);
            }
        }
        void ArmoryPage(int page)
        {
            armoryPage=page;
            if(page<2)SetInspect(page);
        }
        void ArmoryStat(float x,float y,float w,string caption,string value)
        {
            Text(x,y,w,22,caption,13,muted);
            Text(x,y+24,w,34,value,27,white,true);
        }
        void Loadout()
        {
            Fill(0,0,width,height,new Color(.025f,.036f,.043f,.96f));
            float x=(width-1200)*.5f,y=(height-672)*.5f;
            var role=Array.Find(rules.operators,o=>o.id==profile.operatorId);
            var weapon=Array.Find(rules.guns,g=>g.id==profile.gun);
            Text(x,y+3,620,58,"战备仓库",40,white,true);
            Text(x+850,y+6,350,22,"回收币",13,muted,false,TextAnchor.MiddleRight);
            Text(x+850,y+29,350,36,profile.credits.ToString(),29,gold,true,TextAnchor.MiddleRight);
            Rule(x,y+77,1200);
            var preview=new Rect(x,y+93,618,466);
            DrawPortrait(preview);
            FrameLine(preview.x,preview.y,preview.width,preview.height,new Color(.64f,.72f,.73f,.14f));
            Text(x+23,y+106,280,37,inspectBlade?"折光":inspectWeapon?weapon.name.Split('·')[0].Trim():role.name,30,white,true);
            Text(x+24,y+145,280,25,inspectBlade?"战术刀":inspectWeapon?weapon.name.Contains("·")?weapon.name.Split('·')[1].Trim():"主武器":role.role,15,muted);
            for(int i=0;i<3;i++)
            {
                var tab=new Rect(x+385+i*71,y+108,68,31);
                Text(tab.x,tab.y,68,31,i==0?"整装":i==1?"枪械":"刀具",14,inspectMode==i?white:muted,inspectMode==i,TextAnchor.MiddleCenter);
                if(inspectMode==i)Fill(tab.x+14,tab.y+32,40,2,orange);
                if(GUI.Button(tab,GUIContent.none,GUIStyle.none))SetInspect(i);
            }
            Text(x+23,y+518,405,28,"拖动旋转  ·  滚轮缩放",13,muted);
            if(Button(x+518,y+516,77,30,"重置")){portraitYaw=inspectWeapon?-18:16;portraitPitch=0;portraitZoom=1;}
            if(!inspectBlade)GunProgress(x+17,y+565,588,weapon);
            else Text(x+20,y+565,580,29,"左键横斩   94 伤害      右键重刺   175 伤害",14,muted);
            float rx=x+648;
            string[] pages={"角色","武器","永久升级"};
            for(int i=0;i<3;i++)
            {
                var tab=new Rect(rx+i*184,y+95,176,46);
                Text(tab.x,tab.y,tab.width,44,pages[i],18,armoryPage==i?white:muted,armoryPage==i,TextAnchor.MiddleCenter);
                if(armoryPage==i)Fill(tab.x+16,tab.y+45,tab.width-32,2,orange);
                if(GUI.Button(tab,GUIContent.none,GUIStyle.none))ArmoryPage(i);
            }
            if(armoryPage==0)
            {
                for(int i=0;i<rules.operators.Length;i++)
                {
                    var op=rules.operators[i];
                    if(ArmoryChoice(rx,y+156+i*73,552,65,op.name+"  /  "+op.role,op.trait,orange,profile.operatorId==op.id))
                    {profile.operatorId=op.id;SetInspect(0);Store();PlayTone("loot");}
                }
                Text(rx+17,y+535,520,35,"角色与武器自由搭配，选择后即刻装备。",14,muted);
            }
            else if(armoryPage==1)
            {
                for(int i=0;i<rules.guns.Length;i++)
                {
                    var g=rules.guns[i];
                    string detail=(g.pellets>1?g.damage+" × "+g.pellets:g.damage.ToString())+" 伤害      "+g.size+" 发      "+g.zoom+"× 瞄准";
                    if(ArmoryChoice(rx,y+156+i*61,552,55,g.name,detail,orange,profile.gun==g.id))
                    {profile.gun=g.id;SetInspect(1);Store();PlayTone("loot");}
                }
                Text(rx+17,y+535,520,35,"携带这把枪成功撤离，将自动获得改装。",14,muted);
            }
            else
            {
                for(int i=0;i<rules.upgrades.Length;i++)
                {
                    var u=rules.upgrades[i];bool owned=profile.Owns(u.id);float uy=y+156+i*113;
                    SurfaceBox(rx,uy,552,101);
                    Text(rx+18,uy+13,310,31,u.name,20,white,true);
                    Text(rx+18,uy+49,334,33,u.effect,15,muted);
                    if(Button(rx+372,uy+31,162,41,owned?"已装配":u.price+" 币"))
                    {
                        if(!owned && profile.credits>=u.price){profile.Buy(u);Store();PlayTone("loot");purchaseNotice=u.name+"已装配";}
                        else purchaseNotice=owned?"装备已启用":"回收币 "+profile.credits+" / "+u.price;
                        purchaseNoticeUntil=Time.unscaledTime+2.5f;
                    }
                }
                if(Time.unscaledTime<purchaseNoticeUntil)Text(rx+17,y+507,520,35,purchaseNotice,15,gold);
            }
            Rule(x,y+605,1200);
            if(Button(x,y+623,174,49,"返回大厅")){Store();portraitDragging=false;SetMode(ScreenMode.Lobby);return;}
            ArmoryStat(x+207,y+611,110,"生命",(role.hp+(profile.armor?30:0)).ToString());
            ArmoryStat(x+335,y+611,110,"背包",(role.slots+(profile.pack?3:0)).ToString());
            ArmoryStat(x+463,y+611,110,"治疗剂",(role.kits+(profile.med?2:0)).ToString());
            if(Button(rx,y+623,552,49,"携带当前装备出发",true)){portraitDragging=false;StartRound();}
        }
        void OnDestroy()
        {
            if(fieldFalloff)Destroy(fieldFalloff);
            if(hudShade)Destroy(hudShade);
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
