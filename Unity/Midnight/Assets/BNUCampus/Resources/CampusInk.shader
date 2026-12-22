Shader "Campus/Ink" {
 SubShader {
  Tags {"RenderType"="Opaque"}
  Pass {
   Tags {"LightMode"="ForwardBase"}
   Cull Off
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
   struct V {float4 vertex:POSITION;float3 normal:NORMAL;float4 pen:TEXCOORD0;float4 colour:COLOR;};
   struct F {
       float4 pos:SV_POSITION;
       half3 tint:COLOR;
       float3 world:TEXCOORD0;
       UNITY_FOG_COORDS(1)
       SHADOW_COORDS(2)
   };
   F vert(V v) {
       F o;
       float3 world=mul(unity_ObjectToWorld,v.vertex).xyz;
       float3 n=UnityObjectToWorldNormal(v.normal);
       float3 view=mul(UNITY_MATRIX_V,float4(world,1)).xyz;
       // A small, capped distance correction prevents subpixel pen strokes from blinking.
       float metresPerPixel=max(0,-view.z)*2/(_ScreenParams.y*UNITY_MATRIX_P._m11);
       float extra=clamp(.74*metresPerPixel-.021,0,.029);
       if(dot(v.pen.zw,v.pen.zw)>0) {
           float2 up=mul((float3x3)UNITY_MATRIX_V,n).xy;
           up=normalize(float2(up.x,max(.25,up.y)));
           float2 delta=v.pen.xy+v.pen.zw*(1+extra/.022);
           view.xy+=float2(up.y,-up.x)*delta.x+up*delta.y;
       } else {
           view+=mul((float3x3)UNITY_MATRIX_V,n)*extra;
       }
       o.pos=mul(UNITY_MATRIX_P,float4(view,1));
       o.world=mul(UNITY_MATRIX_I_V,float4(view,1)).xyz;
       o.tint=v.colour.rgb;
       #ifndef UNITY_COLORSPACE_GAMMA
       o.tint=GammaToLinearSpace(o.tint);
       #endif
       UNITY_TRANSFER_FOG(o,o.pos);
       TRANSFER_SHADOW(o)
       return o;
   }
   fixed4 frag(F i):SV_Target {
       half3 ink=i.tint;
       if(_WorldSpaceCameraPos.y<400) {
           half3 eye=normalize(_WorldSpaceCameraPos-i.world);
           // Use the same broad normal on all strokes so the line reads as ink.
           ink=CampusActorLight(ink,i.world,normalize(eye+half3(0,.65,0)),eye,SHADOW_ATTENUATION(i));
       }
       half4 c=half4(ink,1);
       UNITY_APPLY_FOG(i.fogCoord,c);
       c.rgb = CampusMist(c.rgb, i.world);
       return c;
   }
   ENDCG
  }
 }
}
