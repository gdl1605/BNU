Shader "Jingshi/Cargo"
{
    Properties {
        _Color ("Enamel",Color) = (.35,.42,.44,1)
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        CGPROGRAM
        #pragma target 3.0
        #pragma surface surf Standard fullforwardshadows exclude_path:deferred
        struct Input {float3 worldPos;float3 worldNormal;};
        fixed4 _Color;
        float Hash(float2 q) {
            float3 p=frac(q.xyx*.1031);p+=dot(p,p.yzx+33.33);return frac((p.x+p.y)*p.z);
        }
        float Noise(float2 p) {
            float2 f=frac(p);p=floor(p);f=f*f*(3.-2.*f);
            return lerp(lerp(Hash(p),Hash(p+float2(1,0)),f.x),lerp(Hash(p+float2(0,1)),Hash(p+1.),f.x),f.y);
        }
        void surf(Input i,inout SurfaceOutputStandard o)
        {
            float3 p=i.worldPos;
            float2 uv=float2(abs(i.worldNormal.x)>.5?p.z:p.x,p.y);
            float macro=Noise(uv*1.1),mottle=Noise(uv*7.7);
            float fade=1.-smoothstep(.009,.055,max(fwidth(uv.x),fwidth(uv.y)));
            float fine=(Noise(uv*121.)-.5)*fade;
            float run=Noise(float2(uv.x*27.,uv.y*.61));
            float lower=1.-smoothstep(.10,.63,p.y);
            float damp=lower*(.25+.75*Noise(uv*float2(4.2,.43)));
            float oxide=smoothstep(.66,.83,macro*.63+mottle*.37)*(lower*.80+.13);
            float scratches=smoothstep(.92,.98,Noise(uv*float2(92.,7.)))*fade*.37;
            float3 enamel=_Color.rgb*(.90+.09*macro+.11*mottle+fine*.075);
            enamel=lerp(enamel,float3(.205,.116,.063),oxide*.76);
            enamel=lerp(enamel,enamel*float3(.53,.61,.59),damp*.47);
            enamel=lerp(enamel,float3(.44,.46,.45),scratches);
            float wet=smoothstep(.39,.76,run)*.21;
            o.Albedo=enamel;
            o.Metallic=lerp(.36,.06,oxide+damp*.25);
            o.Smoothness=.26+wet-.16*oxide;
            o.Occlusion=.88+.12*mottle;
            float facing=saturate(i.worldNormal.y*.5+.5);
            o.Emission=enamel*lerp(float3(.20,.235,.25),float3(.42,.455,.48),facing);
            o.Emission+=float3(.075,.082,.09)*pow(1.-saturate(dot(normalize(_WorldSpaceCameraPos-p),i.worldNormal)),3);
            o.Alpha=1;
        }
        ENDCG
    }
    FallBack "Diffuse"
}
