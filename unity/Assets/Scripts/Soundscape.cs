using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    // Original synthesized sounds. Clips are generated once and use regular PCM playback on WebGL.
    public sealed partial class RaidGame
    {
        const int AudioRate=24000;
        AudioSource rainSpeaker, footSpeaker, rotorSpeaker, archiveSpeaker;
        Round heardRound;
        Vector3 lastHeardPosition;
        float footDistance, previousReload, nextBreath, nextExtractBeat;
        float nextEnemySound, nextHitSound, nextAlertSound, nextScanSound, nextLockSound;
        int footSide;
        float nextRivalAlert;
        Round rivalAudioRound;
        sealed class RivalVoice
        {
            public AudioSource rifle,boots;
            public float recoil,gait,stepDistance;
            public int burst,step;
        }
        readonly Dictionary<Rival,RivalVoice> rivalVoices=new Dictionary<Rival,RivalVoice>();

        static float Tone(float hz,float t) => Mathf.Sin(6.2831853f*hz*t);
        static float Envelope(float t,float attack,float decay) => Mathf.Min(1,t/attack)*Mathf.Exp(-t*decay);
        static float Click(float t,float at,float hz,float strength)
        {
            float age=t-at;
            return age<0?0:strength*Tone(hz,age)*Envelope(age,.0007f,85);
        }

        void PlayTone(string id)
        {
            if(profile==null || profile.muted || !Application.isFocused || speaker==null) return;
            float now=Time.unscaledTime;
            if(id=="shot") {if(now<nextEnemySound)return;nextEnemySound=now+.065f;}
            if(id=="hit") {if(now<nextHitSound)return;nextHitSound=now+.045f;}
            if(id=="lock") {if(now<nextLockSound)return;nextLockSound=now+.42f;}
            if(id=="rivalAlert") {if(now<nextRivalAlert)return;nextRivalAlert=now+1.10f;}
            if(id=="alert") {if(now<nextAlertSound)return;nextAlertSound=now+.75f;}
            if(id=="tick" || id=="scan") {if(now<nextScanSound)return;nextScanSound=now+.065f;}
            string model=mode==ScreenMode.Arena?"duel":round!=null?round.Weapon.model:"pulse";
            int modTier=id=="fire" && round!=null && mode==ScreenMode.Action?Mathf.Clamp(round.ModTier,0,3):0;
            string key=id=="fire"?id+"/"+model+"/mod"+modTier:id;
            if(!clips.TryGetValue(key,out var clip))
            {
                clip=MakeSound(id,model,modTier);
                clips.Add(key,clip);
            }
            speaker.spatialBlend=0;
            speaker.pitch=1;
            speaker.PlayOneShot(clip,1);
        }

        AudioClip MakeSound(string id,string model,int modTier=0)
        {
            bool gun=id=="fire", enemy=id=="shot", foot=id=="stepL" || id=="stepR" || id=="hardL" || id=="hardR" || id=="metalL" || id=="metalR";
            float seconds=gun?(model=="sniper"?.48f:model=="scatter"?.37f:model=="rail"?.39f:.23f):
                enemy?.24f:foot?(id=="metalL" || id=="metalR"?.28f:.19f):id=="slide"?.68f:id=="slideDry"?.56f:id=="grip"?.25f:id=="mantle"?.51f:id=="unlock"?.76f:id=="archive"?.57f:id=="archiveAlarm"?1.6f:id=="rivalShot"?.29f:id=="rivalStep"?.21f:id=="rivalDown"?.48f:id=="rivalAlert"?.34f:id=="rain"?4f:id=="rotor"?2f:id=="lift"?1.8f:id=="lock"?.27f:
                id=="inbound"?1.15f:id=="arrived"?.74f:id=="exit"?.84f:id=="rare"?.64f:
                id=="pulse"?.58f:id=="damage"?.23f:id=="kill"?.32f:id=="slice"?.26f:
                id=="reload"?.36f:id=="heal"?.42f:id=="heartbeat"?.40f:id=="upgrade"?.54f:.19f;
            if(id=="shuttleStart") seconds=1.20f;
            else if(id=="shuttleDoor") seconds=1.10f;
            else if(id=="shuttleLeave") seconds=1.80f;
            bool suppressed=gun && modTier>=3;
            if(suppressed) seconds*=.72f;
            var samples=new float[Mathf.CeilToInt(seconds*AudioRate)];
            var random=new System.Random((id+model).GetHashCode());
            float low=0,soft=0,last=0,air=0;
            for(int i=0;i<samples.Length;i++)
            {
                float t=i/(float)AudioRate;
                float n=(float)random.NextDouble()*2-1;
                low+=.075f*(n-low);
                soft+=.018f*(n-soft);
                air=n-last;last=n;
                float v=0;
                if(gun)
                {
                    bool longGun=model=="sniper" || model=="rail", buck=model=="scatter";
                    float bass=model=="smg"?135:model=="lmg"?78:longGun?57:buck?66:106;
                    float body=Tone(bass,t)*Envelope(t,suppressed?.0018f:.0008f,(longGun?14:26)+(suppressed?15:0));
                    float crack=(n*.62f+air*.17f)*Envelope(t,.00045f,longGun?155:220);
                    float blast=(suppressed?low*.43f+soft*.57f:low)*Envelope(t,.0015f,(longGun?12:buck?20:38)+(suppressed?23:0));
                    // The fitted third-tier baffle keeps the action and low-pressure thump close and dry.
                    v=(suppressed?.175f:.20f)*body+(suppressed?.037f:.24f)*crack+(suppressed?.145f:.34f)*blast;
                    v+=Click(t,.009f,1800,suppressed?.047f:.075f)+Click(t,.064f,2530,suppressed?.024f:.035f);
                    float mechanical=suppressed?.35f:1;
                    if(model=="rail") v+=Tone(1400-850*t,t)*Envelope(t,.002f,19)*.055f*mechanical;
                    if(model=="pulse" || model=="duel") v+=Tone(870-390*t,t)*Envelope(t,.001f,27)*.048f*mechanical;
                    if(model=="sniper") v+=Click(t,.158f,3150,.026f)*mechanical+Click(t,.223f,1900,.015f)*mechanical;
                    // A small reflected report follows the direct transient.
                    float echo=t-.043f;
                    if(echo>0)v+=(low*.15f+Tone(bass*.83f,echo)*.022f)*Envelope(echo,.006f,suppressed?41:21)*(suppressed?.09f:1);
                }
                else if(enemy)
                    v=(Tone(228-510*t,t)*.055f+low*.15f+n*.045f)*Envelope(t,.001f,24);
                else if(foot)
                {
                    float pan=id=="stepL" || id=="hardL" || id=="metalL"?.98f:1.04f;
                    bool inside=id=="hardL" || id=="hardR";
                    bool metal=id=="metalL" || id=="metalR";
                    v=(Tone((inside?119:83)*pan,t)*.10f+low*(inside?.24f:.37f))*Envelope(t,.0015f,inside?47:36);
                    float age=t-.023f;
                    if(age>0)v+=(n*(inside?.010f:.025f)+soft*(inside?.08f:.33f))*Envelope(age,.011f,29);
                    v+=Click(t,.013f,(inside?680:440)*pan,inside?.025f:.015f);
                    if(inside)
                        v+=Click(t,.039f,1490*pan,.012f)+Click(t,.072f,930*pan,.007f);
                    if(metal)
                    {
                        // A shallow steel panel rings under the boot; the sole keeps the transient soft.
                        v*=.58f;
                        v+=(Tone(153*pan,t)*.065f+Tone(327*pan,t)*.038f+Tone(581*pan,t)*.016f)*Envelope(t,.0018f,23);
                        v+=Click(t,.022f,1180*pan,.027f)+low*Envelope(t,.002f,41)*.12f;
                    }
                }
                else switch(id)
                {
                    case "shuttleStart":
                        // Contactless card acceptance, three self-check contacts, then an electric drive wakes.
                        v=Click(t,0,1440,.040f)+Click(t,.034f,680,.024f);
                        v+=Chime(t,.055f,880,.039f)+Chime(t,.151f,1174,.033f);
                        v+=Click(t,.278f,390,.039f)+Click(t,.431f,780,.025f)+Click(t,.602f,510,.020f);
                        float startup=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.29f,.70f,t));
                        float startFade=1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(.86f,1.2f,t));
                        v+=(Tone(76+36*t,t)*.039f+Tone(228+62*t,t)*.014f+soft*.14f)*startup*startFade;
                        break;
                    case "shuttleDoor":
                        // A short pneumatic release under a two-note arrival bell.
                        float release=Mathf.SmoothStep(0,1,t/.055f)*(1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(.28f,.82f,t)));
                        v=(n*.021f+low*.12f+air*.004f)*release;
                        v+=Click(t,.035f,344,.031f)+Click(t,.742f,460,.022f);
                        v+=Chime(t,.13f,880,.052f)+Chime(t,.415f,659,.046f);
                        break;
                    case "shuttleLeave":
                        // Door latch, boarding confirmation and rising inverter whine with a soft departure tail.
                        v=Click(t,0,274,.048f)+Click(t,.046f,690,.026f);
                        v+=Chime(t,.095f,784,.037f)+Chime(t,.238f,1047,.031f);
                        float driveIn=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.30f,.68f,t));
                        float driveOut=1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(1.03f,1.8f,t));
                        float drivePhase=81*t+57*t*t;
                        float inverterPhase=267*t+110*t*t;
                        v+=(Mathf.Sin(6.2831853f*drivePhase)*.055f+Mathf.Sin(6.2831853f*inverterPhase)*.019f+low*.16f)*driveIn*driveOut;
                        break;
                    case "slide":
                        // Wet grit gives way to a broad water film, then shoes settle on the paving.
                        float wetSkid=Mathf.Sin(Mathf.PI*Mathf.Clamp01(t/.65f));
                        float wetGrain=.72f+.28f*Tone(38-24*t,t);
                        v=(low*.28f+soft*.36f+n*.030f)*wetSkid*wetGrain;
                        v+=(Tone(73,t)*.065f+low*.20f)*Envelope(t,.002f,35);
                        v+=Click(t,.045f,390,.028f);
                        break;
                    case "slideDry":
                        float drySkid=Mathf.Sin(Mathf.PI*Mathf.Clamp01(t/.53f));
                        float dryFriction=.79f+.21f*Tone(69,t);
                        v=(low*.20f+n*.020f+air*.013f)*drySkid*dryFriction;
                        v+=Tone(165-75*t,t)*.028f*drySkid+Click(t,.019f,540,.030f);
                        break;
                    case "grip":
                        v=(Tone(174,t)*.055f+low*.19f)*Envelope(t,.0013f,38);
                        v+=Click(t,.009f,1140,.046f)+Click(t,.043f,489,.027f);
                        if(t>.025f)v+=soft*Envelope(t-.025f,.014f,24)*.17f;
                        break;
                    case "mantle":
                        // A short sleeve drag, harness movement, then both boot soles find support.
                        v=(low*.16f+air*.007f)*Envelope(t,.035f,10);
                        v+=Click(t,.065f,390,.025f)+Click(t,.123f,780,.020f);
                        if(t>.267f)v+=(Tone(105,t-.267f)*.062f+low*.21f)*Envelope(t-.267f,.002f,31);
                        if(t>.351f)v+=(Tone(123,t-.351f)*.041f+low*.15f)*Envelope(t-.351f,.002f,38);
                        break;
                    case "upgrade":
                        // A fitted rail latch and two restrained confirmation notes mark the completed upgrade.
                        v=Click(t,0,650,.065f)+Click(t,.052f,1160,.047f)+Click(t,.105f,420,.078f);
                        v+=low*Envelope(t,.002f,41)*.13f;
                        v+=Chime(t,.174f,880,.040f)+Chime(t,.274f,1174,.033f);
                        break;
                    case "unlock":
                        // Finger-sized dial ratchet, a short contact tone, then a released latch.
                        float dialPhase=t%.10f;
                        if(t<.51f)
                            v=Click(dialPhase,0,1280,.034f)+Click(dialPhase,.012f,545,.022f);
                        v+=Chime(t,.38f,740,.026f)+Click(t,.59f,310,.067f)+Click(t,.623f,1360,.031f);
                        break;
                    case "archive":
                        // A restrained metal seal, with two small resonant overtones.
                        v=(Tone(162,t)*.078f+low*.22f)*Envelope(t,.001f,31);
                        v+=Click(t,.029f,1310,.041f)+Chime(t,.055f,1047,.035f)+Chime(t,.14f,1568,.022f);
                        break;
                    case "archiveAlarm":
                        // Four measured pulses leave silence for voices, footsteps and weapon transients.
                        float alarmPhase=t%.40f;
                        float alarmWindow=alarmPhase<.092f?Mathf.Sin(Mathf.PI*alarmPhase/.092f):0;
                        v=(Tone(932,t)*.052f+Tone(1398,t)*.009f)*alarmWindow;
                        break;
                    case "rivalShot":
                        // A dry rifle bark and short case ping distinguish people from electronic drones.
                        float rifleBass=model=="heavy"?81:128;
                        v=(Tone(rifleBass,t)*.18f+Tone(rifleBass*2.13f,t)*.055f+low*.34f)*Envelope(t,.0008f,30);
                        v+=(n*.29f+air*.047f)*Envelope(t,.00035f,240);
                        v+=Click(t,.037f,1720,.045f)+Click(t,.092f,3110,.021f);
                        if(t>.033f)v+=low*Envelope(t-.033f,.004f,34)*.12f;
                        break;
                    case "rivalStep":
                        float bootPitch=model=="heavy"?72:101;
                        v=(Tone(bootPitch,t)*.10f+low*.30f)*Envelope(t,.002f,33);
                        if(t>.019f)v+=(n*.020f+soft*.27f)*Envelope(t-.019f,.013f,35);
                        v+=Click(t,.057f,612,.024f)+Click(t,.092f,911,.012f);
                        break;
                    case "rivalAlert":
                        // A low radio double chirp marks a nearby human combatant.
                        v=Chime(t,0,330,.059f)+Chime(t,.13f,440,.051f);
                        v+=low*Envelope(t,.001f,65)*.09f;
                        break;
                    case "rivalDown":
                        v=Click(t,0,385,.060f)+Chime(t,.025f,622,.052f)+Chime(t,.145f,831,.047f);
                        v+=low*Envelope(t,.002f,25)*.09f;
                        break;
                    case "rain":
                        // Filtered rain bed with irregular small taps, gently looped at a quiet boundary.
                        float fade=Mathf.Min(1,Mathf.Min(t,seconds-t)*9);
                        float wash=.84f+.11f*Tone(.50f,t)+.05f*Tone(1.25f,t);
                        v=(low*.21f+n*.014f+soft*.13f)*wash*fade;
                        if(i%13729<14)v+=n*.012f*fade;
                        break;
                    case "rotor":
                        // Integer-frequency harmonics keep this two-second rotor loop seamless.
                        float blades=.56f+.44f*Mathf.Pow(.5f+.5f*Tone(22,t),3);
                        float engine=Tone(88,t)*.075f+Tone(132,t)*.024f+Tone(176,t)*.018f;
                        float edgeFade=Mathf.Clamp01(Mathf.Min(t,seconds-t)*70);
                        v=engine*blades+edgeFade*(low*.14f+n*.009f)*(.72f+.28f*Tone(44,t));
                        break;
                    case "lift":
                        // Engine load rises, then the report recedes as the aircraft climbs away.
                        float liftAttack=Mathf.SmoothStep(0,1,t/.22f);
                        float recession=1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(.45f,1.8f,t));
                        float rotorPhase=20*t+5*t*t;
                        float liftBeat=.54f+.46f*Mathf.Pow(.5f+.5f*Mathf.Sin(6.2831853f*rotorPhase),2);
                        float turbinePhase=88*t+17*t*t;
                        v=(Mathf.Sin(6.2831853f*turbinePhase)*.10f+low*.29f+n*.018f)*liftBeat*liftAttack*recession;
                        v+=Tone(264+12*t,t)*.013f*liftAttack*recession;
                        break;
                    case "lock":
                        float lockA=t<.075f?Mathf.Sin(Mathf.PI*t/.075f):0;
                        float lockB=t>.12f && t<.22f?Mathf.Sin(Mathf.PI*(t-.12f)/.10f):0;
                        v=(Tone(1174,t)+.17f*Tone(2348,t))*(lockA*.052f+lockB*.058f);
                        break;
                    case "reload":
                        v=Click(t,0,630,.12f)+Click(t,.045f,1390,.10f)+Click(t,.198f,320,.07f);
                        v+=(low*.12f+n*.016f)*Envelope(t,.003f,19);
                        break;
                    case "reloadDone":
                        v=Click(t,0,840,.13f)+Click(t,.027f,1540,.09f)+Click(t,.073f,440,.055f);
                        v+=low*Envelope(t,.001f,72)*.15f;
                        break;
                    case "empty":
                        v=Click(t,0,1680,.12f)+Click(t,.016f,610,.07f);break;
                    case "slice":
                        float blade=Mathf.Sin(Mathf.PI*Mathf.Clamp01(t/.23f));
                        v=(air*.04f+low*.21f)*blade*blade;
                        v+=Tone(2350-4300*t,t)*.018f*blade;
                        break;
                    case "draw":
                        v=(air*.025f+low*.12f)*Envelope(t,.015f,18)+Click(t,.105f,1620,.062f);break;
                    case "jump":
                        v=(low*.24f+Tone(109,t)*.06f)*Envelope(t,.003f,26);break;
                    case "land":
                        v=(low*.36f+Tone(68,t)*.12f)*Envelope(t,.002f,24);
                        v+=Click(t,.044f,370,.024f);break;
                    case "dash":
                        v=(low*.28f+n*.021f)*Mathf.Sin(Mathf.PI*t/seconds)*.7f;break;
                    case "damage":
                        v=(low*.24f+Tone(57,t)*.095f)*Envelope(t,.001f,24);
                        v+=Tone(125,t)*Envelope(t,.001f,40)*.022f;break;
                    case "heartbeat":
                        v=Tone(61,t)*Envelope(t,.004f,34)*.085f;
                        if(t>.16f)v+=Tone(53,t-.16f)*Envelope(t-.16f,.003f,39)*.06f;
                        break;
                    case "hit":
                        v=(Tone(1720,t)*.036f+air*.018f)*Envelope(t,.001f,105)+Click(t,.025f,1100,.019f);break;
                    case "kill":
                        v=(low*.13f+n*.035f)*Envelope(t,.001f,20);
                        v+=Tone(252,t)*Envelope(t,.001f,23)*.075f+Click(t,.049f,780,.035f);break;
                    case "pulse":
                        v=Tone(740-600*t,t)*Envelope(t,.013f,7)*.048f;
                        v+=(low*.11f+n*.013f)*Envelope(t,.02f,7);
                        v+=Click(t,.055f,1480,.035f);break;
                    case "tick": case "scan":
                        v=Tone(id=="scan"?1360:1980,t)*Envelope(t,.001f,83)*.042f;
                        v+=Click(t,.025f,820,.018f);break;
                    case "rare":
                        v=Chime(t,0,1047,.064f)+Chime(t,.09f,1319,.052f)+Chime(t,.19f,1568,.053f);
                        break;
                    case "loot": case "pickup":
                        v=Click(t,0,290,.052f)+Chime(t,.018f,id=="pickup"?980:880,.041f)+Chime(t,.069f,1320,.026f);
                        break;
                    case "heal":
                        v=low*Envelope(t,.018f,16)*.17f+Click(t,.025f,610,.038f)+Chime(t,.15f,740,.025f);break;
                    case "alert":
                        v=Chime(t,0,620,.047f)+Chime(t,.11f,493,.032f);break;
                    case "ping":
                        v=Chime(t,0,1174,.042f);break;
                    case "exitTick":
                        v=Chime(t,0,784,.038f)+Click(t,.038f,392,.022f);break;
                    case "exit":
                        v=Chime(t,0,659,.053f)+Chime(t,.13f,880,.052f)+Chime(t,.28f,1109,.049f);
                        break;
                    case "inbound":
                        v=Chime(t,0,392,.040f)+Chime(t,.19f,523,.035f)+Chime(t,.55f,392,.032f)+Chime(t,.74f,523,.03f);
                        break;
                    case "arrived":
                        v=Chime(t,0,523,.048f)+Chime(t,.16f,659,.042f)+Chime(t,.31f,784,.041f);break;
                    default:
                        v=Chime(t,0,660,.032f);break;
                }
                float endFade=Mathf.Clamp01((seconds-t)*220);
                samples[i]=Mathf.Clamp(v*endFade,-.72f,.72f);
            }
            var clip=AudioClip.Create("Jingshi/"+id+"/"+model,samples.Length,1,AudioRate,false);
            clip.SetData(samples,0);
            return clip;
        }

        static float Chime(float t,float at,float hz,float gain)
        {
            t-=at;
            if(t<0)return 0;
            return (Tone(hz,t)+.16f*Tone(hz*2.01f,t))*Envelope(t,.002f,13)*gain;
        }

        void AudioFrame()
        {
            bool active=mode==ScreenMode.Action && round!=null && round.Result==Outcome.Active;
            bool quiet=profile==null || profile.muted || !Application.isFocused ||
                mode==ScreenMode.Paused || mode==ScreenMode.Map || mode==ScreenMode.ArenaPause;
            bool audible=active && !quiet;
            if(speaker!=null)speaker.mute=quiet;
            if(footSpeaker!=null)footSpeaker.mute=quiet;
            if(rainSpeaker==null && active)
            {
                rainSpeaker=cam.gameObject.AddComponent<AudioSource>();
                rainSpeaker.loop=true;rainSpeaker.playOnAwake=false;rainSpeaker.spatialBlend=0;
                if(!clips.TryGetValue("rain",out var rain)) {rain=MakeSound("rain","");clips.Add("rain",rain);}
                rainSpeaker.clip=rain;rainSpeaker.volume=0;
                footSpeaker=cam.gameObject.AddComponent<AudioSource>();
                footSpeaker.playOnAwake=false;footSpeaker.spatialBlend=0;
            }
            if(rainSpeaker!=null)
            {
                float dt=Mathf.Min(Time.unscaledDeltaTime,.1f);
                float rainLevel=audible?(round.InArchive?.135f:.58f):0;
                rainSpeaker.volume=Mathf.MoveTowards(rainSpeaker.volume,rainLevel,dt*(audible?.70f:3.6f));
                if(audible && !rainSpeaker.isPlaying)rainSpeaker.Play();
                if(!audible && rainSpeaker.volume<.001f && rainSpeaker.isPlaying)rainSpeaker.Stop();
            }
            UpdateExtractionRotor(audible,quiet);
            UpdateRivalAudio(audible);
            UpdateArchiveAlarm(audible,quiet);
            if(!audible && footSpeaker!=null && footSpeaker.isPlaying)footSpeaker.Stop();
            if(!active)
            {
                if(footSpeaker!=null && footSpeaker.isPlaying)footSpeaker.Stop();
                heardRound=null;return;
            }
            if(heardRound!=round)
            {
                heardRound=round;lastHeardPosition=round.Eye;footDistance=0;previousReload=round.Reload;
                nextBreath=Time.unscaledTime+1.5f;nextExtractBeat=0;
            }
            var travel=round.Eye-lastHeardPosition;travel.y=0;
            lastHeardPosition=round.Eye;
            if((round.Mantling || round.Sliding) && footSpeaker!=null && footSpeaker.isPlaying)footSpeaker.Stop();
            if(audible && round.Grounded && !round.SearchActive && !round.Mantling && !round.Sliding && round.Dash<=0 && travel.magnitude<1.6f)
            {
                footDistance+=travel.magnitude;
                float speed=travel.magnitude/Mathf.Max(.001f,Time.deltaTime);
                float spacing=Mathf.Lerp(1.72f,2.65f,Mathf.Clamp01((speed-4)/6));
                if(footDistance>spacing)
                {
                    footDistance%=spacing;
                    bool left=++footSide%2==0;
                    string key=round.OnContainer?(left?"metalL":"metalR"):
                        round.InArchive?(left?"hardL":"hardR"):(left?"stepL":"stepR");
                    if(!clips.TryGetValue(key,out var step)) {step=MakeSound(key,"");clips.Add(key,step);}
                    footSpeaker.pitch=.98f+.045f*Mathf.Sin(footSide*1.73f);
                    footSpeaker.PlayOneShot(step,round.Aiming?.57f:.84f);
                }
            }
            else footDistance=0;
            if(previousReload>0 && round.Reload<=0 && !round.Blade)PlayTone("reloadDone");
            previousReload=round.Reload;
            if(audible && round.Hp<round.MaxHp*.27f && Time.unscaledTime>=nextBreath)
            {PlayTone("heartbeat");nextBreath=Time.unscaledTime+1.4f;}
            if(audible && round.Zone!=null && round.Progress>0 && Time.unscaledTime>=nextExtractBeat)
            {PlayTone("exitTick");nextExtractBeat=Time.unscaledTime+.92f;}
            if(round.Zone==null || round.Progress<=0)nextExtractBeat=0;
        }

        void UpdateExtractionRotor(bool audible,bool quiet)
        {
            if(round!=null && round.TookShuttle)
            {
                if(rotorSpeaker!=null){rotorSpeaker.volume=0;if(rotorSpeaker.isPlaying)rotorSpeaker.Stop();}
                return;
            }
            float target=0;
            Vector3 direction=Vector3.zero;
            // landingZones and airdrop markers are separate from these real extraction exits.
            if(audible && round.Bag.Count>0 && field.exits!=null)
            {
                float nearest=35;
                foreach(var exit in field.exits)
                {
                    var delta=exit.position-round.Eye;
                    delta.y=0;
                    float distance=delta.magnitude;
                    if(distance<nearest) {nearest=distance;direction=delta;}
                }
                float approach=Mathf.Clamp01((35-nearest)/30);
                target=Mathf.SmoothStep(0,.60f,approach);
            }
            if(rotorSpeaker==null && target>.001f)
            {
                rotorSpeaker=cam.gameObject.AddComponent<AudioSource>();
                rotorSpeaker.playOnAwake=false;rotorSpeaker.loop=true;rotorSpeaker.spatialBlend=0;
                rotorSpeaker.volume=0;
                if(!clips.TryGetValue("rotor",out var rotor)) {rotor=MakeSound("rotor","");clips.Add("rotor",rotor);}
                rotorSpeaker.clip=rotor;
            }
            if(rotorSpeaker==null)return;
            rotorSpeaker.mute=quiet;
            float dt=Mathf.Min(Time.unscaledDeltaTime,.1f);
            rotorSpeaker.volume=Mathf.MoveTowards(rotorSpeaker.volume,target,dt*(audible?.36f:1.8f));
            if(direction.sqrMagnitude>.01f)
                rotorSpeaker.panStereo=Mathf.Clamp(Vector3.Dot(cam.transform.right,direction.normalized)*.58f,-.58f,.58f);
            rotorSpeaker.pitch=1;
            if(target>.001f && !rotorSpeaker.isPlaying)rotorSpeaker.Play();
            if(target==0 && rotorSpeaker.volume<.001f && rotorSpeaker.isPlaying)rotorSpeaker.Stop();
        }

        void UpdateArchiveAlarm(bool audible,bool quiet)
        {
            float target=0;
            var delta=Vector3.zero;
            if(audible && round.ArchiveAlarm>0)
            {
                delta=new Vector3(44.8f,1.6f,-4)-round.Eye;
                float distance=delta.magnitude;
                target=.62f*(1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(4,25,distance)));
                target*=Mathf.SmoothStep(0,1,Mathf.Clamp01(round.ArchiveAlarm/.35f));
            }
            if(archiveSpeaker==null && target>.001f)
            {
                archiveSpeaker=cam.gameObject.AddComponent<AudioSource>();
                archiveSpeaker.playOnAwake=false;archiveSpeaker.loop=true;archiveSpeaker.spatialBlend=0;
                archiveSpeaker.volume=0;archiveSpeaker.dopplerLevel=0;archiveSpeaker.priority=170;
                if(!clips.TryGetValue("archiveAlarm",out var alarm))
                {alarm=MakeSound("archiveAlarm","");clips.Add("archiveAlarm",alarm);}
                archiveSpeaker.clip=alarm;
            }
            if(archiveSpeaker==null)return;
            archiveSpeaker.mute=quiet;
            float dt=Mathf.Min(Time.unscaledDeltaTime,.1f);
            archiveSpeaker.volume=Mathf.MoveTowards(archiveSpeaker.volume,target,dt*(audible?.9f:2.2f));
            if(delta.sqrMagnitude>.01f)
                archiveSpeaker.panStereo=Mathf.Clamp(Vector3.Dot(cam.transform.right,delta.normalized)*.68f,-.68f,.68f);
            if(target>.001f && !archiveSpeaker.isPlaying)archiveSpeaker.Play();
            if(target==0 && archiveSpeaker.volume<.001f && archiveSpeaker.isPlaying)archiveSpeaker.Stop();
        }

        AudioSource RivalSource()
        {
            var source=cam.gameObject.AddComponent<AudioSource>();
            source.playOnAwake=false;
            source.spatialBlend=0;
            source.dopplerLevel=0;
            source.priority=160;
            return source;
        }

        AudioClip RivalClip(string id,bool heavy)
        {
            string key=id+(heavy?"/heavy":"/light");
            if(!clips.TryGetValue(key,out var clip))
            {
                clip=MakeSound(id,heavy?"heavy":"light");
                clips.Add(key,clip);
            }
            return clip;
        }

        void ClearRivalAudio()
        {
            foreach(var voice in rivalVoices.Values)
            {
                if(voice.rifle!=null){voice.rifle.Stop();Destroy(voice.rifle);}
                if(voice.boots!=null){voice.boots.Stop();Destroy(voice.boots);}
            }
            rivalVoices.Clear();
            rivalAudioRound=null;
        }

        void UpdateRivalAudio(bool audible)
        {
            if(round!=rivalAudioRound)
            {
                ClearRivalAudio();
                rivalAudioRound=round;
            }
            if(round==null)return;
            foreach(var rival in round.Rivals)
            {
                if(!rivalVoices.TryGetValue(rival,out var voice))
                {
                    voice=new RivalVoice {gait=rival.gait,burst=rival.burst};
                    rivalVoices.Add(rival,voice);
                }
                bool fired=rival.recoil>.45f && (rival.recoil>voice.recoil+.045f || rival.burst<voice.burst);
                float travelled=Mathf.Max(0,rival.gait-voice.gait);
                voice.recoil=rival.recoil;voice.gait=rival.gait;voice.burst=rival.burst;
                if(!audible || !rival.Active)
                {
                    if(voice.rifle!=null){voice.rifle.mute=true;voice.rifle.Stop();}
                    if(voice.boots!=null){voice.boots.mute=true;voice.boots.Stop();}
                    voice.stepDistance=0;
                    continue;
                }
                var relative=rival.Chest-round.Eye;
                float distance=relative.magnitude;
                float pan=distance>.01f?Mathf.Clamp(Vector3.Dot(cam.transform.right,relative/distance)*.86f,-.86f,.86f):0;
                float behind=Vector3.Dot(cam.transform.forward,relative)<0?.87f:1;
                float shotGain=(1-Mathf.SmoothStep(0,1,Mathf.Clamp01((distance-4)/93)))*behind;
                if(voice.rifle!=null)
                {
                    voice.rifle.mute=false;voice.rifle.panStereo=pan;
                    voice.rifle.volume=.84f*shotGain;
                }
                if(fired && distance<97)
                {
                    if(voice.rifle==null)voice.rifle=RivalSource();
                    voice.rifle.mute=false;voice.rifle.panStereo=pan;
                    voice.rifle.volume=.84f*shotGain;
                    voice.rifle.pitch=rival.Heavy?.94f:1.025f;
                    voice.rifle.PlayOneShot(RivalClip("rivalShot",rival.Heavy));
                }
                float bootGain=(1-Mathf.SmoothStep(0,1,Mathf.Clamp01((distance-2)/22)))*behind;
                bootGain*=Mathf.Lerp(1,.25f,Mathf.Clamp01(rival.crouch));
                if(voice.boots!=null)
                {
                    voice.boots.mute=false;voice.boots.panStereo=pan;
                    voice.boots.volume=bootGain*.72f;
                }
                // Accumulation uses travelled metres. Standing still and turning produce no footsteps.
                if(distance>=24 || travelled>.95f) {voice.stepDistance=0;continue;}
                voice.stepDistance+=travelled;
                float stride=rival.Heavy?1.55f:1.38f;
                if(voice.stepDistance<stride)continue;
                voice.stepDistance%=stride;
                if(voice.boots==null)voice.boots=RivalSource();
                voice.boots.mute=false;voice.boots.panStereo=pan;
                voice.boots.volume=bootGain*.72f;
                voice.boots.pitch=1+.035f*Mathf.Sin(++voice.step*1.71f);
                voice.boots.PlayOneShot(RivalClip("rivalStep",rival.Heavy));
            }
        }

        void DisposeAudio()
        {
            ClearRivalAudio();
            if(archiveSpeaker!=null){archiveSpeaker.Stop();Destroy(archiveSpeaker);}
            if(rotorSpeaker!=null){rotorSpeaker.Stop();Destroy(rotorSpeaker);}
            if(rainSpeaker!=null){rainSpeaker.Stop();Destroy(rainSpeaker);}
            if(footSpeaker!=null){footSpeaker.Stop();Destroy(footSpeaker);}
            foreach(var sound in clips.Values) if(sound!=null)Destroy(sound);
            clips.Clear();
        }
    }
}
