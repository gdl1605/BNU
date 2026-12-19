using System;
using UnityEngine;

namespace Jingshi
{
    // Original synthesized sounds. Clips are generated once and use regular PCM playback on WebGL.
    public sealed partial class RaidGame
    {
        const int AudioRate=24000;
        AudioSource rainSpeaker, footSpeaker;
        Round heardRound;
        Vector3 lastHeardPosition;
        float footDistance, previousReload, nextBreath, nextExtractBeat;
        float nextEnemySound, nextHitSound, nextAlertSound, nextScanSound;
        int footSide;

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
            if(id=="alert") {if(now<nextAlertSound)return;nextAlertSound=now+.75f;}
            if(id=="tick" || id=="scan") {if(now<nextScanSound)return;nextScanSound=now+.065f;}
            string model=mode==ScreenMode.Arena?"duel":round!=null?round.Weapon.model:"pulse";
            string key=id=="fire"?id+"/"+model:id;
            if(!clips.TryGetValue(key,out var clip))
            {
                clip=MakeSound(id,model);
                clips.Add(key,clip);
            }
            speaker.spatialBlend=0;
            speaker.pitch=1;
            speaker.PlayOneShot(clip,1);
        }

        AudioClip MakeSound(string id,string model)
        {
            bool gun=id=="fire", enemy=id=="shot", foot=id=="stepL" || id=="stepR";
            float seconds=gun?(model=="sniper"?.48f:model=="scatter"?.37f:model=="rail"?.39f:.23f):
                enemy?.24f:foot?.19f:id=="rain"?4f:
                id=="inbound"?1.15f:id=="arrived"?.74f:id=="exit"?.84f:id=="rare"?.64f:
                id=="pulse"?.58f:id=="damage"?.23f:id=="kill"?.32f:id=="slice"?.26f:
                id=="reload"?.36f:id=="heal"?.42f:id=="heartbeat"?.40f:.19f;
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
                    float body=Tone(bass,t)*Envelope(t,.0008f,longGun?14:26);
                    float crack=(n*.62f+air*.17f)*Envelope(t,.00045f,longGun?155:220);
                    float blast=low*Envelope(t,.0015f,longGun?12:buck?20:38);
                    v=.20f*body+.24f*crack+.34f*blast;
                    v+=Click(t,.009f,1800,.075f)+Click(t,.064f,2530,.035f);
                    if(model=="rail") v+=Tone(1400-850*t,t)*Envelope(t,.002f,19)*.055f;
                    if(model=="pulse" || model=="duel") v+=Tone(870-390*t,t)*Envelope(t,.001f,27)*.048f;
                    if(model=="sniper") v+=Click(t,.158f,3150,.026f)+Click(t,.223f,1900,.015f);
                    // A small reflected report follows the direct transient.
                    float echo=t-.043f;
                    if(echo>0)v+=(low*.15f+Tone(bass*.83f,echo)*.022f)*Envelope(echo,.006f,21);
                }
                else if(enemy)
                    v=(Tone(228-510*t,t)*.055f+low*.15f+n*.045f)*Envelope(t,.001f,24);
                else if(foot)
                {
                    float pan=id=="stepL"?.98f:1.04f;
                    v=(Tone(83*pan,t)*.10f+low*.37f)*Envelope(t,.0015f,36);
                    float age=t-.023f;
                    if(age>0)v+=(n*.025f+soft*.33f)*Envelope(age,.011f,29);
                    v+=Click(t,.013f,440*pan,.015f);
                }
                else switch(id)
                {
                    case "rain":
                        // Filtered rain bed with irregular small taps, gently looped at a quiet boundary.
                        float fade=Mathf.Min(1,Mathf.Min(t,seconds-t)*9);
                        float wash=.84f+.11f*Tone(.50f,t)+.05f*Tone(1.25f,t);
                        v=(low*.21f+n*.014f+soft*.13f)*wash*fade;
                        if(i%13729<14)v+=n*.012f*fade;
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
                rainSpeaker.volume=Mathf.MoveTowards(rainSpeaker.volume,audible?.58f:0,dt*(audible?.50f:3.6f));
                if(audible && !rainSpeaker.isPlaying)rainSpeaker.Play();
                if(!audible && rainSpeaker.volume<.001f && rainSpeaker.isPlaying)rainSpeaker.Stop();
            }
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
            if(audible && round.Grounded && !round.SearchActive && round.Dash<=0 && travel.magnitude<1.6f)
            {
                footDistance+=travel.magnitude;
                float speed=travel.magnitude/Mathf.Max(.001f,Time.deltaTime);
                float spacing=Mathf.Lerp(1.72f,2.65f,Mathf.Clamp01((speed-4)/6));
                if(footDistance>spacing)
                {
                    footDistance%=spacing;
                    string key=++footSide%2==0?"stepL":"stepR";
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

        void DisposeAudio()
        {
            if(rainSpeaker!=null){rainSpeaker.Stop();Destroy(rainSpeaker);}
            if(footSpeaker!=null){footSpeaker.Stop();Destroy(footSpeaker);}
            foreach(var sound in clips.Values) if(sound!=null)Destroy(sound);
            clips.Clear();
        }
    }
}
