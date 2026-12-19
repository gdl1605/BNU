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
        void SensitivitySlider(float x,float y,bool ads)
        {
            var track=new Rect(x+153,y+4,237,28);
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
    }
}
