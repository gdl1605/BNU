using UnityEngine;
using UnityEngine.Rendering;
using System;
using System.Collections.Generic;
using System.IO;

namespace Bnu
{
    // Ground coordinates are metres east and north of the square.
    public sealed class Campus
    {
        public static Vector3 P(float x,float z) => new Vector3(x,0,z);
        public static readonly Vector3[] Doors = {
            P(114,63),P(112,169),P(-112,169),P(-114,56),P(0,83),P(161,354),P(55,246),P(134,128),P(-728,206),P(-416,68),P(-55,42)
        };
        public static readonly string[] Labels={"教二楼","教四楼","教八楼","教十楼","前主楼 · 教务","东门","图书馆","教三楼","杏坛路","学八楼","总务处"};
        public static readonly Vector3 Spawn=P(-9,16);
        public readonly List<Rect> Walls=new List<Rect>();
        readonly GameObject root;
        readonly List<UnityEngine.Object> assets=new List<UnityEngine.Object>();
        readonly Dictionary<Color,Material> paints=new Dictionary<Color,Material>();
        public Camera View;
        public Light Sun;
        public int MeshCount;
        public Campus(GameObject owner) {
            root=owner;
            View=Camera.main;
            if(!View) {
                View=new GameObject("First person").AddComponent<Camera>();
                View.gameObject.AddComponent<AudioListener>();
            }
            View.nearClipPlane=.08f; View.farClipPlane=470;View.fieldOfView=72;
            View.clearFlags=RenderSettings.skybox?CameraClearFlags.Skybox:CameraClearFlags.SolidColor;
            Sun=UnityEngine.Object.FindObjectOfType<Light>();
            if(!Sun)Sun=new GameObject("Sun").AddComponent<Light>();
            Sun.type=LightType.Directional; Sun.shadows=LightShadows.Hard;
            RenderSettings.sun=Sun;
            RenderSettings.ambientMode=AmbientMode.Flat;
            RenderSettings.fog=true;RenderSettings.fogMode=FogMode.ExponentialSquared;
            Geometry();Boundaries();Decorate();Classroom();
        }
        public void Dispose(){
            foreach(var a in assets)UnityEngine.Object.Destroy(a);
        }
        void Geometry(){
            var paint=new Material(Resources.Load<Shader>("BNUExterior"));
            assets.Add(paint);
            var flags=MeshUpdateFlags.DontRecalculateBounds|MeshUpdateFlags.DontValidateIndices;
            var layout=new[]{
                new VertexAttributeDescriptor(VertexAttribute.Position),
                new VertexAttributeDescriptor(VertexAttribute.Normal),
                new VertexAttributeDescriptor(VertexAttribute.Color,VertexAttributeFormat.UNorm8,4)
            };
            using(var data=new BinaryReader(File.OpenRead(Path.Combine(Application.streamingAssetsPath,"BNUCampus","campus.bnu")))){
                while(true){
                    int v=data.ReadInt32();
                    if(v==0)break;
                    int k=data.ReadInt32();
                    if(v<0 || v>8000000 || k<3 || k>24000000)throw new InvalidDataException();
                    var m=new Mesh {name="Campus "+MeshCount++}; assets.Add(m);
                    m.SetVertexBufferParams(v,layout);
                    m.SetVertexBufferData(data.ReadBytes(v*28),0,0,v*28,0,flags);
                    m.SetIndexBufferParams(k,IndexFormat.UInt32);
                    m.SetIndexBufferData(data.ReadBytes(k*4),0,0,k*4,flags);
                    m.subMeshCount=1;
                    m.SetSubMesh(0,new SubMeshDescriptor(0,k){vertexCount=v},flags);
                    m.RecalculateBounds();
                    m.UploadMeshData(true);
                    var o=new GameObject(m.name);
                    o.transform.SetParent(root.transform);
                    o.AddComponent<MeshFilter>().sharedMesh=m;
                    var r=o.AddComponent<MeshRenderer>();r.sharedMaterial=paint;
                    if(m.bounds.size.y<1 || m.bounds.size.x>400)r.shadowCastingMode=ShadowCastingMode.Off;
                }
            }
        }
        void Boundaries(){
            // Simplified collision footprints, shared by first person and NPC navigation.
            Wall(-161,-37,-68,24);Wall(67,-43,141,36);
            Wall(-159,58,-70,84);Wall(70,65,159,91);
            Wall(-155,175,-69,195);Wall(69,175,155,195);
            Wall(-162,96,-138,160);Wall(138,96,162,160);Wall(67,134,85,158);
            Wall(-52,88,52,154);Wall(-52,154,52,351);
            Wall(-177,242,-74,273);Wall(-178,285,-73,340);
            Wall(70,206,136,224);Wall(76,233,148,257);
            Wall(72,272,94,326);Wall(94,260,130,290);
            Wall(131,252,155,336);Wall(77,326,151,343);
            Wall(151,235,168,346);
            Wall(-679,-44,-204,-24);Wall(-345,-2,-204,57);Wall(-464,28,-368,64);
            Wall(-464,-17,-368,19);Wall(-599,87,-499,190);Wall(-687,89,-628,190);
            Wall(-689,-15,-660,60);Wall(-580,-14,-489,64);Wall(-653,-10,-589,60);
            Wall(-259,225,-221,305);Wall(-339,304,-259,365);
            Wall(-475,99,-357,170);Wall(-696,226,-634,365);
            Wall(-4,26,4,33);Wall(-49,5,-39,19);Wall(-7,58,7,71);
        }
        void Wall(float x,float z,float x2,float z2)=>Walls.Add(Rect.MinMaxRect(x-.5f,z-.5f,x2+.5f,z2+.5f));
        public bool Free(Vector3 p){
            if(p.x < -738 || p.x>169 || p.z < -39 || p.z>365) return false;
            var v=new Vector2(p.x,p.z);
            foreach(var r in Walls)if(r.Contains(v))return false;
            return true;
        }
        public Vector3 Slide(Vector3 p,Vector3 delta){
            var q=p+P(delta.x,0);if(Free(q))p=q;
            q=p+P(0,delta.z);return Free(q)?q:p;
        }
        public bool Clear(Vector3 a,Vector3 b){
            int n=Mathf.CeilToInt(Vector3.Distance(a,b));
            for(int i=1;i<n;i++)if(!Free(Vector3.Lerp(a,b,i/(float)n)))return false;
            return true;
        }
        // Reuse a 2 m grid for short-lived routes. Avoids a dependency on baked NavMesh assets.
        const int W=169,H=202;
        readonly int[] prev=new int[W*H],queue=new int[W*H];
        bool[] open;
        static Vector3 Point(int i)=>P(i%W*2-168,i/W*2-38);
        static int Id(Vector3 p)=>Mathf.Clamp(Mathf.RoundToInt((p.z+38)/2),0,H-1)*W+Mathf.Clamp(Mathf.RoundToInt((p.x+168)/2),0,W-1);
        static readonly int[] step={1,W,-1,-W};
        public List<Vector3> Route(Vector3 a,Vector3 b){
            if(open==null){open=new bool[W*H];for(int i=0;i<open.Length;i++)open[i]=Free(Point(i));}
            var path=new List<Vector3>();
            int head=0,end=1,from=Id(a),to=Id(b);
            Array.Clear(prev,0,prev.Length);prev[from]=-1;queue[0]=from;
            while(head<end&&prev[to]==0){
                int i=queue[head++];
                foreach(int offset in step){
                    int j=i+offset;
                    if(j<0||j>=open.Length||prev[j]!=0||!open[j]||Math.Abs(i%W-j%W)>1)continue;
                    prev[j]=i+1;queue[end++]=j;
                }
            }
            if(prev[to]==0)return path;
            path.Add(b);
            for(int i=to;i!=from;i=prev[i]-1)path.Add(Point(i));
            path.Reverse();
            for(int i=0;i<path.Count-1;){
                int j=i+1;
                while(j+1<path.Count && Clear(path[i],path[j+1])) j++;
                if(j>i+1)path.RemoveRange(i+1,j-i-1);
                i++;
            }
            return path;
        }
        public GameObject Part(PrimitiveType type,Vector3 pos,Vector3 size,Color color,Transform parent=null){
            var g=GameObject.CreatePrimitive(type);
            UnityEngine.Object.Destroy(g.GetComponent<Collider>());
            g.transform.SetParent(parent?parent:root.transform,false);
            g.transform.localPosition=pos;g.transform.localScale=size;
            if(!paints.TryGetValue(color,out var m)){
                m=new Material(Shader.Find("Standard"));m.color=color;
                m.SetFloat("_Glossiness",.09f);assets.Add(m);paints.Add(color,m);
            }
            g.GetComponent<Renderer>().sharedMaterial=m;
            return g;
        }
        void Decorate(){
            var rng=new System.Random(29);
            for(int x=-1;x<=1;x+=2)for(int z=-30;z<350;z+=10){
                var p=P(56*x,z+rng.Next(-2,3));if(!Free(p))continue;
                Part(PrimitiveType.Cylinder,p+Vector3.up*1.65f,new Vector3(.34f,1.7f,.34f),new Color(.32f,.23f,.16f));
                float scale=1f+rng.Next(3)*.16f;
                for(int i=0;i<4;i++){
                    float a=i*2.09f+z;
                    Vector3 center=i==3?new Vector3(0,5.4f,0):new Vector3(1.2f*Mathf.Cos(a),4+.35f*Mathf.Cos(z+a),1.2f*Mathf.Sin(a));
                    Part(PrimitiveType.Sphere,p+center*scale,new Vector3(3.3f,i==3?3.8f:3.1f,3.4f)*scale,
                        i==3?new Color(.41f,.56f,.23f):i==1?new Color(.25f,.45f,.23f):new Color(.31f,.51f,.22f));
                }
            }
            for(int i=0;i<Doors.Length;i++){
                Color c=i==5?new Color(.98f,.51f,.12f):new Color(.08f,.7f,.61f);
                Part(PrimitiveType.Cylinder,Doors[i]+Vector3.up*.14f,new Vector3(3,.06f,3),c);
                Part(PrimitiveType.Cylinder,Doors[i]+Vector3.up*.21f,new Vector3(2.65f,.024f,2.65f),new Color(.08f,.2f,.25f));
            }
        }
        public static readonly Vector3 Studio=new Vector3(0,600,0);
        void Classroom(){
            var wood=new Color(.64f,.39f,.2f);
            var cream=new Color(.88f,.84f,.71f);
            var green=new Color(.055f,.24f,.18f);
            Action<float,float,float,float,float,float,Color> box=(x,y,z,w,h,l,c)=>Part(PrimitiveType.Cube,Studio+new Vector3(x,y,z),new Vector3(w,h,l),c);
            box(0,4.65f,0,14,.24f,15,cream);
            box(0,0,0,14,.12f,14,cream);box(0,2,5,14,5,.2f,cream);
            box(0,2.25f,4.8f,9,2.8f,.15f,wood);box(0,2.25f,4.68f,8.8f,2.6f,.1f,green);
            var frame=new Color(.23f,.3f,.34f);
            var glass=new Color(.55f,.79f,.88f);
            for(int side=-1;side<=1;side+=2){
                box(6.75f*side,2,0,.24f,5,15,cream);
                for(int i=-2;i<=1;i++){
                    box(6.57f*side,2.45f,i*2.5f,.2f,2.5f,2.3f,frame);
                    box(6.44f*side,2.45f,i*2.5f,.08f,2.36f,2.16f,glass);
                    box(6.38f*side,2.45f,i*2.5f,.08f,2.36f,.07f,frame);
                    box(6.38f*side,3.07f,i*2.5f,.08f,.07f,2.16f,frame);
                    box(2.8f*side,4.38f,i*2.5f,2,.15f,.4f,frame);
                    box(2.8f*side,4.28f,i*2.5f,1.95f,.09f,.35f,Color.white);
                }
            }
            box(0,2.25f,4.61f,.045f,2.6f,.05f,wood);
            box(0,.91f,4.54f,9,.07f,.3f,wood);
            for(int i=0;i<7;i++)box(-3+i*.28f,.98f,4.5f,.18f,.04f,.04f,Color.white);
            Part(PrimitiveType.Cylinder,Studio+new Vector3(0,4.08f,4.8f),new Vector3(.66f,.075f,.66f),Color.white).transform.localRotation=Quaternion.Euler(90,0,0);
            box(0,4.18f,4.68f,.035f,.22f,.035f,frame);
            box(.07f,4.08f,4.68f,.17f,.035f,.035f,frame);
            box(0,.65f,3.4f,2.2f,1.3f,.85f,wood);
            for(int i=-3;i<=3;i++)for(int j=-3;j<=1;j++){
                box(i*1.75f,.8f,j*1.6f,1.55f,.12f,.7f,wood);
                box(i*1.75f,.4f,j*1.6f,1.3f,.8f,.35f,cream);
                box(i*1.75f,.48f,j*1.6f-.55f,.8f,.1f,.4f,wood);
                box(i*1.75f,.78f,j*1.6f-.77f,.8f,.54f,.09f,wood);
                box(i*1.75f,.88f,j*1.6f,.56f,.025f,.35f,Color.white);
            }
        }
    }
}
