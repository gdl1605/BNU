sampler2D _CampusLamps;
float4 _LampUV;
half3 CampusLamp(float3 world,half3 normal){
    // Border texels are dark and clamped outside the square.
    half4 lamp=tex2D(_CampusLamps,world.xz*_LampUV.xy+_LampUV.zw);
    half dy=lamp.b*5-world.y;
    half3 l=normalize(half3((lamp.r-.5)*16,max(.1,dy),(lamp.g-.5)*16));
    half wrap=saturate(.25+.75*dot(l,normal));
    half strength=step(.0001,_LampUV.x)*lamp.a*saturate(dy*2)*saturate(world.y+1)*wrap;
    return half3(.72,.405,.175)*strength;
}

half4 _GlobalSkyHorizon;
half3 CampusActorLight(half3 albedo,float3 world,half3 n,half3 v,half shadow){
    half3 l=normalize(_WorldSpaceLightPos0.xyz);
    half up=saturate(n.y*.5+.5);
    half3 sky=half3(.095,.114,.155)+_GlobalSkyHorizon.rgb*.46;
    half3 indirect=sky*lerp(.52,1.15,up);
    half diffuse=saturate((dot(n,l)+.24)/1.24);
    half3 moon=_LightColor0.rgb*shadow*diffuse;
    half3 warm=CampusLamp(world,n);
    half edge=pow(1-saturate(dot(n,v)),3);
    half sheen=pow(saturate(dot(n,normalize(l+v))),24);
    half3 light=indirect+moon+warm;
    #ifdef UNITY_COLORSPACE_GAMMA
    light=sqrt(light);
    #endif
    return albedo*light+moon*(.025*sheen+.035*edge);
}
