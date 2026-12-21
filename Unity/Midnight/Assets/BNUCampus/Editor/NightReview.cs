using System.IO;
using UnityEngine;
using UnityEditor.SceneManagement;
using Bnu;

// Batch-only, with the desktop map. Never replace an artist's open scene.
public static class NightReview {
    public static void Run(){
        if(!Application.isBatchMode || !Campus.HasLegacyFile)
            throw new System.InvalidOperationException("Run in batch mode with campus.bnu");
        CampusCastCheck.Run();
        var dest=System.Environment.GetEnvironmentVariable("BNU_CAST_OUTPUT")??Path.GetFullPath("Build/Cast");
        EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
        var map=new Campus(new GameObject("Night review"));
        var cam=map.View;
        cam.fieldOfView=55;
        var rt=RenderTexture.GetTemporary(1440,810,24,RenderTextureFormat.ARGB32,RenderTextureReadWrite.Default,4);
        var previous=RenderTexture.active;
        var tex=new Texture2D(rt.width,rt.height,TextureFormat.RGB24,false);
        cam.targetTexture=rt;
        var group=new GameObject("Pedestrians").transform;
        var roles=new[]{ActorRole.Monitor,ActorRole.PlayerAlly,ActorRole.Student};
        for(int i=0;i<roles.Length;i++){
            var person=new GameObject(roles[i].ToString()).transform;
            person.SetParent(group,false);
            person.localPosition=Campus.P((i-1)*1.32f,i==1?0:.55f);
            person.localRotation=Quaternion.Euler(0,156+24*i,0);
            var rig=CharacterRig.BuildHuman(map,person,roles[i]);
            CharacterRig.Stride(rig,.8f+i*2,.55f);
        }
        void Capture(string name,float t,Vector3 at,Vector3 offset){
            var moon=Quaternion.Euler(28+18*t,-35+90*t,0);
            var light=new Color(.64f,.78f,1);
            var horizon=Color.Lerp(new Color(.27f,.32f,.46f),new Color(.079f,.124f,.228f),t);
            map.SetSkyPalette(Color.Lerp(new Color(.035f,.076f,.18f),new Color(.012f,.024f,.08f),t),
                horizon,new Color(.08f,.068f,.07f),-(moon*Vector3.forward),light,.86f+.14f*t);
            cam.backgroundColor=RenderSettings.fogColor=horizon;
            RenderSettings.fogDensity=.0022f+t*.001f;
            map.Sun.transform.rotation=moon;
            map.Sun.color=light;
            map.Sun.intensity=.42f-.16f*t;
            map.Sun.shadowStrength=.58f;
            group.position=at;
            cam.transform.position=at+offset;
            cam.transform.LookAt(at+Vector3.up*1.1f);
            cam.Render();
            RenderTexture.active=rt;
            tex.ReadPixels(new Rect(0,0,rt.width,rt.height),0,0);
            tex.Apply();
            File.WriteAllBytes(Path.Combine(dest,name+".png"),tex.EncodeToPNG());
        }
        try{
            var view=new Vector3(.2f,1.55f,-4);
            Capture("evening",0,Campus.P(19,30),view);
            Capture("late",1,Campus.P(19,30),view);
            Capture("lamps",1,Campus.P(21,39),view);
            Capture("square",1,Campus.P(21,39),new Vector3(-6,4,-10));
            Debug.Log("BNU NIGHT REVIEW PASS "+QualitySettings.activeColorSpace+" "+map.MeshCount);
        }finally{
            cam.targetTexture=null;
            RenderTexture.active=previous;
            RenderTexture.ReleaseTemporary(rt);
            Object.DestroyImmediate(tex);
        }
    }
}
