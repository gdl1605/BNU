Shader "Campus/Cloth" {
SubShader {
 Tags {"RenderType"="Opaque"}
 Pass {
 Tags { "LightMode"="ForwardBase" }
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #pragma multi_compile_fog
 #pragma multi_compile_fwdbase nolightmap nodirlightmap nodynlightmap novertexlight
 #include "UnityCG.cginc"
   #include "CampusMist.cginc"
 #include "Lighting.cginc"
 #include "AutoLight.cginc"
 #include "CampusLamp.cginc"
 struct V {float4 vertex:POSITION;float3 n:NORMAL;float4 c:COLOR;};
 struct F {
    float4 pos:SV_POSITION;
    half3 n:TEXCOORD0;
    float3 world:TEXCOORD1;
    half3 c:COLOR;
    UNITY_FOG_COORDS(2)
    SHADOW_COORDS(3)
 };
 F vert(V v){
    F o;
    o.pos=UnityObjectToClipPos(v.vertex);
    o.n=UnityObjectToWorldNormal(v.n);
    o.world=mul(unity_ObjectToWorld,v.vertex).xyz;
    o.c=v.c.rgb;
    #ifndef UNITY_COLORSPACE_GAMMA
    o.c=GammaToLinearSpace(o.c);
    #endif
    UNITY_TRANSFER_FOG(o,o.pos);
    TRANSFER_SHADOW(o)
    return o;
 }
 half3 StudioLight(F i,half3 n,half3 v){
    half3 l=normalize(half3(.65,.83,.33)+v*.75);
    half d=dot(n,l);
    half3 light=lerp(half3(.66,.66,.83),half3(1.13,1.03,.95),smoothstep(-.16,.19,d))*(.93+.13*max(d,0));
    half rim=pow(1-saturate(dot(n,v)),3)*saturate(n.y*.45+n.x+.3);
    half h=pow(saturate(dot(n,normalize(l+v))),21);
    half grain=frac(sin(dot(floor(i.pos.xy),float2(12.3,31.2)))*1357.);
    return i.c*light*(.99+.01*grain)+half3(.99,.58,.26)*rim*.49+h*.048;
 }
 fixed4 frag(F i):SV_Target{
    half3 n=normalize(i.n);
    half3 v=normalize(_WorldSpaceCameraPos-i.world);
    half3 lit;
    if(_WorldSpaceCameraPos.y>=400){
        lit=StudioLight(i,n,v);
    }else{
        lit=CampusActorLight(i.c,i.world,n,v,SHADOW_ATTENUATION(i));
    }
    half4 c=half4(lit,1);
    UNITY_APPLY_FOG(i.fogCoord,c);
    c.rgb = CampusMist(c.rgb, i.world);
    return c;
 }
 ENDCG
 }
 UsePass "Legacy Shaders/VertexLit/SHADOWCASTER"
}
}
