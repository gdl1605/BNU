using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame : MonoBehaviour
    {
        enum ScreenMode { Lobby, Loadout, Action, Map, Paused, Results }
        const string SaveKey="Jingshi.Profile.1";
        ScreenMode mode;
        Profile profile;
        FieldData field;
        Rules rules;
        Round round;
        RaidView view;
        Camera cam;
        AudioSource speaker;
        readonly Dictionary<string, AudioClip> clips=new Dictionary<string, AudioClip>();

        void Awake()
        {
            field=FieldData.Read();
            rules=JsonUtility.FromJson<Rules>(Resources.Load<TextAsset>("rules").text);
            profile=PlayerPrefs.HasKey(SaveKey)?JsonUtility.FromJson<Profile>(PlayerPrefs.GetString(SaveKey)):new Profile();
            cam=new GameObject("回收员视角").AddComponent<Camera>();
            cam.nearClipPlane=.06f;
            cam.farClipPlane=420;
            cam.backgroundColor=new Color(.56f,.66f,.72f);
            cam.clearFlags=CameraClearFlags.SolidColor;
            cam.gameObject.AddComponent<AudioListener>();
            speaker=cam.gameObject.AddComponent<AudioSource>();
            RenderSettings.ambientMode=UnityEngine.Rendering.AmbientMode.Flat;
            RenderSettings.ambientLight=new Color(.56f,.62f,.72f);
            RenderSettings.fog=true;
            RenderSettings.fogColor=cam.backgroundColor;
            RenderSettings.fogMode=FogMode.ExponentialSquared;
            RenderSettings.fogDensity=.005f;
            var sun=new GameObject("夕照").AddComponent<Light>();
            sun.type=LightType.Directional;
            sun.color=new Color(1,.78f,.53f);
            sun.intensity=1.36f;
            sun.shadows=LightShadows.Soft;
            sun.transform.rotation=Quaternion.Euler(29,-124,0);
            RenderSettings.sun=sun;
            coverArt=Resources.Load<Texture2D>("cover");
            QualitySettings.vSyncCount=1;
            SetMode(ScreenMode.Lobby);
        }

        void PlayTone(string id)
        {
            if (!clips.TryGetValue(id,out var clip))
            {
                int hz=id=="fire"?180:id=="kill"?99:id=="loot"?840:id=="damage"?68:id=="alert"?520:320;
                int count=id=="loot"||id=="kill"?7000:2700;
                var samples=new float[count];
                for (int i=0;i<count;i++)
                {
                    float t=i/(float)count;
                    float f=hz*(id=="loot"?1+t*.22f:1-t*.34f);
                    samples[i]=.16f*Mathf.Sin(2*Mathf.PI*i*f/24000f)*Mathf.Exp(-4*t);
                }
                clip=AudioClip.Create(id,count,1,24000,false);
                clip.SetData(samples,0);
                clips.Add(id,clip);
            }
            speaker.PlayOneShot(clip);
        }

        void Store()
        {
            PlayerPrefs.SetString(SaveKey,JsonUtility.ToJson(profile));
            PlayerPrefs.Save();
        }

        void SetMode(ScreenMode next)
        {
            mode=next;
            bool playing=mode==ScreenMode.Action;
            Cursor.lockState=playing?CursorLockMode.Locked:CursorLockMode.None;
            Cursor.visible=!playing;
        }

        void StartRound()
        {
            Store();
            view?.Dispose();
            round=new Round(field,rules,profile) {Sound=PlayTone};
            view=new RaidView(cam,field,rules,round);
            SetMode(ScreenMode.Action);
        }

        void Finish()
        {
            profile.Settle(round);
            Store();
            PlayTone(round.Result==Outcome.Extracted?"loot":"damage");
            SetMode(ScreenMode.Results);
        }

        void OnApplicationFocus(bool focused)
        {
            if (!focused && mode==ScreenMode.Action) SetMode(ScreenMode.Paused);
        }

        void Update()
        {
            bool pause=Input.GetKeyDown(KeyCode.Escape)||Input.GetKeyDown(KeyCode.P);
            bool map=Input.GetKeyDown(KeyCode.M)||Input.GetKeyDown(KeyCode.Tab);
            if (mode!=ScreenMode.Action)
            {
                if (mode==ScreenMode.Lobby && Input.GetKeyDown(KeyCode.Return)) StartRound();
                else if (mode==ScreenMode.Map && (pause||map)) SetMode(ScreenMode.Action);
                else if (mode==ScreenMode.Paused && pause) SetMode(ScreenMode.Action);
                else if ((mode==ScreenMode.Loadout||mode==ScreenMode.Results)&&pause) SetMode(ScreenMode.Lobby);
                return;
            }
            if (pause||map) {SetMode(map?ScreenMode.Map:ScreenMode.Paused);return;}
            if (Input.GetKeyDown(KeyCode.R)) round.StartReload();
            if (Input.GetKeyDown(KeyCode.Q)) round.Heal();
            var input=new Command {
                move=new Vector2(Key(KeyCode.D)-Key(KeyCode.A),Key(KeyCode.W)-Key(KeyCode.S)),
                run=Input.GetKey(KeyCode.LeftShift)||Input.GetKey(KeyCode.RightShift),
                aim=Input.GetMouseButton(1),fire=Input.GetMouseButton(0)||Input.GetKey(KeyCode.Space),
                use=Input.GetKey(KeyCode.E)
            };
            float dt=Time.deltaTime;
            float sensitivity=1.3f/(input.aim?round.Weapon.zoom:1);
            round.Yaw+=Input.GetAxisRaw("Mouse X")*sensitivity+dt*104*(Key(KeyCode.RightArrow)-Key(KeyCode.LeftArrow));
            round.Pitch=Mathf.Clamp(round.Pitch+Input.GetAxisRaw("Mouse Y")*sensitivity+
                dt*75*(Key(KeyCode.UpArrow)-Key(KeyCode.DownArrow)),-78,78);
            while (dt>0 && round.Result==Outcome.Active)
            {
                float step=Mathf.Min(dt,1f/60);
                round.Step(step,input);
                dt-=step;
            }
            view.Frame(round);
            if (round.Result!=Outcome.Active) Finish();
        }

        static int Key(KeyCode code) => Input.GetKey(code)?1:0;
    }
}
