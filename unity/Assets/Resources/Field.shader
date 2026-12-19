Shader "Jingshi/Field"
{
    Properties { _Color ("Surface",Color) = (1,1,1,1)
                 _Mode ("Detail",Float) = 0 }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        CGPROGRAM
        #pragma surface surf Lambert addshadow noforwardadd exclude_path:deferred
        struct Input { float3 worldPos; float3 worldNormal; float3 viewDir; };
        fixed4 _Color;
        half _Mode;
        float hash(float2 q) {
            float3 p=frac(q.xyx*.1031);
            p+=dot(p,p.yzx+33.33);
            return frac((p.x+p.y)*p.z);
        }
        void surf(Input i, inout SurfaceOutput o)
        {
            float3 p=i.worldPos;
            float3 c=_Color.rgb;
            float3 light=c*.18;
            if (_Mode==1) {
                // Slabs, wet stone and a streak of sunset across the plaza.
                float2 uv=p.xz*.80;
                float2 grid=abs(frac(uv-.5)-.5)/max(fwidth(uv),.001);
                float joint=1.-saturate(min(grid.x,grid.y));
                float grain=hash(floor(p.xz*52));
                float puddle=smoothstep(.05,.85,sin(p.x*.74+p.z*.12)*.42+.5*cos(p.z*.41+p.x*.9)+.35);
                float sun=saturate(dot(normalize(-i.viewDir.xz),normalize(float2(.57,1))));
                c*=.86+.10*hash(floor(uv))+.07*grain-.22*joint;
                light+=float3(.08,.13,.16)*puddle+float3(1,.46,.16)*pow(sun,26)*(.12+puddle*.38)*(.65+.35*grain);
            }
            if (_Mode==2) {
                // Warm, independently lit window bays on all four facades.
                float2 uv=float2(abs(i.worldNormal.x)>.5?p.z:p.x,p.y)*float2(.26,.265);
                float2 f=frac(uv);
                float lit=step(.74,hash(floor(uv)));
                float lattice=step(.035,abs(f.x-.5))*step(.09,f.x)*step(f.x,.91)*step(.17,f.y)*step(f.y,.82);
                float3 glass=lerp(float3(.075,.15,.21),float3(.85,.47,.19),lit);
                c=lerp(c*.79,glass,lattice);
                light=lerp(light,.34*glass+lit*float3(.50,.28,.07),lattice);
            }
            if (_Mode==3) {
                float2 uv=p.xz+.5;
                float2 grid=abs(frac(uv-.5)-.5)/max(fwidth(uv),.001);
                float gridLine=1.-saturate(min(grid.x,grid.y));
                float t=smoothstep(-10.,10.,p.x);
                float3 tint=lerp(float3(.065,.72,.88),float3(1,.29,.075),t);
                float rim=1.-smoothstep(0.,4.,min(16.-abs(p.x),8.5-abs(p.z)));
                float circle=1.-smoothstep(.02,.12,abs(length(p.xz)-3.1));
                c=lerp(c*.52,c,.34+.35*hash(floor(uv))+.31*gridLine);
                light+=tint*(.05+.16*gridLine+.24*rim)+float3(.05,.34,.37)*circle;
            }
            o.Albedo=c;
            o.Emission=light;
            o.Alpha=1;
        }
        ENDCG
    }
}
