using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidGame : MonoBehaviour
    {
        enum ScreenMode { Lobby, Loadout, Action, Map, Paused, Airlift, Results, ArenaMenu, Arena, ArenaPause, ArenaResult }
        Duel duel;
        DuelView arena;
        bool showingHelp,showingMore,hardRaid,crouchToggle;
        const string SaveKey="Jingshi.Profile.1";
        ScreenMode mode;
        float airlift;
        Profile profile;
        FieldData field;
        Rules rules;
        Round round;
        RaidView view;
        Camera cam;
        AudioSource speaker;
        readonly Dictionary<string, AudioClip> clips=new Dictionary<string, AudioClip>();

#if UNITY_WEBGL && !UNITY_EDITOR
        [System.Runtime.InteropServices.DllImport("__Internal")] static extern int JingshiCoverSize();
        [System.Runtime.InteropServices.DllImport("__Internal")] static extern void JingshiReadCover(byte[] destination);
#endif
        static Texture2D ReadCover()
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            var bytes=new byte[JingshiCoverSize()];
            JingshiReadCover(bytes);
#else
            var bytes=System.IO.File.ReadAllBytes(System.IO.Path.Combine(Application.streamingAssetsPath,"cover.jpg"));
#endif
            var image=new Texture2D(2,2,TextureFormat.RGB24,false){name="京师回收线"};
            image.LoadImage(bytes,true);
            return image;
        }

        void Awake()
        {
            field=FieldData.Read();
            rules=JsonUtility.FromJson<Rules>(Resources.Load<TextAsset>("rules").text);
            profile=PlayerPrefs.HasKey(SaveKey)?JsonUtility.FromJson<Profile>(PlayerPrefs.GetString(SaveKey)):new Profile();
            hardRaid=false;
            cam=new GameObject("回收员视角").AddComponent<Camera>();
            cam.nearClipPlane=.13f;
            cam.farClipPlane=420;
            cam.backgroundColor=new Color(.43f,.48f,.50f);
            cam.clearFlags=CameraClearFlags.SolidColor;
            cam.gameObject.AddComponent<AudioListener>();
            speaker=cam.gameObject.AddComponent<AudioSource>();
            RenderSettings.ambientMode=UnityEngine.Rendering.AmbientMode.Flat;
            RenderSettings.ambientLight=new Color(.45f,.52f,.58f);
            RenderSettings.fog=true;
            RenderSettings.fogColor=cam.backgroundColor;
            RenderSettings.fogMode=FogMode.ExponentialSquared;
            RenderSettings.fogDensity=.0029f;
            var sun=new GameObject("破晓").AddComponent<Light>();
            sun.type=LightType.Directional;
            sun.color=new Color(1,.84f,.65f);
            sun.intensity=1.07f;
            sun.shadowStrength=.76f;
            sun.shadows=LightShadows.Soft;
            sun.transform.rotation=Quaternion.Euler(10.1f,-144.25f,0);
            RenderSettings.sun=sun;
            coverArt=ReadCover();
            QualitySettings.vSyncCount=0;
            Application.targetFrameRate=60;
            if(profile.sensitivity<=0) profile.sensitivity=1;
            if(profile.adsSensitivity<=0)profile.adsSensitivity=profile.sensitivity;
            SetMode(Application.absoluteURL.Contains("mode=arena")?ScreenMode.ArenaMenu:ScreenMode.Lobby);
        }

        void LateUpdate() => AudioFrame();

        void Store()
        {
            PlayerPrefs.SetString(SaveKey,JsonUtility.ToJson(profile));
            PlayerPrefs.Save();
        }

        void SetMode(ScreenMode next)
        {
            if(next==ScreenMode.Lobby && mode==ScreenMode.Results) hardRaid=false;
            if (next==ScreenMode.Lobby || next==ScreenMode.ArenaMenu || next==ScreenMode.Loadout)
            {
                view?.Dispose(); view=null; round=null;
                arena?.Dispose(); arena=null; duel=null;
            }
            mode=next;
            Application.targetFrameRate=next==ScreenMode.Action || next==ScreenMode.Arena || next==ScreenMode.Airlift || peerPlaying?60:30;
            SyncCursor();
            if (next==ScreenMode.Paused || fieldMenuVisible) PresentPanel();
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
            crouchToggle=false;
            waypoint=null;
            round=new Round(field,rules,profile,hardRaid) {Sound=PlayTone};
            UpdateWaypoint();
            view=new RaidView(cam,field,rules,round);
            SetMode(ScreenMode.Action);
        }

        void Finish()
        {
            if(round.Opponent!=null){QuitRoom();return;}
            profile.Settle(round);
            Store();
            if(round.Result==Outcome.Extracted)
            {
                airlift=0;
                SetMode(ScreenMode.Airlift);
                view.Departure(round,0);
                PlayTone(round.TookShuttle?"shuttleLeave":"lift");
                return;
            }
            PlayTone("damage");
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
            if(PeerFrame())return;
            bool pause=Input.GetKeyDown(KeyCode.Escape)||Input.GetKeyDown(KeyCode.P);
            if(EditPanel(pause))return;
            bool map=Input.GetKeyDown(KeyCode.M)||Input.GetKeyDown(KeyCode.Tab);
            if(mode==ScreenMode.Airlift)
            {
                airlift=Mathf.Clamp01(airlift+Time.deltaTime/1.8f);
                view.Departure(round,airlift);
                if(airlift>=1 || pause || Input.GetKeyDown(KeyCode.Return))
                { SetMode(ScreenMode.Results);PlayTone(round.Opponent==null && profile.ModTier(round.Weapon.id)>round.ModTier?"upgrade":"exit"); }
                return;
            }
            if (showingHelp) {if (pause) showingHelp=false;return;}
            if (showingMore) {if(pause)showingMore=false;return;}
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
                else if(mode==ScreenMode.Map && Input.GetKeyDown(KeyCode.T)) {CycleTarget();UpdateWaypoint();}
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
                Simulate(default,Time.deltaTime);
                return;
            }
            if(pointerFreed) {SyncCursor();return;}
            if (pause||map) {SetMode(map?ScreenMode.Map:ScreenMode.Paused);return;}
            if (Input.GetKeyDown(KeyCode.T)) CycleTarget();
            if(round.Mantling) {Simulate(default,Time.deltaTime);return;}
            bool sprintHeld=Input.GetKey(KeyCode.LeftShift)||Input.GetKey(KeyCode.RightShift);
            var moveKeys=new Vector2(Key(KeyCode.D)-Key(KeyCode.A),Key(KeyCode.W)-Key(KeyCode.S));
            bool toggling=Input.GetKeyDown(KeyCode.X);
            bool slideKey=toggling || Input.GetKeyDown(KeyCode.LeftControl) || Input.GetKeyDown(KeyCode.RightControl);
            if(slideKey && sprintHeld && round.StartSlide(moveKeys))crouchToggle=false;
            else if(toggling)crouchToggle=!crouchToggle;
            if (Input.GetKeyDown(KeyCode.Space)) { crouchToggle=false; round.Jump(); }
            if(round.Mantling){Simulate(default,Time.deltaTime);return;}
            if (Input.GetKeyDown(KeyCode.LeftShift)||Input.GetKeyDown(KeyCode.RightShift)) crouchToggle=false;
            if (Input.GetKeyDown(KeyCode.Alpha1)) round.EquipBlade(false);
            else if (Input.GetKeyDown(KeyCode.Alpha2)||Input.GetKeyDown(KeyCode.Alpha3)) round.EquipBlade(true);
            else if(Input.GetKeyDown(KeyCode.V)||Mathf.Abs(Input.mouseScrollDelta.y)>.01f) round.EquipBlade(!round.Blade);
            if (Input.GetKeyDown(KeyCode.R)) round.StartReload();
            if (Input.GetKeyDown(KeyCode.I)) view.Inspect(round);
            if (Input.GetKeyDown(KeyCode.Q)) round.Heal();
            var input=new Command {
                move=moveKeys,
                run=sprintHeld,
                aim=Input.GetMouseButton(1)||Input.GetMouseButtonDown(1),fire=Input.GetMouseButton(0)||Input.GetMouseButtonDown(0)||Input.GetKey(KeyCode.J),
                crouch=crouchToggle||Input.GetKey(KeyCode.LeftControl)||Input.GetKey(KeyCode.RightControl),
                use=Input.GetKey(KeyCode.E)
            };
            if(Input.GetKeyDown(KeyCode.C)) {crouchToggle=false; round.Burst(input.move);}
            if(Input.GetKeyDown(KeyCode.F)) round.Pulse();
            float dt=Time.deltaTime;
            float sensitivity=1.3f*(input.aim&&!round.Blade?profile.adsSensitivity/round.Weapon.zoom:profile.sensitivity);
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
            UpdateWaypoint();
            view.Frame(round,input);
            if (round.Result!=Outcome.Active) Finish();
            else if(pointerFreed!=round.SearchActive) SyncCursor();
        }

        static int Key(KeyCode code) => Input.GetKey(code)?1:0;
    }
}
