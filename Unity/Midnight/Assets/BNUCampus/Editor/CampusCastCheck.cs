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
        var parts=new List<Mesh>();
        try{
            RenderSettings.fog=false;
            camera.targetTexture=target;
            for(int i=0;i<roles.Length;i++){
                var actor=new GameObject(roles[i].ToString());
                UnityEngine.SceneManagement.SceneManager.MoveGameObjectToScene(actor,scene);
                actor.transform.position=new Vector3((i-3)*1.045f,500,0);
                var rig=cast[i]=CharacterRig.BuildHuman(null,actor.transform,roles[i]);
                var skin=actor.GetComponent<SkinnedMeshRenderer>();
                if(!skin||skin.bones.Length!=12||!skin.sharedMaterial.shader.isSupported||!seen.Add(skin.sharedMesh))
                    throw new InvalidOperationException("Missing or shared character "+roles[i]);
                int count=skin.sharedMesh.vertexCount;
                if(count>18000||count<500)throw new InvalidOperationException("Vertex budget "+count);
                Debug.Log("BNU CAST "+roles[i]+" vertices="+count);
            }
            foreach(string mode in new[]{"front","run","back","night","ride"}){
                bool night=mode=="night",ride=mode=="ride";
                camera.transform.position=new Vector3(0,night?1:501,-6);
                camera.backgroundColor=night?new Color(.039f,.063f,.11f):new Color(.12f,.157f,.213f);
                if(ride)camera.orthographicSize=1.26f;
                for(int i=0;i<roles.Length;i++){
                    var rig=cast[i];
                    var actor=rig.torso.parent;
                    actor.position=new Vector3((i-3)*1.045f,night?0:500,0);
                    actor.rotation=Quaternion.Euler(0,mode=="back"?19:mode=="run"?132:165,0);
                    bool run=mode=="run";
                    rig.head.localRotation=Quaternion.Euler(0,run?4:10,run?0:2-i%3*2);
                    rig.leftArm.localRotation=Quaternion.Euler(run?-35:3,0,-5);
                    rig.rightArm.localRotation=Quaternion.Euler(run?36:-4,0,5);
                    rig.leftLeg.localRotation=Quaternion.Euler(run?30:0,0,-3);
                    rig.rightLeg.localRotation=Quaternion.Euler(run?-37:0,0,3);
                    rig.kneeL.localRotation=Quaternion.Euler(run?47:0,0,0);
                    rig.elbowL.localRotation=rig.elbowR.localRotation=Quaternion.Euler(run?-50:-9,0,0);
                    if(run)CharacterRig.Stride(rig,1.45f,1);
                    else {
                        rig.torso.localRotation=rig.ankleL.localRotation=rig.ankleR.localRotation=rig.kneeR.localRotation=Quaternion.identity;
                        rig.torso.localPosition=Vector3.up*.89f;
                    }
                    if(ride){
                        if(i>=3){actor.gameObject.SetActive(false);continue;}
                        bool motor=i==2;
                        float crank=i==0?60:240;
                        Vector3 origin=new Vector3((i-1)*2.46f,500,0);
                        Quaternion turn=Quaternion.Euler(0,i==0?92:i==1?135:74,0);
                        actor.SetPositionAndRotation(origin+turn*CampusGame.RiderSeat,turn);
                        var mat=actor.GetComponent<SkinnedMeshRenderer>().sharedMaterial;
                        void Add(Mesh mesh,Vector3 offset,float angle=0){
                            parts.Add(mesh);
                            var go=new GameObject("Frame part");
                            UnityEngine.SceneManagement.SceneManager.MoveGameObjectToScene(go,scene);
                            go.transform.SetPositionAndRotation(origin+turn*offset,turn*Quaternion.Euler(angle,0,0));
                            go.AddComponent<MeshFilter>().sharedMesh=mesh;
                            go.AddComponent<MeshRenderer>().sharedMaterial=mat;
                        }
                        Add(CampusGame.FrameMesh(motor),Vector3.zero);
                        for(int side=-1;side<=1;side+=2)Add(CampusGame.Wheels(),new Vector3(0,.33f,side*.56f));
                        if(!motor)Add(CampusGame.CrankMesh(),CampusGame.CrankCentre,crank);
                        for(int phase=0;phase<360;phase+=15){
                            CampusGame.RiderPose(rig,motor,phase);
                            for(int side=-1;side<=1;side+=2){
                                Transform ankle=side<0?rig.ankleL:rig.ankleR;
                                Transform elbow=side<0?rig.elbowL:rig.elbowR;
                                Vector3 foot=Quaternion.Inverse(turn)*(ankle.TransformPoint(new Vector3(0,-.158f,.069f))-origin);
                                Vector3 pedal=CampusGame.CrankCentre+Quaternion.Euler(motor?0:phase,0,0)*Vector3.forward*.135f*(motor?1:side);
                                Vector3 hand=Quaternion.Inverse(turn)*(elbow.TransformPoint(Vector3.down*.301f)-origin);
                                if(Mathf.Abs(foot.x)>.16f||Mathf.Abs(foot.y-pedal.y)>.012f||Mathf.Abs(foot.z-pedal.z)>.012f||
                                   Vector3.Distance(hand,new Vector3(.227f*side,1.103f,.366f))>.012f)
                                    throw new InvalidOperationException("Rider contact "+actor.name+" "+phase+" "+foot+" "+hand);
                            }
                        }
                        CampusGame.RiderPose(rig,motor,crank);
                    }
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
            foreach(var part in parts)UnityEngine.Object.DestroyImmediate(part);
            foreach(var mesh in poses)if(mesh)UnityEngine.Object.DestroyImmediate(mesh);
            UnityEditor.SceneManagement.EditorSceneManager.ClosePreviewScene(scene);
        }
    }
}
