using UnityEngine;

namespace Bnu {
    // Positions in Unity metres, grouped by the diffuser vertices (tag 252) in campus.bnu.
    // One shared texture for ground, bicycles and clothing. No per-frame light search.
    static class CampusLamps {
        const int Width=256, Height=320;
        const float West=-64, South=-56, Scale=2;
        static Texture2D field;
        public static void Bind(){
            if(!field){
                var pixels=new Color32[Width*Height];
                void Lamp(float x,float z,float y=4.1f,float radius=7.8f,float energy=1f){
                    float u=(x-West)*Scale, v=(z-South)*Scale;
                    int r=Mathf.CeilToInt(radius*Scale);
                    for(int j=Mathf.Max(0,(int)v-r);j<=Mathf.Min(Height-1,(int)v+r);j++)
                    for(int i=Mathf.Max(0,(int)u-r);i<=Mathf.Min(Width-1,(int)u+r);i++){
                        float dx=(u-i-.5f)/Scale, dz=(v-j-.5f)/Scale;
                        float t=(dx*dx+dz*dz)/(radius*radius);
                        if(t>=1)continue;
                        float weight=energy*(1-t)*(1-t)/(1+3*t);
                        int index=j*Width+i;
                        if(weight*255<=pixels[index].a)continue;
                        pixels[index]=new Color(.5f+dx/16,.5f+dz/16,y/5,weight);
                    }
                }
                for(int s=-1;s<=1;s+=2){
                    Lamp(23*s,-18); Lamp(22.8f*s,1); Lamp(23*s,19.9f); Lamp(23.5f*s,39);
                    Lamp(23.3f*s,65); Lamp(23*s,84.1f); Lamp(38*s,-15); Lamp(37*s,30);
                    Lamp(39*s,56); Lamp(37.5f*s,79); Lamp(10.5f*s,-37.7f);
                    for(int k=0;k<15;k++)Lamp(s*(14.65f+3.12f*k),-44.15f,2.39f,3.8f,.5f);
                }
                Lamp(-40.26f,4.05f); Lamp(-40.26f,19.15f);
                field=new Texture2D(Width,Height,TextureFormat.RGBA32,false,true){
                    name="Jingshi lamp field",wrapMode=TextureWrapMode.Clamp,
                    filterMode=FilterMode.Bilinear,hideFlags=HideFlags.HideAndDontSave
                };
                field.SetPixels32(pixels);
                field.Apply(false,true);
            }
            Shader.SetGlobalTexture("_CampusLamps",field);
            Shader.SetGlobalVector("_LampUV",new Vector4(Scale/Width,Scale/Height,-West*Scale/Width,-South*Scale/Height));
        }
    }
}
