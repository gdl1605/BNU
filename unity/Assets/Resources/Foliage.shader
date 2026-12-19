Shader "Jingshi/Foliage"
{
 Properties { _Color("Tint",Color)=(1,1,1,1) _Kind("Plant",Float)=0 }
 SubShader
 {
  Tags { "Queue"="AlphaTest" "RenderType"="TransparentCutout" "DisableBatching"="False" }
  Cull Off
  Pass
  {
   Tags { "LightMode"="ForwardBase" }
   CGPROGRAM
   #pragma target 3.0
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #include "UnityCG.cginc"
   struct A { float4 vertex:POSITION;float3 normal:NORMAL;float2 uv:TEXCOORD0;float4 color:COLOR; };
   struct V { float4 pos:SV_POSITION;float3 p:TEXCOORD0;float3 n:TEXCOORD1;float2 uv:TEXCOORD2;float4 color:COLOR;UNITY_FOG_COORDS(3) };
   float4 _Color;float _Kind;
   float hash(float2 p){return frac(sin(dot(p,float2(127.1,311.7)))*43758.5453);}
   V vert(A i)
   {
    V o;float3 p=mul(unity_ObjectToWorld,i.vertex).xyz;
    float breeze=sin(_Time.y*1.32+p.x*.67+p.z*.41)+.43*sin(_Time.y*2.1+p.z*1.71+p.x*1.4);
    float wind=i.color.a*min(.065+p.y*.008,.14);
    p.x+=breeze*wind;p.z+=sin(_Time.y*.91+p.x*.33+p.z*.7)*wind*.43;
    o.pos=mul(UNITY_MATRIX_VP,float4(p,1));o.p=p;o.n=UnityObjectToWorldNormal(i.normal);
    o.uv=i.uv;o.color=i.color;UNITY_TRANSFER_FOG(o,o.pos);return o;
   }
   // Elliptical leaflets with pointed tips, a raised central vein and fine serration.
   float shape(float2 uv,float2 center,float2 axis,float longSide,float wide)
   {
    float2 p=uv-center;
    float x=dot(p,axis)/longSide,y=dot(p,float2(-axis.y,axis.x))/wide;
    float contour=x*x+y*y*(1.+.05*sin(x*72.));
    return 1.-contour;
   }
   fixed4 frag(V i,float facing:VFACE):SV_Target
   {
    float2 uv=i.uv;float mask=1.,vein=0.;float3 tint=i.color.rgb*_Color.rgb;
    if(_Kind<.5)
    {
     float2 axis=normalize(float2(.53,.85));
     mask=shape(uv,float2(.51,.80),normalize(float2(.09,.99)),.179,.080);
     mask=max(mask,shape(uv,float2(.31,.65),normalize(float2(-.68,.73)),.173,.078));
     mask=max(mask,shape(uv,float2(.69,.64),normalize(float2(.75,.66)),.178,.083));
     mask=max(mask,shape(uv,float2(.25,.40),normalize(float2(-.87,.49)),.190,.093));
     mask=max(mask,shape(uv,float2(.74,.39),normalize(float2(.87,.49)),.191,.095));
     mask=max(mask,shape(uv,float2(.31,.18),normalize(float2(-.80,.6)),.145,.068));
     mask=max(mask,shape(uv,float2(.69,.17),normalize(float2(.85,.53)),.141,.071));
     float stem=.0045-abs(uv.x-(.5+.018*sin(uv.y*5.)));
     mask=max(mask,stem*100.*step(.06,uv.y)*step(uv.y,.9));
     clip(mask-.025);
     vein=exp(-abs(frac(uv.x*7.+uv.y*3.5)-.5)*38.)*.14;
     tint*=.78+.24*uv.y+.17*hash(floor(uv*39.));
     tint+=float3(.13,.105,.025)*vein;
    }
    else if(_Kind<1.5)
    {
     float grain=hash(floor(float2(i.p.x+i.p.z,i.p.y)*float2(68.,9.)));
     float ridges=pow(abs(sin((i.p.x+i.p.z)*86.+sin(i.p.y*1.8)*2.)),6.);
     tint*=.65+.42*grain-.23*ridges;
    }
    else if(_Kind<2.5)
    {
     mask=shape(uv,float2(.5,.5),float2(0,1),.49,.30);clip(mask-.02);
     tint*=.7+.3*hash(floor(uv*12.));
     vein=exp(-abs(uv.x-.5)*100.);tint+=vein*.12;
    }
    else if(_Kind<3.5)
    {
     float width=.24*pow(max(.001,1.-uv.y),.55);
     clip(width-abs(uv.x-.5-.13*sin(uv.y*2.4)));
     tint*=.55+.5*uv.y;
    }
    else
    {
     float2 p=uv-.5;float angle=atan2(p.y,p.x);float r=length(p);
     clip(.24+.13*cos(angle*5.)-r);
     tint=lerp(float3(.81,.44,.085),tint,smoothstep(.035,.13,r));
    }
    float3 N=normalize(i.n)*(facing>0?1.:-1.);
    float3 L=normalize(float3(.57,.32,1.));
    float3 V=normalize(_WorldSpaceCameraPos-i.p);
    float diffuse=saturate(dot(N,L)*.7+.3);
    float back=pow(saturate(dot(V,-L)),3.)*saturate(dot(-N,L));
    float cavity=.74+.26*saturate(i.p.y*.16);
    float3 col=tint*(float3(.41,.49,.56)+float3(1.04,.83,.53)*diffuse)*cavity;
    col+=tint*float3(1.0,.61,.17)*back*.72*step(_Kind,.5);
    col+=float3(.35,.38,.36)*pow(saturate(dot(N,normalize(V+L))),30.)*.075;
    fixed4 result=fixed4(col,1);UNITY_APPLY_FOG(i.fogCoord,result);return result;
   }
   ENDCG
  }
 }
}
