Shader "Jingshi/Field"
{
    Properties { _Color ("Surface",Color) = (1,1,1,1) }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        CGPROGRAM
        #pragma surface surf Lambert addshadow noforwardadd exclude_path:deferred
        struct Input { float3 worldPos; };
        fixed4 _Color;
        void surf(Input i, inout SurfaceOutput o)
        {
            o.Albedo = _Color.rgb;
            o.Emission = .15 * _Color.rgb;
            o.Alpha = 1;
        }
        ENDCG
    }
}
