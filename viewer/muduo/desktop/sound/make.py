"""Original score for the PC story. Rebuild with Python, NumPy and SciPy.
All pitched material, Foley, room responses and air are synthesized here.
"""
from pathlib import Path
import wave
import numpy as np
from scipy import signal

ROOT=Path(__file__).resolve().parent
SR=22050
rng=np.random.default_rng(191125)
tau=np.pi*2

def secs(d): return np.arange(round(SR*d))/SR
def noise(n,low,high):
    sos=signal.butter(2,[low,high],btype='bandpass',fs=SR,output='sos')
    x=signal.sosfilt(sos,rng.standard_normal(n+3072))[3072:]
    return x/(np.std(x)+1e-10)

def fade(x,attack=.005,release=.1):
    t=np.arange(len(x))/SR
    return x*np.sin(np.minimum(t/attack,1)*np.pi/2)**2*np.sin(np.minimum(t[::-1]/release,1)*np.pi/2)**2

def hp(m): return 440*2**((m-69)/12)
def track(d):return np.zeros((d*SR,2))
def mix(a,loc,x,level=1,pan=0):
    i=round(loc*SR)%len(a); first=min(len(x),len(a)-i)
    if x.ndim==1:
        x=np.column_stack((x*np.sqrt(.5-.5*pan),x*np.sqrt(.5+.5*pan)))
    a[i:i+first]+=x[:first]*level
    if first<len(x):a[:len(x)-first]+=x[first:]*level

def piano(note,dur,strength):
    # Felt hammers. Decays vary with pitch. Slightly stretched partials and
    # pairs of separate strings create soft beating on the long notes.
    t=secs(dur+.8);f=hp(note); p=np.zeros_like(t)
    drift=rng.uniform(-.0008,.0008)
    env=np.exp(-t*(.54+.38*(f/440)**.7)-np.maximum(t-dur,0)*6.2)
    for k,v in enumerate((1,.48,.25,.105,.12,.044,.022,.04,.012,.009),1):
        freq=f*k*np.sqrt(1+.00014*(k*k-1))
        if freq>9300:break
        phase=rng.uniform(-.1,.1)
        angle=t*(tau*freq)*(1+drift)
        p+=v*(.66*np.sin(angle+phase)+.34*np.sin(angle*1.0016+phase))*np.exp(-t*(k-1)*.72)
    p=fade(p*env*(.78+.22*np.exp(-t*9)),.006,.24)
    n=secs(.12)
    p[:len(n)]+=fade((.024*noise(len(n),470,3300)+.048*noise(len(n),115,500))*np.exp(-52*n),.001,.02)
    return p*strength
def bed(note,dur):
    t=secs(dur)
    f=hp(note)
    return fade(sum((1/k)**2*np.sin(tau*t*f*k*(1+drift)+rng.random()*tau) for k in (1,2,3) for drift in (-.002,.002)),1.2,1.4)

def room(a,span,mixgain):
    # Circular convolution permits reverb tails to carry into the loop.
    t=secs(span)
    m=a.mean(axis=1)
    for c in range(2):
        ir=fade(noise(len(t),130,4300)*np.exp(-t*6.15/span),.07,.1)
        ir*=.45/np.sqrt(np.sum(ir*ir))
        for d,lvl in [(.021,.2),(.041,.19),(.069,.12),(.103,.08),(.28,.04)]:
            ir[int(SR*(d+rng.random()*.009))]+=lvl
        a[:,c]+=mixgain*np.fft.irfft(np.fft.rfft(m)*np.fft.rfft(ir,n=len(m)),n=len(m))

def air(a,wind,leaf,hiss):
    dur=len(a)/SR
    # Pairs of overlapping wide fades form continuous beds.
    for c in (0,1):
        for k in (0,1):
            t=secs(.76*dur)
            wash=(.65+.17*np.sin(tau*t*.139+2*c)+.12*np.sin(tau*t*.237+3*k))
            n=wind*(noise(len(t),78,275)+.28*noise(len(t),200,950))*wash
            n+=leaf*noise(len(t),850,6400)*wash**2*(.8+.2*np.sin(tau*t*1.2))
            n+=hiss*noise(len(t),2500,7800)
            mix(a,dur*(k/2+.19),fade(n,1.5,1.6),1,2*c-1)
def chime(a,at,pan,level):
    for d,mul in [(0,1),(.18,.62)]:
        t=secs(2.7)
        x=sum(g*np.sin(tau*f*t)*np.exp(-t*r) for f,g,r in ((1173,.72,2.35),(1176,.28,2.46),(1882,.37,4.2),(2873,.1,5.3),(3927,.06,8.8)))
        mix(a,at+d,fade(x,.002,.4),level*mul,pan)

def score(is_end=False):
    a=track(25);beat=25/24
    # Original eight-bar waltz. The answer ends the opening's unresolved descent.
    chords=[(38,57,65),(34,53,62),(41,60,69),(36,55,64),
            (38,57,65),(34,53,62),(43,58,65),(33,55,64)]
    if is_end: chords[6:]=[(36,55,64),(41,57,65)]
    for i,(bass,l,h) in enumerate(chords):
        t=i*3*beat
        mix(a,t,piano(bass+12,2.85,.20),1,-.23)
        mix(a,t+.19,piano(l,2.6,.15),1,.05)
        mix(a,t+1.23,piano(h,1.63,.13),1,.28)
        mix(a,t-.48,bed(bass+12,4.35),.026,-.16)
        if is_end:mix(a,t-.39,bed(h,4.51),.013,.25)
    melody=[(.52,69,1,.37),(1.48,72,.42,.31),(2,74,2.7,.45),
            (5.07,69,.55,.27),(5.55,67,.38,.22),(6.08,65,2.1,.38),
            (8.55,64,.4,.2),(9,67,2.15,.29),
            (12.51,69,.84,.38),(13.52,72,.4,.31),(14,74,1.75,.44),
            (16,77,1.19,.39),(17.5,76,.44,.21),(18,74,1.15,.32)]
    melody+=[(19.5,72,.46,.23),(20,67,.54,.23),(21.02,69,.89,.26),(22,65,2.16,.31)] if is_end else [(20,67,.72,.25),(21,69,2.08,.3)]
    for t,note,d,vel in melody:
        mix(a,t*beat+rng.uniform(-.028,.028),piano(note,d*beat,vel),1,.06+(note-67)*.016)
    room(a,2.6 if not is_end else 1.65,.47)
    air(a,.004,.002 if not is_end else .0008,.0016)
    if is_end:
        for off,amp in [(0,.23),(.052,.11),(.146,.055)]:
            t=secs(.15)
            mix(a,.085+off,fade((.4*noise(len(t),730,5820)+np.sin(tau*252*t)+.45*np.sin(tau*668*t))*np.exp(-t*61),.0005,.03),amp,-.17)
    else:chime(a,10.4,-.6,.018)
    save('end' if is_end else 'title',a,-23.8 if is_end else -24.5)

def walk():
    a=track(36)
    air(a,.014,.007,.00076)
    for at,p in [(2,.43),(7,-.47),(15,.56),(26,-.67),(30,.33)]:
        dt=rng.uniform(1.1,2.4); t=secs(dt)
        mix(a,at,fade(noise(len(t),800,5300),dt*.41,dt*.49),rng.uniform(.004,.007),p)
        for i in range(19):
            t=secs(rng.uniform(.023,.16))
            x=noise(len(t),rng.uniform(650,1800),rng.uniform(3500,6750))
            mix(a,at+rng.uniform(0,dt),fade(x,.005,.02)*np.exp(-t*33),rng.uniform(.004,.016),p+.16*rng.uniform(-1,1))
    chime(a,8.15,.43,.035)
    chime(a,27.33,-.68,.02)
    music=track(36)
    for t,n,d in [(1,50,4.5),(2.43,69,1.6),(4.3,72,1.02),(5.16,74,2.9),
                  (12.8,46,3.2),(13.6,65,2),(16.22,60,2.7),(22.5,53,3.1),
                  (23.4,69,1.02),(24.26,67,1.1),(25.65,65,2.5),(32.1,64,2.9)]:
        mix(music,t,piano(n,d,.051 if n>=60 else .032),1,rng.uniform(-.27,.27))
    room(music,3.5,.94)
    save('walk',a+music,-30.1)

def test():
    a=track(11)
    for delay,dur,f,pan in [(0,2,349.228,-.26),(10,1,523.251,.26)]:
        t=secs(dur)
        phase=tau*f*t+.018*np.sin(tau*4*t)
        x=fade((np.cos(phase)+.085*np.cos(2*phase))*np.exp(-.72*t/dur),.019,.06)
        mix(a,delay,x,1,pan)
    assert np.all(a[2*SR:10*SR]==0)
    save('test',a,-29)

def save(name,a,db):
    a*=10**(db/20)/np.sqrt(np.mean(a*a))
    a*=min(1,.88/np.max(np.abs(a)))
    samples=np.rint(a*32767).astype('<i2')
    if name=="test":samples[[2*SR-1,10*SR]]=1  # one-LSB boundaries for precisely eight silent seconds
    filename=ROOT/f'{name}.wav'
    with wave.open(str(filename),'wb') as w:
        w.setparams((2,2,SR,len(samples),'NONE','not compressed'))
        w.writeframes(samples.tobytes())
    with wave.open(str(filename),'rb') as w:
        assert w.getparams()[:4]==(2,2,SR,len(samples))
        pcm=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape((-1,2)).astype(float)/32767
        if name=='test':
            assert np.all(pcm[2*SR:10*SR]==0)
            assert np.all(pcm[[2*SR-1,10*SR]]!=0)
        assert np.max(np.abs(pcm))<.89
        print('%5s  %2.1f seconds   rms %.1f dBFS   peak %.2f dBFS   loop boundary %.6f'%(name,len(samples)/SR,20*np.log10(np.sqrt(np.mean(pcm*pcm))),20*np.log10(np.max(np.abs(pcm))),np.max(np.abs(pcm[0]-pcm[-1]))))

def knock(a,at,level,pitch=1,pan=0):
    # Irregularly spaced modes of a tiny wooden catch. The first contact
    # has more high-frequency energy than its damped rebounds.
    t=secs(.145)
    x=noise(len(t),340,5400)*.38*np.exp(-550*t)
    for hz,weight,loss in ((285,.55,45),(601,1,62),(1120,.54,82),(2280,.2,143),(3420,.11,208)):
        x+=weight*np.sin(tau*hz*pitch*t)*np.exp(-loss*t)
    mix(a,at,fade(x,.0006,.02),level,pan)

def brush(a,at,d,level,pan,high):
    # Drag across grain with a varying contact area and tiny fibre catches.
    t=secs(d)
    grain=np.interp(t,np.linspace(0,d,round(d*106)+2),rng.uniform(.23,1.18,round(d*106)+2))
    body=noise(len(t),175,925)
    edge=noise(len(t),1230,high)
    x=body*.56+edge*grain*(.95-.4*t/d)
    mix(a,at,fade(x,.23*d,.42*d),level,pan)
    for _ in range(round(52*d)):
        u=rng.uniform(.08,.81)
        tt=secs(rng.uniform(.006,.018))
        tick=fade(noise(len(tt),1560,high)*np.exp(-tt*116),.0006,.005)
        mix(a,at+d*u,tick,level*rng.uniform(.22,1.1),pan)

def paper():
    a=np.zeros((round(.44*SR),2))
    brush(a,.003,.114,.46,-.34,6500)
    brush(a,.061,.185,.76,-.12,7100)
    brush(a,.165,.147,.62,.29,5480)
    # Flexing sheet changes curvature, springs flat, then settles.
    for at,d,hz,gain,p in ((.061,.095,348,.66,-.2),(.158,.12,203,.85,.1),(.277,.13,136,.89,.27)):
        t=secs(d)
        x=noise(len(t),hz,2.1*hz)*np.exp(-32*t)
        mix(a,at,fade(x,.002,.025),gain,p)
    brush(a,.269,.094,.56,.25,4200)
    save('page',a,-33)
    a=np.zeros((round(.55*SR),2))
    brush(a,.004,.104,.55,-.12,4200)
    brush(a,.072,.248,.6,.02,3690)
    brush(a,.199,.224,.78,.18,3300)
    brush(a,.335,.133,.53,.25,3000)
    knock(a,.384,1.22,.72,.23)
    save('file',a,-33.5)

def confirmations():
    a=np.zeros((round(.25*SR),2))
    knock(a,.002,.56,1.35,-.11)
    knock(a,.055,1,.91,.04)
    knock(a,.094,.16,.94,.04)
    save('latch',a,-35)
    for done,duration in ((False,.41),(True,1.24)):
        a=np.zeros((round(SR*duration),2))
        knock(a,.002,1,.89 if done else 1.21,-.08)
        # Felted bell tones share the score's D and A. A single partial
        # answers the alignment click, with a longer ring at deduction.
        for at,f,level,pan in ([(.044,440,.37,-.12),(.202,587.33,.32,.16)] if done else [(.024,880,.23,.09)]):
            t=secs(duration-at)
            tone=sum(v*np.sin(tau*f*m*t)*np.exp(-r*t*(1 if done else 2.4))
                     for m,v,r in ((1,1,4.8),(2.016,.25,10),(2.73,.12,14)))
            mix(a,at,fade(tone,.007,.13),level,pan)
        save('deduce' if done else 'align',a,-33 if done else -36)

def grove():
    # A 29-second loop against the 36-second walk score shifts the
    # placement of rustles and distant bird calls on each repeat.
    a=track(29)
    air(a,.19,.048,0)
    for at,pan in ((.7,-.64),(5.7,.71),(12.8,-.43),(17.3,.48),(25.9,-.78)):
        d=rng.uniform(1.6,3.7)
        t=secs(d)
        breeze=fade(noise(len(t),420,2360),d*.37,d*.58)
        mix(a,at,breeze,.21,pan)
        for _ in range(52):
            u=rng.uniform(0,1)
            t=secs(rng.uniform(.031,.19))
            leaf=fade(noise(len(t),rng.uniform(840,1970),rng.uniform(3400,6840)),.012,.04)
            mix(a,at+u*d,leaf,.094*np.sin(np.pi*u),pan+rng.uniform(-.18,.18))
    for at,pan,pitch,level in ((3.73,.54,1,.32),(14.63,-.68,.77,.19),(22.35,.37,.93,.21)):
        for delta,d,notes in ((0,.139,[2160,2630,2690,2350,1810]),(.226,.106,[2010,2240,2130,1640])):
            t=secs(d)
            pitchCurve=np.interp(t,np.linspace(0,d,len(notes)),notes)*pitch
            phase=tau*np.cumsum(pitchCurve+14*np.sin(tau*37*t))/SR
            voice=np.sin(phase)+.068*np.sin(2*phase)+.045*noise(len(t),1480,4400)
            mix(a,at+delta,fade(voice,.043,.069),level,pan)
    room(a,1.13,.44)
    save('grove',a,-44)

def foley():
    global rng
    rng=np.random.default_rng(195505)
    paper(); confirmations(); grove()

def north():
    global rng
    rng=np.random.default_rng(260610)
    # The descending phrase returns in reverse on the far side of the fold.
    a=track(42)
    for i,(low,mid,hi) in enumerate([(43,62,71),(42,62,69),(40,59,67),(36,55,64),
                                     (38,57,64),(40,59,67),(42,62,69),(43,62,71)]):
        at=i*5.25
        mix(a,at,bed(low+12,6.9),.026,-.15)
        mix(a,at,piano(low+12,3.8,.15),1,-.19)
        mix(a,at+.92,piano(mid,2.65,.101),1,.16)
        mix(a,at+2.43,piano(hi,2.1,.19),1,.28)
        if i in (0,2,4,6):
            mix(a,at+3.17,piano(hi+3 if i==2 else hi+2,.82,.081),1,.23)
            mix(a,at+3.79,piano(hi-2,2.23,.114),1,.12)
    air(a,.004,.0008,.001)
    room(a,2.27,.42)
    save('north',a,-29)
    a=np.zeros((round(.53*SR),2))
    for i,d in enumerate((.10,.15,.09)):
        brush(a,(.01,.15,.35)[i],d,.49,-.23+i*.13,7400)
    save('graphite',a,-37)
    a=np.zeros((round(.61*SR),2))
    for at,pan in ((.01,-.28),(.18,.01),(.32,.24)):
        brush(a,at,.218,.47,pan,4680)
        knock(a,at+.12,.53,.51,pan)
    save('crease',a,-34)
    a=np.zeros((round(.24*SR),2))
    t=secs(.19)
    heel=(noise(len(t),57,156)+.3*noise(len(t),250,390))*np.exp(-t*25)
    mix(a,0,fade(heel,.009,.04),1)
    brush(a,.034,.168,.12,0,2900)
    save('step',a,-38)

if __name__=='__main__':
    score(); walk(); score(True); test(); foley(); north()
