using UnityEngine;
namespace Jingshi
{
    public sealed partial class RaidGame
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [System.Runtime.InteropServices.DllImport("__Internal")]
        static extern void JingshiFieldMenu(int type,int general,int ads,int muted,int time,int value,int hp,int items);
        [System.Runtime.InteropServices.DllImport("__Internal")]
        static extern int JingshiFieldEvent();
#endif
        bool fieldMenuVisible;
        void OpenSettings()
        {
            showingMore=false;
            showingHelp=true;
            PresentPanel();
        }
        void PresentPanel()
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            bool paused=mode==ScreenMode.Paused;
            fieldMenuVisible=paused || showingHelp;
            WebGLInput.captureAllKeyboardInput=!fieldMenuVisible;
            JingshiFieldMenu(paused?(round.Opponent!=null?4:round.HighRisk?3:1):showingHelp?2:0,
                Mathf.RoundToInt(profile.sensitivity*100),Mathf.RoundToInt(profile.adsSensitivity*100),
                profile.muted?1:0,paused?Mathf.CeilToInt(round.TimeLeft):0,paused?round.Value:0,
                paused?round.Hp:0,paused?round.Bag.Count:0);
#endif
        }

        bool EditPanel(bool pause)
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            if(!fieldMenuVisible)return false;
            int command;
            while((command=JingshiFieldEvent())!=0)
            {
                if(command==1){pause=true;break;}
                if(command==2 && mode==ScreenMode.Paused)
                {
                    round.Result=Outcome.Abandoned;
                    Finish();
                    return true;
                }
                if(command==3){profile.muted=!profile.muted;if(!profile.muted)PlayTone("loot");}
                if(command==4)profile.sensitivity=profile.adsSensitivity=1;
                if(command>=1010 && command<=1300)profile.sensitivity=(command-1000)*.01f;
                if(command>=2010 && command<=2300)profile.adsSensitivity=(command-2000)*.01f;
                Store();
            }
            if(pause)
            {
                if(showingHelp){showingHelp=false;PresentPanel();}
                else SetMode(ScreenMode.Action);
            }
            return true;
#else
            return false;
#endif
        }
    }
}
