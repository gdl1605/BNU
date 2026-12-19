Shader "Jingshi/Dusk"
{
 Properties { _CloudMap ("Cloud panorama",2D)="white"{} _HasCloudMap ("Cloud panorama active",Float)=0 }
 SubShader
 {
  Tags { "Queue"="Background" "RenderType"="Background" }
  Cull Front ZWrite Off
  Pass
  {
   CGPROGRAM
   #pragma vertex vert
   #pragma fragment frag
   #pragma target 3.0
   #include "UnityCG.cginc"
   struct Varyings {float4 pos:SV_POSITION;float3 dir:TEXCOORD0;};
   Varyings vert(float4 v:POSITION) {Varyings o;o.pos=UnityObjectToClipPos(v);o.dir=v.xyz;return o;}
   sampler2D _CloudMap;float _HasCloudMap;
   float hash(float2 p) {float3 a=frac(p.xyx*float3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return frac((a.x+a.y)*a.z);}
   float noise(float2 p) {float2 f=frac(p);p=floor(p);f=f*f*(3.-2.*f);return lerp(lerp(hash(p),hash(p+float2(1,0)),f.x),lerp(hash(p+float2(0,1)),hash(p+1.),f.x),f.y);}
   float cloud(float2 p) {return .52*noise(p)+.27*noise(p*2.07)+.14*noise(p*4.11)+.07*noise(p*8.29);}
   fixed4 frag(Varyings i):SV_Target
   {
    float3 d=normalize(i.dir), sunDir=normalize(float3(.57,.32,1));
    float y=max(0,d.y), toward=saturate(dot(d,sunDir));
    float horizon=exp(-y*5.3), glow=pow(toward,8.);
    float3 zenith=float3(.085,.17,.265), pale=float3(.49,.60,.66), peach=float3(.98,.56,.31);
    float3 sky=lerp(zenith,pale,horizon*.80);
    sky=lerp(sky,peach,horizon*glow*.77);
    sky+=float3(.27,.14,.075)*pow(toward,32.);
    float2 q=d.xz/(y+.16)*float2(.65,1.6)+float2(_Time.y*.0012,0);
    float2 shear=float2(q.x+q.y*.34,q.y*.44);
    float low=cloud(shear*1.55+float2(1.3,4.1));
    float detail=cloud(shear*6.2);
    float mass=smoothstep(.42,.71,low+.10*(detail-.5));
    float wisps=smoothstep(.55,.78,cloud(shear*3.1+float2(7,2)))*.40;
    float mask=(mass+wisps*(1.-mass))*smoothstep(.018,.13,y);
    float2 pano=float2(atan2(d.x,d.z)/6.2831853+.4175,asin(clamp(d.y,-1.,1.))/3.14159265+.5);
    float3 photo=tex2D(_CloudMap,pano).rgb;
    // Preserve continuous density from the photographic cloud, including its small wisps.
    float cloudMap=saturate((photo.r-photo.b*.80+.135)*3.1);
    float photoDensity=cloudMap*smoothstep(.008,.075,y);
    mask=lerp(mask,photoDensity,_HasCloudMap);
    float cloudFine=lerp(detail,dot(photo,float3(.45,.35,.20)),_HasCloudMap);
    float3 shadow=lerp(float3(.105,.17,.255),float3(.40,.285,.245),glow*.72);
    float3 lit=lerp(float3(.49,.57,.64),float3(1.,.68,.43),glow*.88);
    float thickness=1.-saturate(cloudFine*1.26-.20);
    float3 body=lerp(lit,shadow,thickness*.86);
    float rim=mask*(1.-mask)*3.;
    body+=float3(.28,.13,.045)*rim*pow(toward,14.);
    sky=lerp(sky,body,mask*.82);
    float disk=smoothstep(.99988,.99994,toward);
    sky+=float3(.94,.77,.48)*disk*(1.-.48*mask);
    sky+=float3(.30,.155,.065)*pow(toward,220.)*(1.-.43*mask);
    sky+=float3(.10,.058,.024)*pow(toward,28.)*(1.-.30*mask);
    sky=lerp(float3(.30,.36,.40),sky,smoothstep(-.14,.025,d.y));
    return fixed4(saturate(sky),1);
   }
   ENDCG
  }
 }
}
