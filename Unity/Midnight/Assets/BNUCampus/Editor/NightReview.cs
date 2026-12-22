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
        Debug.Log("BNU SCENERY WALKERS "+map.SceneryWalkers);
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
        void Capture(string name,float t,Vector3 at,Vector3 offset,float seconds=-1){
            var moon=Quaternion.Euler(28+18*t,-35+90*t,0);
            var light=new Color(.64f,.78f,1);
            var horizon=Color.Lerp(new Color(.27f,.32f,.46f),new Color(.079f,.124f,.228f),t);
            map.SetSkyPalette(Color.Lerp(new Color(.035f,.076f,.18f),new Color(.012f,.024f,.08f),t),
                horizon,new Color(.08f,.068f,.07f),-(moon*Vector3.forward),light,.86f+.14f*t);
            cam.backgroundColor=RenderSettings.fogColor=horizon;
            Campus.SetMist(seconds<0 ? 700*t : seconds,t);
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
            var cover=Campus.P(-534,86.47f);
            if(map.Free(cover) || map.Clear(cover-Vector3.forward*2,cover+Vector3.forward*2)
                || !map.Free(cover+Vector3.right*3))
                throw new System.InvalidOperationException("Dorm hedge or opening missing");
            Debug.Log("BNU HEDGE PASS");
            Capture("cover",0,cover+Campus.P(1.25f,2),new Vector3(-1.25f,1.62f,-8));
            Capture("flank",0,cover+Campus.P(1.25f,2),new Vector3(5,1.62f,-6));
            group.gameObject.SetActive(false);
            var trio=group;
            group=new GameObject("Ink lineup").transform;
            var cast=new[]{ActorRole.Player,ActorRole.PlayerAlly,ActorRole.PlayerEnemy,
                          ActorRole.Monitor,ActorRole.Student,ActorRole.Teacher,ActorRole.Assistant};
            for(int i=0;i<cast.Length;i++){
                var actor=new GameObject(cast[i].ToString()).transform;
                actor.SetParent(group,false);
                actor.localPosition=Campus.P((i-3)*1.34f,0);
                actor.localRotation=Quaternion.Euler(0,176,0);
                var rig=CharacterRig.BuildHuman(map,actor,cast[i]);
                CharacterRig.Stride(rig,i*.92f,0);
            }
            Capture("lineup",.24f,Campus.P(0,21),new Vector3(0,1.48f,-5.8f));
            group.rotation=Quaternion.Euler(0,90,0);
            Capture("mist-actors",1,Campus.P(-530,79),new Vector3(-50,1.62f,0));
            group.rotation=Quaternion.identity;
            Capture("distance",1,Campus.P(0,21),new Vector3(0,1.62f,-28));
            group.gameObject.SetActive(false);
            group=trio;
            // Street-level comparisons use fixed world positions, with no actors in front of the lens.
            Capture("dorm",0,Campus.P(-549,90),new Vector3(-5,1.7f,-11));
            Capture("lane",0,Campus.P(-528,83),new Vector3(-26,1.65f,-4));
            Capture("verge",1,Campus.P(-532,85),new Vector3(-11,1.58f,-2));
            Capture("west",.3f,Campus.P(-350,124),new Vector3(2,1.68f,-29));
            Capture("path",.35f,Campus.P(-526,83.6f),new Vector3(-12,1.68f,0));
            Capture("gardens",.4f,Campus.P(29,63),new Vector3(-5,2.05f,-11));
            Capture("walk",.3f,Campus.P(-109,58),new Vector3(12,1.62f,-10));
            Capture("hall",.5f,Campus.P(0,126)+Vector3.up*9,new Vector3(8,-7,-47));
            Capture("plaza",1,Campus.P(26,67),new Vector3(-5,1.65f,-18));
            // North-up comparison and eye-level checks of the same ground.
            // Compare protected places, street widths and planting in each district.
            Capture("track-edge",0,Campus.P(-489,253),new Vector3(-10,7,-27));
            Capture("track-plan",0,Campus.P(-495,283),new Vector3(0,202,-.1f));
            Capture("west-court",0,Campus.P(-657,306),new Vector3(0,113,-.1f));
            Capture("north-row",0,Campus.P(-82,696),new Vector3(0,131,-.1f));
            Capture("north-path",0,Campus.P(-90,674),new Vector3(14,2.2f,-.8f));
            Capture("garden",0,Campus.P(-254,269),new Vector3(0,112,-.1f));
            Capture("garden-view",0,Campus.P(-273,270),new Vector3(2,3,-20));
            Capture("boulevard",0,Campus.P(-192,146),new Vector3(2,3,-32));
            Capture("east-plan",0,Campus.P(8,540),new Vector3(0,134,-.1f));
            Capture("east-court",0,Campus.P(70,550),new Vector3(5,3,-17));
            Capture("east-walk",0,Campus.P(25,555),new Vector3(4,3,-15));
            Capture("research",0,Campus.P(-253,696),new Vector3(0,124,-.1f));
            Capture("track-gate",0,Campus.P(-554,263),new Vector3(-12,5,-4));
            Capture("west-walk",0,Campus.P(-654,271),new Vector3(15,3,4));
            Capture("south-walk",0,Campus.P(-419,69),new Vector3(-13,5,12));
            Capture("joint",0,Campus.P(-560,206),new Vector3(-18,4,-2));
            Capture("corner",0,Campus.P(-561,206),new Vector3(0,57,-.1f));
            Capture("quad",0,Campus.P(0,57),new Vector3(0,66,-.1f));
            Capture("roundel",0,Campus.P(0,4),new Vector3(0,55,-.1f));
            Capture("dorm-top",0,Campus.P(-530,83),new Vector3(0,79,-.1f));
            Capture("lawn",0,Campus.P(0,62),new Vector3(13,3.15f,-16));
            Capture("court",0,Campus.P(0,1),new Vector3(-8,4,-13));
            Capture("stepping",0,Campus.P(-544,67),new Vector3(8,3,-6));
            Capture("dorm-crossing",0,Campus.P(-523,68),new Vector3(-9,2,4));
            var street=Campus.P(-539,84);
            var eye=new Vector3(-13,2.2f,-5);
            Capture("mist-night",1,street,eye);
            Capture("mist-drift",1,street,eye,740);
            Capture("mist-court",1,Campus.P(25,555),new Vector3(4,2,-15));
            Capture("avenue",0,Campus.P(-539,84),new Vector3(-13,2.2f,-5));
            long faces=0,verts=0;
            var filters=Object.FindObjectsOfType<MeshFilter>();
            foreach(var mf in filters){
                var m=mf.sharedMesh;
                if(!m)continue;
                verts+=m.vertexCount;
                for(int j=0;j<m.subMeshCount;j++)faces+=m.GetIndexCount(j)/3;
            }
            Debug.Log($"BNU LANDSCAPE meshes={filters.Length} vertices={verts} triangles={faces}");
            group=new GameObject("Critters").transform;
            var kinds=new[]{ActorRole.Beast,ActorRole.BeastPink,ActorRole.BeastDog,ActorRole.BeastMouse};
            var beasts=new RigJoints[kinds.Length];
            for(int j=0;j<kinds.Length;j++){
                var actor=new GameObject(kinds[j].ToString()).transform;
                actor.SetParent(group,false);
                actor.localPosition=Campus.P((j-1.5f)*1.65f,0);
                actor.localRotation=Quaternion.Euler(0,158,0);
                var rig=beasts[j]=CharacterRig.BuildBeast(map,actor,Color.white,null,kinds[j]);
                if(!rig.meshRenderer||!rig.meshRenderer.sharedMaterial.shader.isSupported)
                    throw new System.InvalidOperationException("Missing critter "+kinds[j]);
            }
            var front=new Vector3(0,1.3f,-4.5f);
            Capture("critters",1,Campus.P(19,30),front);
            Capture("critters-lamp",1,Campus.P(20,39),front);
            for(int frame=0;frame<8;frame++){
                foreach(var rig in beasts){
                    rig.torso.parent.localRotation=Quaternion.Euler(0,119,0);
                    CharacterRig.CritterStride(rig.meshRenderer,frame*Mathf.PI/4,1);
                }
                Capture("stride-"+frame,1,Campus.P(20,39),front);
            }
            Debug.Log("BNU NIGHT REVIEW PASS "+QualitySettings.activeColorSpace+" "+map.MeshCount);
        }finally{
            cam.targetTexture=null;
            RenderTexture.active=previous;
            RenderTexture.ReleaseTemporary(rt);
            Object.DestroyImmediate(tex);
        }
    }
}
