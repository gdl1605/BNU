Shader "Jingshi/Timber"
{
    Properties {_Color("Oiled hardwood",Color)=(.40,.30,.20,1)}
    SubShader
    {
        Tags {"RenderType"="Opaque"}
        CGPROGRAM
        #pragma target 3.0
        #pragma surface surf Standard fullforwardshadows exclude_path:deferred
        struct Input {float3 worldPos;float3 worldNormal;};
        fixed4 _Color;
        float Hash(float2 q) {float3 p=frac(q.xyx*.1031);p+=dot(p,p.yzx+33.33);return frac((p.x+p.y)*p.z);}
        float Noise(float2 p) {
            float2 f=frac(p);p=floor(p);f=f*f*(3.-2.*f);
            return lerp(lerp(Hash(p),Hash(p+float2(1,0)),f.x),lerp(Hash(p+float2(0,1)),Hash(p+1.),f.x),f.y);
        }
        void surf(Input i,inout SurfaceOutputStandard o)
        {
            float3 p=i.worldPos;
            float along=p.x,cross=abs(i.worldNormal.y)>.5?p.z:p.y;
            float warp=Noise(float2(along*.79,cross*3.1));
            float grain=Noise(float2(along*1.8+warp*.3,cross*123.+warp*9.));
            float wide=Noise(float2(along*.38,cross*9.));
            float fade=1.-smoothstep(.006,.027,max(fwidth(along),fwidth(cross)));
            float lines=.5+.5*sin(cross*387.+warp*21.);
            float finish=.81+.25*wide+fade*(grain-.5)*.18;
            finish-=pow(lines,8.)*.065*fade;
            float end=step(.7,abs(i.worldNormal.x));
            float2 ringPoint=p.yz*float2(43.,37.);
            float growth=.88+.08*sin(length(ringPoint)+Noise(p.yz*8.)*7.);
            o.Albedo=_Color.rgb*lerp(finish,growth,end);
            o.Metallic=.025;
            o.Smoothness=.25+.13*wide;
            o.Occlusion=.92+.08*wide;
            o.Emission=o.Albedo*.025;
            o.Alpha=1;
        }
        ENDCG
    }
    FallBack "Diffuse"
}
