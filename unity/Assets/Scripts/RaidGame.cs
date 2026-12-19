using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame : MonoBehaviour
    {
        enum ScreenMode { Lobby, Loadout, Action, Map, Paused, Results, ArenaMenu, Arena, ArenaPause, ArenaResult }
        Duel duel;
        DuelView arena;
        bool showingHelp;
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
            cam.nearClipPlane=.13f;
            cam.farClipPlane=420;
            cam.backgroundColor=new Color(.70f,.61f,.52f);
            cam.clearFlags=CameraClearFlags.SolidColor;
            cam.gameObject.AddComponent<AudioListener>();
            speaker=cam.gameObject.AddComponent<AudioSource>();
            RenderSettings.ambientMode=UnityEngine.Rendering.AmbientMode.Flat;
            RenderSettings.ambientLight=new Color(.43f,.52f,.64f);
            RenderSettings.fog=true;
            RenderSettings.fogColor=cam.backgroundColor;
            RenderSettings.fogMode=FogMode.ExponentialSquared;
            RenderSettings.fogDensity=.0049f;
            var sun=new GameObject("夕照").AddComponent<Light>();
            sun.type=LightType.Directional;
            sun.color=new Color(1,.75f,.53f);
            sun.intensity=1.11f;
            sun.shadows=LightShadows.Soft;
            sun.transform.rotation=Quaternion.Euler(29,-124,0);
            RenderSettings.sun=sun;
            coverArt=Resources.Load<Texture2D>("cover");
            QualitySettings.vSyncCount=1;
            if(profile.sensitivity<=0) profile.sensitivity=1;
            SetMode(Application.absoluteURL.Contains("mode=arena")?ScreenMode.ArenaMenu:ScreenMode.Lobby);
        }

        void PlayTone(string id)
        {
            if (profile.muted) return;
            if (!clips.TryGetValue(id,out var clip))
            {
                int hz=id=="fire"?180:id=="kill"?99:id=="loot"?840:id=="damage"?68:id=="alert"?520:320;
                bool wash=id=="pulse"||id=="dash";
                if(wash) hz=id=="pulse"?640:175;
                if(id=="draw") hz=980;
                if(id=="jump") hz=109;
                if(id=="land") hz=67;
                int count=id=="slice"?6100:wash?10500:id=="loot"||id=="kill"?7000:2700;
                var samples=new float[count];
                for (int i=0;i<count;i++)
                {
                    float t=i/(float)count;
                    float f=hz*(id=="loot"||id=="pulse"?1+t*.45f:1-t*.45f);
                    float noise=id=="fire"||id=="damage"||id=="dash"?UnityEngine.Random.Range(-.14f,.14f):0;
                    if(id=="slice" || id=="draw") noise=UnityEngine.Random.Range(-.12f,.12f)*Mathf.Sin(t*3.14159f);
                    samples[i]=(.16f*Mathf.Sin(2*Mathf.PI*i*f/24000f)+noise)*Mathf.Exp(-5*t);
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
            if (next==ScreenMode.Lobby || next==ScreenMode.ArenaMenu || next==ScreenMode.Loadout)
            {
                view?.Dispose(); view=null; round=null;
                arena?.Dispose(); arena=null; duel=null;
            }
            mode=next;
            SyncCursor();
        }

        bool pointerFreed;
        void SyncCursor()
        {
            bool playing=mode==ScreenMode.Action && !round.SearchActive;
            pointerFreed=!playing;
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

        void StartDuel(bool solo)
        {
            arena?.Dispose();
            duel=new Duel(solo) { Sound=PlayTone };
            arena=new DuelView(cam,duel);
            SetMode(ScreenMode.Arena);
        }

        void DuelInput()
        {
            var blue=new Duel.InputState {
                move=new Vector2(Key(KeyCode.D)-Key(KeyCode.A),Key(KeyCode.W)-Key(KeyCode.S)),
                fire=Input.GetKey(KeyCode.F)||Input.GetMouseButton(0)||Input.GetKey(KeyCode.Space),
                dash=Input.GetKeyDown(KeyCode.G)||Input.GetKeyDown(KeyCode.LeftShift)||Input.GetMouseButtonDown(1)
            };
            var red=new Duel.InputState {
                move=new Vector2(Key(KeyCode.RightArrow)-Key(KeyCode.LeftArrow),Key(KeyCode.UpArrow)-Key(KeyCode.DownArrow)),
                fire=Input.GetKey(KeyCode.K), dash=Input.GetKeyDown(KeyCode.L)
            };
            float dt=Time.deltaTime;
            while (dt>0 && !duel.Finished)
            {
                float step=Mathf.Min(dt,1f/90);
                duel.Step(step,blue,red);
                blue.dash=red.dash=false;
                dt-=step;
            }
            arena.Frame(duel,Time.deltaTime);
            if (!duel.Finished) return;
            profile.duels++;
            if (duel.Winner==0) profile.blueWins++;
            else if (duel.Solo) profile.cpuWins++;
            else profile.redWins++;
            Store();
            SetMode(ScreenMode.ArenaResult);
        }

        void OnApplicationFocus(bool focused)
        {
            if (!focused && mode==ScreenMode.Action) {round.CloseSearch();SetMode(ScreenMode.Paused);}
            if (!focused && mode==ScreenMode.Arena) SetMode(ScreenMode.ArenaPause);
        }

        void Update()
        {
            bool pause=Input.GetKeyDown(KeyCode.Escape)||Input.GetKeyDown(KeyCode.P);
            bool map=Input.GetKeyDown(KeyCode.M)||Input.GetKeyDown(KeyCode.Tab);
            if (showingHelp) {if (pause) showingHelp=false;return;}
            if (mode==ScreenMode.Arena)
            {
                if (pause) SetMode(ScreenMode.ArenaPause);
                else DuelInput();
                return;
            }
            if(mode==ScreenMode.ArenaPause && pause) {SetMode(ScreenMode.Arena);return;}
            if(mode==ScreenMode.ArenaMenu)
            {
                if(pause) SetMode(ScreenMode.Lobby);
                else if(Input.GetKeyDown(KeyCode.Alpha1)) StartDuel(true);
                else if(Input.GetKeyDown(KeyCode.Alpha2)) StartDuel(false);
                return;
            }
            if (mode!=ScreenMode.Action)
            {
                if(mode==ScreenMode.Lobby && Input.GetKeyDown(KeyCode.B)) SetMode(ScreenMode.ArenaMenu);
                else if (mode==ScreenMode.Lobby && Input.GetKeyDown(KeyCode.Return)) StartRound();
                else if (mode==ScreenMode.Map && (pause||map)) SetMode(ScreenMode.Action);
                else if (mode==ScreenMode.Paused && pause) SetMode(ScreenMode.Action);
                else if ((mode==ScreenMode.Loadout||mode==ScreenMode.Results)&&pause) {Store();SetMode(ScreenMode.Lobby);}
                return;
            }
            if (round.SearchActive)
            {
                if(pause || map || Input.GetKeyDown(KeyCode.W) || Input.GetKeyDown(KeyCode.S) ||
                   Input.GetKeyDown(KeyCode.A) || Input.GetKeyDown(KeyCode.D))
                {
                    round.CloseSearch();SyncCursor();return;
                }
                for(int n=0;n<4;n++)
                    if(Input.GetKeyDown((KeyCode)((int)KeyCode.Alpha1+n))) round.TakeSearchSlot(n);
                if(Input.GetKeyDown(KeyCode.E)) round.TakeSearchReady();
                round.SearchHold(Time.deltaTime,Input.GetKey(KeyCode.E));
                Simulate(default,Time.deltaTime);
                return;
            }
            if(pointerFreed) {SyncCursor();return;}
            if (pause||map) {SetMode(map?ScreenMode.Map:ScreenMode.Paused);return;}
            if (Input.GetKeyDown(KeyCode.Space)) round.Jump();
            if (Input.GetKeyDown(KeyCode.Alpha1)) round.EquipBlade(false);
            else if (Input.GetKeyDown(KeyCode.Alpha2)||Input.GetKeyDown(KeyCode.Alpha3)) round.EquipBlade(true);
            else if(Input.GetKeyDown(KeyCode.V)||Mathf.Abs(Input.mouseScrollDelta.y)>.01f) round.EquipBlade(!round.Blade);
            if (Input.GetKeyDown(KeyCode.R)) round.StartReload();
            if (Input.GetKeyDown(KeyCode.Q)) round.Heal();
            var input=new Command {
                move=new Vector2(Key(KeyCode.D)-Key(KeyCode.A),Key(KeyCode.W)-Key(KeyCode.S)),
                run=Input.GetKey(KeyCode.LeftShift)||Input.GetKey(KeyCode.RightShift),
                aim=Input.GetMouseButton(1)||Input.GetMouseButtonDown(1),fire=Input.GetMouseButton(0)||Input.GetMouseButtonDown(0)||Input.GetKey(KeyCode.LeftControl)||Input.GetKey(KeyCode.J),
                use=Input.GetKey(KeyCode.E)
            };
            if(Input.GetKeyDown(KeyCode.C)) round.Burst(input.move);
            if(Input.GetKeyDown(KeyCode.F)) round.Pulse();
            float dt=Time.deltaTime;
            float sensitivity=1.3f*profile.sensitivity/(input.aim&&!round.Blade?round.Weapon.zoom:1);
            round.Yaw+=Input.GetAxisRaw("Mouse X")*sensitivity+dt*104*(Key(KeyCode.RightArrow)-Key(KeyCode.LeftArrow));
            round.Pitch=Mathf.Clamp(round.Pitch+Input.GetAxisRaw("Mouse Y")*sensitivity+
                dt*75*(Key(KeyCode.UpArrow)-Key(KeyCode.DownArrow)),-78,78);
            Simulate(input,dt);
        }

        void Simulate(Command input,float dt)
        {
            while (dt>0 && round.Result==Outcome.Active)
            {
                float step=Mathf.Min(dt,1f/60);
                round.Step(step,input);
                dt-=step;
            }
            view.Frame(round);
            if (round.Result!=Outcome.Active) Finish();
            else if(pointerFreed!=round.SearchActive) SyncCursor();
        }

        static int Key(KeyCode code) => Input.GetKey(code)?1:0;
    }
}
