using System;
using System.IO;
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using Bnu;

// Run in batch mode with -executeMethod CampusCastCheck.Run or from the BNU menu.
public static class CampusCastCheck {
    [MenuItem("BNU/Review campus cast")]
    public static void Run(){
        string dest=Environment.GetEnvironmentVariable("BNU_CAST_OUTPUT");
        if(string.IsNullOrEmpty(dest))dest=Path.GetFullPath("Build/Cast");
        Directory.CreateDirectory(dest);
        var roles=new[]{ActorRole.Player,ActorRole.PlayerAlly,ActorRole.PlayerEnemy,ActorRole.Monitor,ActorRole.Student,ActorRole.Teacher,ActorRole.Assistant};
        var scene=UnityEditor.SceneManagement.EditorSceneManager.NewPreviewScene();
        var root=new GameObject("Preview");
        UnityEngine.SceneManagement.SceneManager.MoveGameObjectToScene(root,scene);
        var camera=root.AddComponent<Camera>();
        camera.scene=scene;
        camera.clearFlags=CameraClearFlags.SolidColor;
        camera.orthographic=true;camera.orthographicSize=1.17f;
        camera.backgroundColor=new Color(.12f,.157f,.213f);
        camera.transform.position=new Vector3(0,501,-6);
        camera.farClipPlane=10;
        var target=RenderTexture.GetTemporary(2100,654,24,RenderTextureFormat.ARGB32,RenderTextureReadWrite.Default,4);
        var prev=RenderTexture.active;
        var cast=new RigJoints[roles.Length];
        var seen=new HashSet<Mesh>();
        var poses=new Mesh[roles.Length];
        bool fog=RenderSettings.fog;
        try{
            RenderSettings.fog=false;
            camera.targetTexture=target;
            for(int i=0;i<roles.Length;i++){
                var actor=new GameObject(roles[i].ToString());
                UnityEngine.SceneManagement.SceneManager.MoveGameObjectToScene(actor,scene);
                actor.transform.position=new Vector3((i-3)*1.045f,500,0);
                var rig=cast[i]=CharacterRig.BuildHuman(null,actor.transform,roles[i]);
                var skin=actor.GetComponent<SkinnedMeshRenderer>();
                if(!skin||skin.bones.Length!=10||!skin.sharedMaterial.shader.isSupported||!seen.Add(skin.sharedMesh))
                    throw new InvalidOperationException("Missing or shared character "+roles[i]);
                int count=skin.sharedMesh.vertexCount;
                if(count>18000||count<500)throw new InvalidOperationException("Vertex budget "+count);
                Debug.Log("BNU CAST "+roles[i]+" vertices="+count);
            }
            foreach(string mode in new[]{"front","run","back"}){
                for(int i=0;i<roles.Length;i++){
                    var rig=cast[i];
                    var actor=rig.torso.parent;
                    actor.rotation=Quaternion.Euler(0,mode=="back"?19:mode=="run"?132:165,0);
                    bool run=mode=="run";
                    rig.head.localRotation=Quaternion.Euler(0,run?4:10,run?0:2-i%3*2);
                    rig.leftArm.localRotation=Quaternion.Euler(run?-35:3,0,-5);
                    rig.rightArm.localRotation=Quaternion.Euler(run?36:-4,0,5);
                    rig.leftLeg.localRotation=Quaternion.Euler(run?30:0,0,-3);
                    rig.rightLeg.localRotation=Quaternion.Euler(run?-37:0,0,3);
                    rig.kneeL.localRotation=Quaternion.Euler(run?47:0,0,0);
                    rig.elbowL.localRotation=rig.elbowR.localRotation=Quaternion.Euler(run?-50:-9,0,0);
                    var sm=actor.GetComponent<SkinnedMeshRenderer>();
                    if(!poses[i]){
                        poses[i]=new Mesh();
                        var sample=new GameObject("Frame");
                        sample.transform.SetParent(actor,false);
                        sample.AddComponent<MeshFilter>().sharedMesh=poses[i];
                        sample.AddComponent<MeshRenderer>().sharedMaterial=sm.sharedMaterial;
                    }
                    var temp=poses[i];
                    sm.enabled=false;sm.BakeMesh(temp);
                    foreach(var point in temp.vertices)
                        if(!sm.localBounds.Contains(point)||float.IsNaN(point.x+point.y+point.z))
                            throw new InvalidOperationException(actor.name+" outside bounds in "+mode+" "+point);
                }
                camera.Render();RenderTexture.active=target;
                var tex=new Texture2D(target.width,target.height,TextureFormat.RGB24,false);
                tex.ReadPixels(new Rect(0,0,target.width,target.height),0,0);
                tex.Apply();
                File.WriteAllBytes(Path.Combine(dest,mode+".png"),tex.EncodeToPNG());
                UnityEngine.Object.DestroyImmediate(tex);
            }
            Debug.Log("BNU CAST PASS "+dest);
        }finally{
            RenderSettings.fog=fog;camera.targetTexture=null;RenderTexture.active=prev;
            RenderTexture.ReleaseTemporary(target);
            foreach(var mesh in poses)if(mesh)UnityEngine.Object.DestroyImmediate(mesh);
            UnityEditor.SceneManagement.EditorSceneManager.ClosePreviewScene(scene);
        }
    }
}
