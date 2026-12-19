Shader "Jingshi/Campus"
{
 Properties { _Color ("Finish",Color)=(.5,.5,.5,1) _Roughness("Roughness",Float)=.5 _Metallic("Metallic",Float)=0 _Style("Finish Type",Float)=0 _Emission("Emission",Float)=0 }
 SubShader
 {
  Tags { "RenderType"="Opaque" }
  Pass
  {
   Tags { "LightMode"="ForwardBase" }
   Cull Off
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   struct App {float4 vertex:POSITION;float3 normal:NORMAL;};
   struct Vary {float4 pos:SV_POSITION;float3 world:TEXCOORD0;float3 normal:TEXCOORD1;UNITY_FOG_COORDS(2)};
   float4 _Color;float _Roughness,_Metallic,_Style,_Emission;
   Vary vert(App i){Vary o;o.pos=UnityObjectToClipPos(i.vertex);o.world=mul(unity_ObjectToWorld,i.vertex).xyz;o.normal=UnityObjectToWorldNormal(i.normal);UNITY_TRANSFER_FOG(o,o.pos);return o;}
   float hash(float2 p){float3 q=frac(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return frac((q.x+q.y)*q.z);}
   fixed4 frag(Vary i):SV_Target
   {
    float3 N=normalize(i.normal),V=normalize(_WorldSpaceCameraPos-i.world);
    N*=dot(N,V)<0?-1:1;
    float3 L=normalize(float3(.79,.34,-.51)),H=normalize(L+V);
    float3 reflected=reflect(-V,N);
    float fresnel=pow(1.-saturate(dot(N,V)),4.);
    float key=saturate(dot(N,L));
    float up=saturate(N.y*.5+.5);
    float foot=lerp(.73,1.,smoothstep(.0,2.8,i.world.y));
    float3 ambient=lerp(float3(.29,.35,.405),float3(.55,.62,.70),up);
    float3 color=_Color.rgb;
    float scale=1.-smoothstep(.009,.045,max(fwidth(i.world.x),fwidth(i.world.z)));
    float2 surface=abs(N.x)>.6?i.world.zy:i.world.xy;
    color*=.97+.06*hash(floor(surface*31.))*scale;
    float exponent=lerp(100.,17.,_Roughness);
    float spec=pow(saturate(dot(N,H)),exponent);
    // Cool open-sky fill and low sunset combine on the real split normals of the facade.
    float3 c=color*(ambient+float3(.69,.43,.225)*key)*foot;
    c+=spec*lerp(float3(.16,.13,.095),color,_Metallic)*(.28+.95*_Metallic);
    float roof=smoothstep(25.,27.,i.world.y)*step(i.world.y,31.8)*saturate(-N.y);
    c+=color*roof*float3(.22,.16,.09);
    float edge=pow(1.-saturate(dot(N,V)),2.5)*key;
    c+=color*edge*float3(.23,.135,.055);
    if(_Style>.5 && _Style<1.5)
    {
       float horizon=smoothstep(-.15,.45,reflected.y);
       float3 sky=lerp(float3(.075,.15,.215),float3(.33,.49,.62),horizon);
       float sunset=pow(saturate(dot(reflected,normalize(float3(.79,.18,-.51)))),17.);
       sky+=sunset*float3(.70,.345,.10);
       float face=abs(N.x)>.6?i.world.z:i.world.x;
       float2 roomId=floor(float2(face*.28,i.world.y*.274)+float2(.13,.09));
       float room=hash(roomId+float2(17.,31.));
       float lit=step(.735,room)*step(1.4,i.world.y);
       float2 pane=frac(float2(face*.28,i.world.y*.274)+float2(.13,.09));
       // A recessed office contains a pale blind and a restrained strip of ceiling light.
       float blind=.86+.10*sin(pane.y*21.)+.07*smoothstep(.18,.8,pane.x);
       float ceiling=smoothstep(.68,.78,pane.y)*(1.-smoothstep(.90,.97,pane.y));
       float3 interior=float3(1.02,.625,.285)*blind+ceiling*float3(.12,.095,.065);
       c=lerp(c,sky,.49+.29*fresnel);
       c=lerp(c,interior,lit*.92);
       c+=spec*float3(.22,.17,.11);
    }
    if(_Style>1.5)
    {
       float patina=hash(floor(surface*11.));
       c=color*(float3(.52,.45,.32)+key*float3(.92,.56,.25));
       c+=spec*float3(.48,.31,.115)+fresnel*float3(.24,.145,.044);
       c*=.94+.10*patina;
    }
    c+=_Emission*color*.48;
    fixed4 result=fixed4(c,1);UNITY_APPLY_FOG(i.fogCoord,result);return result;
   }
   ENDCG
  }
 }
}
