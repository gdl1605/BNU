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
