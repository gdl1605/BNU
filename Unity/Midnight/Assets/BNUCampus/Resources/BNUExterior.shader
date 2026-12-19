Shader "Campus/Exteriors" {
 SubShader {
  Tags { "RenderType"="Opaque" }
  Pass {
   Tags { "LightMode"="ForwardBase" }
   Cull Off
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #pragma multi_compile_fwdbase nolightmap nodirlightmap nodynlightmap novertexlight
   #include "UnityCG.cginc"
   #include "Lighting.cginc"
   #include "AutoLight.cginc"
   struct Vertex {float4 vertex:POSITION; half3 normal:NORMAL; half4 color:COLOR;};
   struct Data {float4 pos:SV_POSITION; half3 color:COLOR; half3 norm:TEXCOORD0; UNITY_FOG_COORDS(1) SHADOW_COORDS(2)};
   Data vert(Vertex v) {
    Data o;
    o.pos=UnityObjectToClipPos(v.vertex);
    o.norm=UnityObjectToWorldNormal(v.normal);
    o.color=v.color.rgb;
    #ifndef UNITY_COLORSPACE_GAMMA
     o.color=GammaToLinearSpace(o.color);
    #endif
    UNITY_TRANSFER_FOG(o,o.pos);
    TRANSFER_SHADOW(o)
    return o;
   }
   half4 frag(Data i):SV_Target {
    half3 n=normalize(i.norm);
    half direct=saturate(dot(n,_WorldSpaceLightPos0.xyz))*SHADOW_ATTENUATION(i);
    half3 ambient=UNITY_LIGHTMODEL_AMBIENT.rgb*(.8+.2*n.y);
    half4 c=half4(i.color*(ambient+direct*_LightColor0.rgb*.82),1);
    UNITY_APPLY_FOG(i.fogCoord,c);
    return c;
   }
   ENDCG
  }
  UsePass "Legacy Shaders/VertexLit/SHADOWCASTER"
 }
}
