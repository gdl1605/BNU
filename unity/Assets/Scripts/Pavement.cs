using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        // Reflect static street geometry into the wet areas. Tactical markers, the
        // player's weapon, UI, water and sky overlays have their own render layers.
        const int Scenery=10;
        Camera mirror;
        RenderTexture reflection;
        Material paving;
        Matrix4x4 reflectedView;
        static readonly Matrix4x4 ReflectY=Matrix4x4.Scale(new Vector3(1,-1,1));

        void BuildPavement()
        {
            foreach(var r in field.GetComponentsInChildren<MeshRenderer>())
                r.gameObject.layer=Scenery;
            var floor=Part(field.transform,new Vector3(0,-.15f,20),new Vector3(450,.30f,450),
                "#566779",false,PrimitiveType.Cube,1);
            var renderer=floor.GetComponent<MeshRenderer>();
            renderer.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
            paving=renderer.sharedMaterial;
            reflection=new RenderTexture(448,252,24,RenderTextureFormat.ARGB32) {
                name="广场积水",filterMode=FilterMode.Bilinear,wrapMode=TextureWrapMode.Clamp
            };
            var obj=Group(field.transform,"水面反射");
            mirror=obj.gameObject.AddComponent<Camera>();
            mirror.enabled=false;
            mirror.cullingMask=1<<Scenery;
            mirror.clearFlags=CameraClearFlags.SolidColor;
            mirror.backgroundColor=camera.backgroundColor;
            mirror.targetTexture=reflection;
            mirror.allowHDR=false;
            mirror.allowMSAA=false;
            mirror.nearClipPlane=.16f;
            mirror.farClipPlane=350;
            paving.SetTexture("_Water",reflection);
        }

        void ReflectPavement()
        {
            // A previous frame projected onto flat pavement has the wrong parallax for
            // everything above it. Capture the final pose of this frame, including lean and ADS.
            var reflected=camera.worldToCameraMatrix*ReflectY;
            float fov=camera.fieldOfView+6;
            if(reflectedView==reflected && mirror.fieldOfView==fov && mirror.aspect==camera.aspect)return;
            reflectedView=reflected;
            Vector3 p=camera.transform.position;
            mirror.transform.position=new Vector3(p.x,-p.y,p.z);
            mirror.worldToCameraMatrix=reflected;
            mirror.aspect=camera.aspect;
            mirror.fieldOfView=fov;
            var projection=GL.GetGPUProjectionMatrix(mirror.projectionMatrix,true)*mirror.worldToCameraMatrix;
            bool old=GL.invertCulling;
            try { GL.invertCulling=!old;mirror.Render(); }
            finally { GL.invertCulling=old; }
            paving.SetMatrix("_WetVP",projection);
        }
        void DisposePavement()
        {
            mirror.targetTexture=null;
            reflection.Release();
            Object.Destroy(reflection);
        }
    }
}
