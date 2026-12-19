Shader "Jingshi/Brickwork"
{
 Properties { _Color ("Finish",Color)=(.5,.3,.2,1) _Mode("Finish Type",Float)=0 }
 SubShader
 {
  Tags {"RenderType"="Opaque"}
  CGPROGRAM
  #pragma surface surf Standard fullforwardshadows addshadow
  #pragma target 3.0
  #include "UnityCG.cginc"
  struct Input {float3 worldPos;float3 worldNormal;float3 viewDir;INTERNAL_DATA};
  fixed4 _Color;half _Mode;
  float hash(float2 p) {float3 q=frac(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return frac((q.x+q.y)*q.z);}
  float noise(float2 p)
  {
   float2 q=floor(p),f=frac(p);f=f*f*(3.-2.*f);
   return lerp(lerp(hash(q),hash(q+float2(1,0)),f.x),lerp(hash(q+float2(0,1)),hash(q+1.),f.x),f.y);
  }
  void surf(Input i,inout SurfaceOutputStandard o)
  {
   float3 p=i.worldPos,N=normalize(WorldNormalVector(i,float3(0,0,1)));
   float2 uv=abs(N.x)>.6?p.zy:abs(N.y)>.6?p.xz:p.xy;
   float pixel=max(fwidth(uv.x),fwidth(uv.y));
   float fade=1.-smoothstep(.015,.09,pixel);
   float3 color=_Color.rgb;
   o.Metallic=0;o.Smoothness=.19;o.Occlusion=1;o.Alpha=1;
   if(_Mode<.5)
   {
     // True-scale stretcher bond. Its narrow recessed mortar fades under a pixel at distance.
     float2 brick=uv/float2(.238,.077);
     float row=floor(brick.y);brick.x+=fmod(row,2.)*.5;
     float2 f=frac(brick),id=floor(brick);
     float2 dist=min(f,1.-f)*float2(.238,.077);
     float joint=1.-smoothstep(.0021,.0044+pixel*.55,min(dist.x,dist.y));
     float fired=hash(id),speck=noise(uv*101.)-.5;
     float soot=noise(uv*1.24);
     color*=.83+.29*fired+.055*speck*fade;
     color*=.96+.055*soot;
     color=lerp(color,float3(.31,.295,.26),joint*.76*fade);
     float damp=1.-smoothstep(.10,.72,p.y);
     color*=1.-damp*.17;
     o.Smoothness=.16+damp*.14;
     o.Occlusion=1.-joint*.18*fade;
     // Slightly rounded brick edges keep sharp sun highlights out of the mortar.
     float2 slope=(smoothstep(.002,.008,dist)-smoothstep(.008,.015,dist))*sign(f-.5);
     o.Normal=normalize(float3(slope.x*.11*fade,slope.y*.075*fade,1));
   }
   else if(_Mode<1.5)
   {
     float grain=noise(uv*47.)-.5;
     color*=.975+.060*grain*fade+.035*(noise(uv*.74)-.5);
     o.Smoothness=.32;
     o.Normal=normalize(float3((noise(uv*19.)-.5)*.022*fade,(noise(uv*23.+13.)-.5)*.022*fade,1));
   }
   else if(_Mode<2.5)
   {
     // Sealed, opaque, wire-reinforced privacy glass. No view or opening into the archive.
     float horizontal=1.-smoothstep(.0007,.0018+pixel,abs(frac(p.y/.13)-.5)*.13);
     float film=(.5+.5*sin(p.y*43.))*.025;
     float fresnel=pow(1.-saturate(dot(normalize(i.viewDir),float3(0,0,1))),4.);
     color=lerp(color,float3(.49,.59,.59),.20+.20*fresnel+film);
     color*=1.-horizontal*.20*fade;
     float panels=noise(uv*3.1);
     color+=float3(.015,.025,.029)*panels;
     o.Metallic=.24;o.Smoothness=.56;
     o.Emission=color*.10;
   }
   else if(_Mode<3.5)
   {
     color*=.98+.045*(noise(uv*79.)-.5)*fade;
     o.Metallic=.54;o.Smoothness=.44;
   }
   else
   {
     color*=.98+.035*(noise(uv*33.)-.5)*fade;
     float scuff=(1.-smoothstep(.13,.54,p.y))*.06;
     color*=1.-scuff;
     o.Smoothness=.13;
   }
   o.Albedo=color;
   o.Emission+=color*float3(.18,.206,.23);
  }
  ENDCG
 }
 Fallback "Diffuse"
}
