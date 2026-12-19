using System;
using System.IO;
using UnityEngine;
using UnityEditor;
using UnityEditor.SceneManagement;
using Bnu;
[InitializeOnLoad]
public static class Trial {
 static int frames;static bool err;
 static Trial(){
  if(!Application.isBatchMode)return;
  EditorApplication.update+=Check;
  Application.logMessageReceived+=(s,t,l)=>{if(l==LogType.Error||l==LogType.Exception)err=true;};
 }
 static void Snap(Camera cam,string name){
    var rt=RenderTexture.GetTemporary(960,540,24);
    var old=RenderTexture.active;cam.targetTexture=rt;cam.Render();RenderTexture.active=rt;
    var tex=new Texture2D(960,540,TextureFormat.RGB24,false);
    tex.ReadPixels(new Rect(0,0,960,540),0,0);tex.Apply();
    File.WriteAllBytes(Path.GetFullPath(name+".png"),tex.EncodeToPNG());
    cam.targetTexture=null;RenderTexture.active=old;RenderTexture.ReleaseTemporary(rt);
    UnityEngine.Object.Destroy(tex);
 }
 public static void Start(){
  EditorSceneManager.OpenScene("Assets/Scenes/SampleScene.unity");
  EditorApplication.isPlaying=true;
 }
 static void Require(bool b,string msg){if(!b)throw new Exception(msg);}
 static void Check(){
  if(!EditorApplication.isPlaying)return;
  if(++frames<20)return;
  try{
    var g=UnityEngine.Object.FindObjectOfType<CampusGame>();Require(g && g.Match!=null,"startup");
    var map=g.Map;Require(map.MeshCount>350,"mesh count");
    foreach(var p in System.Linq.Enumerable.Take(Campus.Doors,7))Require(map.Route(Campus.Spawn,p).Count>0,"unreachable "+p);
    if(frames==20){
     Debug.Log("BNU screenshot");
     Snap(map.View,"preview");
     return;
    }
    if(frames<35)return;
    for(int seed=0;seed<50;seed++){
     var r=new Round(seed);int[] n=new int[6];
     foreach(var c in r.Schedule)n[(int)c]++;
     foreach(int count in n)Require(count==4,"schedule");
     r.Catch(Rank.Assistant);Require(r.Remaining==30&&r.State==Mode.Forced,"forced");
     int room=r.Room;
     r.Tick(30);Require(r.Level[(int)r.Subject]==0&&r.Attendance[0,room]==0,"punishment");
     Require(r.Enroll(room)==null,"course");
     r.Tick(10);Require(r.Level[(int)r.Subject]==2&&r.Enroll(room)!=null,"duplicate");
     r.Tick(200);r.Catch(Rank.Teacher);Require(r.State==Mode.Lecture&&r.Remaining==60,"free period");
     r.Tick(60);Require(!r.Escape(),"early");r.Tick(1725);Require(r.IsNight&&r.Escape(),"night");
     var late=new Round(seed);late.Tick(2400);Require(late.State==Mode.LockedOut&&!late.Escape(),"midnight");
    }
    g.VerifyGameplay();g.VerifyNetwork();g.VerifyWebChunks();
    string ws=Environment.GetEnvironmentVariable("BNU_TEST_WS");
    if(!string.IsNullOrEmpty(ws))g.VerifyOnlineWebSocket(ws);
    EditorApplication.Exit(err?3:0);
  }catch(Exception e){Debug.LogException(e);EditorApplication.Exit(2);}
 }
}
