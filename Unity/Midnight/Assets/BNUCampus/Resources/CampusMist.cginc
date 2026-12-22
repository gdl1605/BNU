#ifndef CAMPUS_MIST_INCLUDED
#define CAMPUS_MIST_INCLUDED
// Match seconds, daylight fade and extinction. Use the same world-space
// field for scenery, cutout leaves and characters, including WebGL.
float4 _CampusMist;
half3 CampusMistTint()
{
    half3 tint = lerp(half3(.37,.44,.55), half3(.25,.34,.47), _CampusMist.y);
    #ifndef UNITY_COLORSPACE_GAMMA
    tint = GammaToLinearSpace(tint);
    #endif
    return tint;
}
half3 CampusMistHorizon()
{
    return lerp(unity_FogColor.rgb,CampusMistTint(),.45h);
}
half3 CampusMist(half3 rgb, float3 world)
{
    float3 eye = _WorldSpaceCameraPos;
    float3 ray = world-eye;
    float dist = length(ray);
    if (dist<=12.0 || eye.y>=45.0 || _CampusMist.z<=0.0) return rgb;

    // Two drifting fronts, sampled along the line of sight. Higher floors
    // emerge from the low layer but still share the horizon haze.
    float2 p = eye.xz + ray.xz*.61;
    float drift = _CampusMist.x;
    float wave = sin(dot(p,float2(.061,.037)) + drift*.046)
               + sin(dot(p,float2(-.029,.092)) - drift*.031);
    float height = max(0.0,eye.y*.35 + world.y*.65);
    float layer = saturate(1.0-height*.092 + wave*.104);
    float depth = max(0.0,dist-12.0)*_CampusMist.z;
    float extinction = depth*(.48+layer*(.67+.16*wave));
    // A thin, uneven ground veil deepens at night, without hiding close cover.
    float veil = saturate(1.0-height*.34 + wave*.19);
    float sheet = veil*veil*smoothstep(12.,46.,dist)*(.12+.22*_CampusMist.y);
    half amount = (1.0-(1.0-sheet)*exp2(-extinction*extinction)) * (1.0-smoothstep(10.,45.,eye.y));
    half3 tint = lerp(CampusMistTint(),CampusMistHorizon(),smoothstep(95.,275.,dist));
    return lerp(rgb,tint,amount);
}
#endif
