Shader "Jingshi/Rig"
{
 SubShader
 {
  Tags { "RenderType"="Opaque" "Queue"="Geometry" }
  Pass
  {
   Cull Off
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #include "UnityCG.cginc"
   struct Vertex { float4 p:POSITION; float3 n:NORMAL; float4 c:COLOR; };
   struct Vary { float4 p:SV_POSITION; float3 n:TEXCOORD0; float3 pos:TEXCOORD1; float3 local:TEXCOORD2; float4 c:COLOR; };
   Vary vert(Vertex i) {
     Vary o; o.p=UnityObjectToClipPos(i.p); o.pos=mul(unity_ObjectToWorld,i.p).xyz;
     o.n=UnityObjectToWorldNormal(i.n); o.c=i.c; o.local=i.p.xyz; return o;
   }
   float grain(float3 p) {
     p=frac(p*.1031); p+=dot(p,p.yzx+33.33); return frac((p.x+p.y)*p.z);
   }
   float4 frag(Vary i):SV_Target {
     float3 V=normalize(_WorldSpaceCameraPos-i.pos),N=normalize(i.n);
     N*=dot(N,V)<0?-1:1;
     float3 K=normalize(mul((float3x3)unity_CameraToWorld,float3(-.55,.89,.35)));
     float3 R=normalize(mul((float3x3)unity_CameraToWorld,float3(.78,.45,-.45)));
     float metal=i.c.a;
     if(metal>.96) return float4(i.c.rgb,1);
     // Subpixel grain fades to its average during rotation and movement.
     float footprint=max(fwidth(i.local.x),max(fwidth(i.local.y),fwidth(i.local.z)));
     float micro=lerp(.5,grain(floor(i.local*640)),1.-smoothstep(.0005,.0028,footprint));
     float3 base=i.c.rgb*(.97+.06*micro);
     float fabric=(sin(i.local.y*920)*sin(i.local.z*920))*.027;
     base*=1.+fabric*(1.-smoothstep(.0005,.002,footprint))*(1.-smoothstep(.1,.24,metal));
     float shine=pow(saturate(dot(N,normalize(V+K))),lerp(12.,72.,metal));
     float rim=pow(1.-saturate(dot(V,N)),3.);
     float3 col=base*(.60+float3(.73,.87,.99)*saturate(dot(N,K)));
     col+=float3(.71,.85,1.)*shine*(.022+metal*.38);
     col+=float3(1.,.64,.34)*saturate(dot(N,R))*(base*.69+(.045+.38*metal)*rim);
     col+=rim*float3(.12,.19,.26);
     float3 reflection=reflect(-V,N);
     float glass=smoothstep(.76,.91,metal);
     col+=glass*(float3(.025,.12,.17)+float3(.18,.4,.53)*smoothstep(.16,.64,reflection.y));
     col+=metal*float3(.025,.055,.086)*smoothstep(-.3,.74,reflection.y);
     return float4(saturate(col),1);
   }
   ENDCG
  }
 }
}
