Shader "Jingshi/Rig"
{
 Properties { _Reload ("Reload",Float)=0 }
 SubShader
 {
  Tags { "RenderType"="Opaque" "Queue"="Geometry" }
  Pass
  {
   Cull Off
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma target 3.0
   #include "UnityCG.cginc"
   struct Vertex { float4 p:POSITION; float3 n:NORMAL; float4 c:COLOR; float2 anim:TEXCOORD1; };
   struct Vary { float4 p:SV_POSITION; float3 n:TEXCOORD0; float3 pos:TEXCOORD1; float3 local:TEXCOORD2; float4 c:COLOR; };
   float _Reload;
   Vary vert(Vertex i) {
     float t=saturate(_Reload);
     float3 materialPoint=i.p.xyz;
     // Reach, draw, a held exchange, seating and re-grasp all use normalized reload progress.
     // The sideward clearance move keeps the glove outside the receiver during both transitions.
     float reach=smoothstep(.10,.22,t);
     float draw=smoothstep(.22,.36,t);
     float seat=smoothstep(.54,.73,t);
     float3 magOffset=float3(.009,-.255,-.025)*draw*(1.-seat);
     float3 clear=float3(-.095,-.055,-.025);
     float3 grasp=float3(-.018,-.166,-.128);
     float3 handOffset=lerp(clear*smoothstep(.0,.10,t),grasp,reach);
     float returnToSide=smoothstep(.81,.93,t);
     handOffset=lerp(handOffset,clear,returnToSide);
     handOffset*=1.-smoothstep(.93,1.,t);
     float seatTap=sin(saturate((t-.73)/.08)*3.14159265)*step(t,.81)*step(.73,t);
     handOffset.y+=seatTap*.012;
     float angle=1.18682*reach*(1.-returnToSide);
     float sn=sin(angle),cs=cos(angle);
     float3 pivot=float3(-.095,-.085,.60);
     float3 rel=i.p.xyz-pivot;
     float3 turned=float3(rel.x,rel.y*cs-rel.z*sn,rel.y*sn+rel.z*cs)+pivot;
     float3 handNormal=float3(i.n.x,i.n.y*cs-i.n.z*sn,i.n.y*sn+i.n.z*cs);
     i.p.xyz=lerp(i.p.xyz,turned+handOffset+magOffset,i.anim.y)+magOffset*i.anim.x;
     float3 normal=normalize(lerp(i.n,handNormal,i.anim.y));
     Vary o; o.p=UnityObjectToClipPos(i.p); o.pos=mul(unity_ObjectToWorld,i.p).xyz;
     o.n=UnityObjectToWorldNormal(normal); o.c=i.c; o.local=materialPoint; return o;
   }
   float grain(float3 p) {
     p=frac(p*.1031); p+=dot(p,p.yzx+33.33); return frac((p.x+p.y)*p.z);
   }
   float3 environment(float3 r,float rough) {
     float3 horizon=lerp(float3(.016,.025,.032),float3(.18,.28,.34),smoothstep(-.5,.75,r.y));
     float3 a=normalize(mul((float3x3)unity_CameraToWorld,float3(-.6,.7,-.4)));
     float3 b=normalize(mul((float3x3)unity_CameraToWorld,float3(.8,.2,-.5)));
     horizon+=float3(.54,.72,.82)*pow(saturate(dot(r,a)),lerp(70.,5.,rough));
     horizon+=float3(.68,.43,.22)*pow(saturate(dot(r,b)),lerp(94.,9.,rough));
     return horizon;
   }
   float4 frag(Vary i):SV_Target {
     float studio=unity_OrthoParams.w;
     float3 perspective=normalize(_WorldSpaceCameraPos-i.pos);
     float3 parallel=normalize(mul((float3x3)unity_CameraToWorld,float3(0,0,-1)));
     float3 V=normalize(lerp(perspective,parallel,studio)),N=normalize(i.n);
     N*=dot(N,V)<0?-1:1;
     float3 K=normalize(mul((float3x3)unity_CameraToWorld,float3(-.48,.62,-.78)));
     float3 R=normalize(mul((float3x3)unity_CameraToWorld,float3(.72,.22,-.65)));
     float metal=saturate(i.c.a);
     if(metal>.96) return float4(i.c.rgb*.8,1);
     float footprint=max(fwidth(i.local.x),max(fwidth(i.local.y),fwidth(i.local.z)));
     float close=1.-smoothstep(.0006,.003,footprint);
     float micro=lerp(.5,grain(floor(i.local*860)),close);
     float cloth=1.-smoothstep(.13,.27,metal);
     float weave=(sin(i.local.y*1420)*sin(i.local.z*1420))*.055*close*cloth;
     float scratches=pow(saturate(sin(i.local.z*420.+sin(i.local.x*80.)*.32)),22.)*.045*close;
     float3 base=i.c.rgb*(.93+.11*micro+weave);
     base=lerp(base,sqrt(max(base,float3(.001,.001,.001))),.10+studio*.10);
     base+=scratches*metal;
     // Fine, filtered bead-blasting and directional polishing distinguish painted metal from cloth.
     float machining=(micro-.5)*.065*metal;
     float rough=clamp(lerp(.82,.25,metal)+machining,.19,.9);
     float a=rough*rough,a2=a*a;
     float3 H=normalize(V+K);
     float NoV=max(.03,saturate(dot(N,V))),NoL=saturate(dot(N,K)),NoH=saturate(dot(N,H));
     float VoH=saturate(dot(V,H));
     float den=NoH*NoH*(a2-1.)+1.;
     float D=a2/max(.002,3.14159265*den*den);
     float k=(rough+1.)*(rough+1.)*.125;
     float G=(NoL/(NoL*(1.-k)+k))*(NoV/(NoV*(1.-k)+k));
     float3 F0=lerp(float3(.035,.04,.045),base*.78,metal);
     float3 F=F0+(1.-F0)*pow(1.-VoH,5.);
     float3 spec=D*G*F/max(.04,4.*NoV*max(.03,NoL));
     float fill=saturate(dot(N,R));
     float sky=saturate(N.y*.5+.5);
     float3 col=base*(.35+studio*.14+(.78+studio*.14)*NoL+.24*fill+.08*sky)*(1.-metal*.12);
     col+=spec*NoL*1.75;
     // A broad cool window is visible across rounded optics and beveled receivers.
     float band=pow(saturate(dot(reflect(-V,N),normalize(mul((float3x3)unity_CameraToWorld,float3(-.18,.48,-.85))))),30.);
     col+=float3(.12,.18,.21)*band*metal*(.5+.5*studio);
     float3 fresnel=F0+(1.-F0)*pow(1.-NoV,5.);
     col+=environment(reflect(-V,N),rough)*fresnel*(.55+metal*.85+studio*.25);
     float rim=pow(1.-NoV,3.);
     col+=float3(.13,.21,.26)*rim*(.22+studio*.36);
     col+=cloth*base*.22*pow(1.-NoV,3.);
     return float4(saturate(col),1);
   }
   ENDCG
  }
 }
}
