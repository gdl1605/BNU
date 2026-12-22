Shader "Campus/Solid" {
 Properties {
  _Color ("Color", Color) = (1,1,1,1)
  _EmissionColor ("Emission", Color) = (0,0,0,1)
 }
 SubShader {
  Tags { "RenderType"="Opaque" }
  Pass {
   Tags { "LightMode"="ForwardBase" }
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma multi_compile_fog
   #pragma multi_compile_fwdbase nolightmap nodirlightmap nodynlightmap novertexlight
   #include "UnityCG.cginc"
   #include "Lighting.cginc"
   #include "AutoLight.cginc"
   fixed4 _Color;
   half4 _EmissionColor;
   struct Vertex { float4 vertex:POSITION; half3 normal:NORMAL; };
   struct Data { float4 pos:SV_POSITION; half3 norm:TEXCOORD0; UNITY_FOG_COORDS(1) SHADOW_COORDS(2) };
   Data vert(Vertex v) {
    Data o;
    o.pos = UnityObjectToClipPos(v.vertex);
    o.norm = UnityObjectToWorldNormal(v.normal);
    UNITY_TRANSFER_FOG(o, o.pos);
    TRANSFER_SHADOW(o)
    return o;
   }
   half4 frag(Data i) : SV_Target {
    half3 n = normalize(i.norm);
    half direct = saturate(dot(n, _WorldSpaceLightPos0.xyz)) * SHADOW_ATTENUATION(i);
    half3 ambient = UNITY_LIGHTMODEL_AMBIENT.rgb * (.8 + .2 * n.y);
    half4 c = half4(_Color.rgb * (ambient + direct * _LightColor0.rgb * .82) + _EmissionColor.rgb, 1);
    UNITY_APPLY_FOG(i.fogCoord, c);
    return c;
   }
   ENDCG
  }
  UsePass "Legacy Shaders/VertexLit/SHADOWCASTER"
 }
}
