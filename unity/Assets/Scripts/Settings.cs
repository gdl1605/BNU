using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame
    {
        int sensitivityControl;
        bool sensitivityChanged;

        float SettingValue(bool ads)=>ads?profile.adsSensitivity:profile.sensitivity;
        void SetSettingValue(bool ads,float value)
        {
            value=Mathf.Round(Mathf.Clamp(value,.10f,3f)*100f)/100f;
            if(Mathf.Abs(SettingValue(ads)-value)<.0001f)return;
            if(ads)profile.adsSensitivity=value;else profile.sensitivity=value;
            sensitivityChanged=true;
        }
        void CommitSettingDrag()
        {
            if(GUIUtility.hotControl==sensitivityControl)GUIUtility.hotControl=0;
            sensitivityControl=0;
            if(sensitivityChanged){sensitivityChanged=false;Store();}
        }
        int SettingTrack(Rect track,bool ads)
        {
            int control=GUIUtility.GetControlID(ads?90319:90318,FocusType.Passive,track);
            var e=Event.current;
            var kind=e.GetTypeForControl(control);
            // Screen coordinates enter once through the inverse drawing matrix.
            // This keeps the track and thumb aligned with the scaled gameplay HUD.
            Vector2 mouse=GUI.matrix.inverse.MultiplyPoint3x4(new Vector3(Input.mousePosition.x,Screen.height-Input.mousePosition.y,0));
            if(kind==EventType.MouseDown && e.button==0 && track.Contains(mouse))
            {
                sensitivityControl=control;sensitivityChanged=false;GUIUtility.hotControl=control;
                SetSettingValue(ads,Mathf.Lerp(.10f,3f,Mathf.Clamp01((mouse.x-track.x)/track.width)));
                e.Use();
            }
            if(GUIUtility.hotControl==control && kind==EventType.MouseDrag)
            {
                SetSettingValue(ads,Mathf.Lerp(.10f,3f,Mathf.Clamp01((mouse.x-track.x)/track.width)));
                e.Use();
            }
            if(sensitivityControl==control &&
               (e.rawType==EventType.MouseUp && e.button==0 || kind==EventType.Ignore || e.type==EventType.Repaint && !Input.GetMouseButton(0)))
            {
                bool release=e.rawType==EventType.MouseUp && e.button==0;
                CommitSettingDrag();
                if(release)e.Use();
            }
            return control;
        }
        void SensitivitySlider(float x,float y,bool ads)
        {
            var track=new Rect(x+153,y+4,237,28);
            int control=SettingTrack(track,ads);
            float value=SettingValue(ads);
            float fill=Mathf.Clamp01((value-.10f)/2.9f);
            bool dragging=sensitivityControl==control;
            var tint=ads?cyan:orange;
            Text(x,y,110,36,ads?"开镜瞄准":"常规视角",15,white,true);
            Fill(track.x,y+17,track.width,3,new Color(.2f,.3f,.34f));
            Fill(track.x,y+17,track.width*fill,3,tint);
            Fill(track.x+track.width*(.9f/2.9f),y+23,1,4,muted);
            Fill(track.x+track.width*fill-4,y+10,8,17,dragging?white:tint);
            Text(x+400,y,79,36,value.ToString("0.00")+"×",17,dragging?white:tint,true,TextAnchor.MiddleCenter);
            if(Button(x+114,y+3,29,30,"−"))
            {
                sensitivityChanged=false;SetSettingValue(ads,value-.05f);
                if(sensitivityChanged){sensitivityChanged=false;Store();}
            }
            if(Button(x+488,y+3,36,30,"+"))
            {
                sensitivityChanged=false;SetSettingValue(ads,value+.05f);
                if(sensitivityChanged){sensitivityChanged=false;Store();}
            }
        }
        void SettingsRow(float x,float y)
        {
            SensitivitySlider(x,y,false);
            SensitivitySlider(x,y+40,true);
            if(Button(x,y+84,250,32,profile.muted?"音效    已关闭":"音效    已开启"))
            {
                profile.muted=!profile.muted;
                Store();
                if(!profile.muted)PlayTone("loot");
            }
            if(Button(x+262,y+84,262,32,"恢复默认灵敏度"))
            {
                profile.sensitivity=profile.adsSensitivity=1f;
                sensitivityChanged=false;
                Store();
            }
        }
        int nativeSettingsTab;

        void NativeSettingsStep(bool ads,float step)
        {
            sensitivityChanged=false;SetSettingValue(ads,SettingValue(ads)+step);
            if(sensitivityChanged){sensitivityChanged=false;Store();}
        }
        void NativeSettingsSlider(float x,float y,bool ads)
        {
            const float w=532;
            var tint=ads?cyan:orange;
            Text(x,y,w-115,31,ads?"开镜灵敏度":"常规灵敏度",18,white);
            Text(x+w-114,y,114,31,SettingValue(ads).ToString("0.00")+"×",23,tint,true,TextAnchor.MiddleRight);
            var track=new Rect(x+49,y+39,w-98,33);
            int control=SettingTrack(track,ads);
            bool dragging=sensitivityControl==control;
            float fraction=Mathf.Clamp01((SettingValue(ads)-.10f)/2.9f),lineY=y+55;
            Fill(track.x,lineY,track.width,3,new Color(.27f,.34f,.37f));
            Fill(track.x,lineY,track.width*fraction,3,tint);
            Fill(track.x+track.width*(.9f/2.9f),lineY+9,1,5,new Color(.65f,.72f,.74f,.50f));
            float thumb=track.x+track.width*fraction;
            Fill(thumb-7,lineY-8,14,19,new Color(.06f,.11f,.14f));
            Fill(thumb-4,lineY-5,8,13,dragging?white:tint);
            if(Button(x,y+38,32,34,"−"))NativeSettingsStep(ads,-.05f);
            if(Button(x+w-32,y+38,32,34,"+"))NativeSettingsStep(ads,.05f);
        }
        bool NativeSettingsTab(float x,float y,float w,string title,int tab)
        {
            var bounds=new Rect(x,y,w,55);
            bool hover=bounds.Contains(Event.current.mousePosition),active=nativeSettingsTab==tab;
            Text(x,y,w,55,title,18,active?white:hover?white:muted,active,TextAnchor.MiddleCenter);
            if(active)Fill(x+14,y+54,w-28,2,orange);
            return GUI.Button(bounds,GUIContent.none,GUIStyle.none);
        }
        void NativeSettingsBinding(float x,float y,string key,string action)
        {
            Keycap(x,y+5,75,key);
            Text(x+89,y,166,33,action,16,white);
        }
        void NativePanel(bool paused)
        {
            Fill(0,0,width,height,new Color(.018f,.039f,.052f,.70f));
            FrontGradient(.57f);
            float x=(width-1120)*.5f,y=(height-510)*.5f;
            float right=x+500,panelY=y+16;
            var locationTint=new Color(.72f,.78f,.80f);
            // Summary lives directly on the scene; the controls occupy a separate, quiet surface.
            Stroke(x+3,y+47,x+3,y+36,1.7f,orange);
            Stroke(x-1,y+40,x+3,y+35,1.7f,orange);
            Stroke(x+7,y+40,x+3,y+35,1.7f,orange);
            Text(x+22,y+24,150,35,"京师广场",16,locationTint);
            Fill(x+142,y+34,1,17,new Color(.65f,.74f,.77f,.42f));
            Text(x+158,y+24,216,35,paused?(round.HighRisk?"高危合约":"标准行动"):"京师回收线",16,locationTint);
            Text(x-3,y+75,443,80,paused?"行动暂停":"操控与设置",46,white,true);
            if(paused)
            {
                Text(x,y+183,171,29,"剩余时间",14,muted);
                Text(x,y+214,171,47,Clock(round.TimeLeft),32,white,true);
                Fill(x+179,y+190,1,66,new Color(.65f,.74f,.77f,.34f));
                Text(x+207,y+183,210,29,"携带价值",14,muted);
                Text(x+207,y+214,210,47,round.Value.ToString("N0"),32,gold,true);
            }
            else
            {
                Text(x,y+190,386,32,"按自己的习惯调整视角。",18,muted);
                Text(x,y+229,386,28,"设置会随配装自动保存",14,muted);
            }
            if(Button(x,y+326,341,60,paused?"继续行动":"返回大厅",true))
            {
                CommitSettingDrag();
                if(paused)SetMode(ScreenMode.Action);else showingHelp=false;
                return;
            }
            Keycap(x+355,y+344,54,"Esc");
            if(paused)
            {
                var leave=new Rect(x,y+406,200,36);
                bool hover=leave.Contains(Event.current.mousePosition);
                Stroke(x+1,y+419,x+12,y+419,1.3f,hover?orange:muted);
                Stroke(x+8,y+415,x+12,y+419,1.3f,hover?orange:muted);
                Stroke(x+8,y+423,x+12,y+419,1.3f,hover?orange:muted);
                Text(x+27,y+406,176,36,"放弃本局物资",16,hover?white:muted);
                if(GUI.Button(leave,GUIContent.none,GUIStyle.none))
                {
                    CommitSettingDrag();round.Result=Outcome.Abandoned;Finish();return;
                }
            }
            SurfaceBox(right,panelY,596,442,true);
            if(NativeSettingsTab(right+24,panelY+5,172,"操控设置",0)){CommitSettingDrag();nativeSettingsTab=0;}
            if(NativeSettingsTab(right+213,panelY+5,172,"按键指南",1)){CommitSettingDrag();nativeSettingsTab=1;}
            Rule(right+28,panelY+61,540);
            if(nativeSettingsTab==0)
            {
                NativeSettingsSlider(right+32,panelY+91,false);
                NativeSettingsSlider(right+32,panelY+201,true);
                Rule(right+32,panelY+313,532);
                if(Button(right+32,panelY+341,245,48,profile.muted?"音效    已关闭":"音效    已开启"))
                {
                    profile.muted=!profile.muted;Store();if(!profile.muted)PlayTone("loot");
                }
                if(Button(right+292,panelY+341,272,48,"重置灵敏度"))
                {
                    CommitSettingDrag();profile.sensitivity=profile.adsSensitivity=1;sensitivityChanged=false;Store();
                }
                Text(right+33,panelY+402,530,25,"拖动滑条精确调整，默认值为 1.00×",13,muted);
            }
            else
            {
                string[] keys={"WASD","鼠标","Shift","空格","X","C","左键","右键","1 / 3","I","R","Q","E","F","M","T"};
                string[] actions={"移动","转向","冲刺","跳跃 / 攀爬","蹲伏 / 滑铲","闪避","射击 / 横斩","瞄准 / 重刺","切枪 / 切刀","检视武器","换弹","治疗","长按搜箱 / 撤离","扫描","地图 / 背包","切换目标"};
                for(int n=0;n<keys.Length;n++)
                    NativeSettingsBinding(right+31+(n%2)*275,panelY+83+(n/2)*40,keys[n],actions[n]);
            }
            Text(x,y+477,493,27,"校园模型改编自 Xiang-Sanshan",13,muted);
            if(Button(right+74,y+477,188,31,"校园原作"))
                Application.OpenURL("https://github.com/Xiang-Sanshan/bnu-jingshi-blender");
            if(Button(right+280,y+477,266,31,"CC BY 4.0 与修改记录"))
                Application.OpenURL("https://github.com/gdl1605/BNU/blob/project/extraction/docs/project/README.md");
        }
    }
}
