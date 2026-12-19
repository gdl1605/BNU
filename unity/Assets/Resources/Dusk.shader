Shader "Jingshi/Dusk"
{
    SubShader
    {
        Tags { "Queue"="Background" "RenderType"="Background" }
        Cull Front ZWrite Off
        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"
            struct Varyings { float4 pos:SV_POSITION; float3 dir:TEXCOORD0; };
            Varyings vert(float4 vertex:POSITION)
            {
                Varyings o;
                o.pos=UnityObjectToClipPos(vertex);
                o.dir=vertex.xyz;
                return o;
            }
            float hash(float2 p) {
                float3 a=frac(p.xyx*float3(.1031,.11369,.13787));
                a+=dot(a,a.yzx+19.19);
                return frac((a.x+a.y)*a.z);
            }
            float noise(float2 p) {
                float2 f=frac(p); p=floor(p); f=f*f*(3.-2.*f);
                return lerp(lerp(hash(p),hash(p+float2(1,0)),f.x),
                            lerp(hash(p+float2(0,1)),hash(p+1.),f.x),f.y);
            }
            fixed4 frag(Varyings i):SV_Target
            {
                float3 d=normalize(i.dir);
                float y=max(0,d.y);
                float sun=saturate(dot(d, normalize(float3(.57,.32,1))));
                float2 p=d.xz/(y+.09)*float2(1.9,4.4)+float2(_Time.y*.012,0);
                float n=.51*noise(p)+.27*noise(p*2.03)+.15*noise(p*4.2)+.07*noise(p*8.);
                float3 sky=lerp(float3(.96,.69,.50),float3(.12,.28,.39),smoothstep(0,.65,y));
                float shade=smoothstep(.34,.76,n)*smoothstep(.01,.25,y);
                sky=lerp(sky,float3(.14,.23,.30)+float3(.37,.21,.135)*pow(sun,9),shade);
                sky+=float3(1,.52,.21)*(.46*pow(sun,10)+.7*pow(sun,95))*(1.3-n);
                sky+=float3(1,.95,.70)*smoothstep(.99942,.99957,sun);
                return fixed4(sky,1);
            }
            ENDCG
        }
    }
}
