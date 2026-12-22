#if !MIDNIGHT_SERVER
using UnityEngine;
using System.Collections.Generic;

namespace Bnu {
static partial class Students {
    // Only playable humans and the four campus guide roles use the sketch.
    // Keep the night warden and the four creatures on their own paths.
    static bool DrawInInk(ActorRole role) {
        switch(role) {
            case ActorRole.Player: case ActorRole.PlayerAlly: case ActorRole.PlayerEnemy:
            case ActorRole.Monitor: case ActorRole.Student: case ActorRole.Assistant:
            case ActorRole.Teacher: return true;
            default: return false;
        }
    }

    static Material inkMaterial;
    public static Color32 InkColour(ActorRole role) {
        switch(role) {
            case ActorRole.Player:      return new Color32(103,170,255,255);
            case ActorRole.PlayerAlly:  return new Color32(76,229,205,255);
            case ActorRole.PlayerEnemy: return new Color32(255,106,88,255);
            case ActorRole.Monitor:     return new Color32(165,222,111,255);
            case ActorRole.Assistant:   return new Color32(205,156,255,255);
            case ActorRole.Teacher:     return new Color32(255,189,85,255);
            default:                    return new Color32(195,197,206,255);
        }
    }

    // Build once per role in the same bind space used by CharacterRig and RiderPose.
    sealed class InkDrawing {
        readonly List<Vector3> points=new List<Vector3>(), normals=new List<Vector3>();
        readonly List<Vector4> outline=new List<Vector4>();
        readonly List<BoneWeight> skin=new List<BoneWeight>();
        readonly List<int> indices=new List<int>();
        readonly List<Color32> colours=new List<Color32>();
        Color32 colour;
        const int Sides=8;
        static BoneWeight Bone(int a,int b=0,float blend=0) {
            return new BoneWeight {boneIndex0=a,weight0=1-blend,boneIndex1=b,weight1=blend};
        }
        void Vertex(Vector3 p, Vector3 n, BoneWeight weight, Vector4 line) {
            points.Add(p); normals.Add(n); colours.Add(colour); skin.Add(weight); outline.Add(line);
        }
        void Quad(int a,int b,int c,int d) {
            indices.Add(a);indices.Add(b);indices.Add(c);
            indices.Add(c);indices.Add(d);indices.Add(a);
        }

        // Tubes retain their width in profile. Taper the two pen lifts and
        // interpolate weights across the elbow, knee and ankle creases.
        void Stroke(params (float x,float y,float z,float radius,BoneWeight weight)[] path) {
            int start=points.Count;
            Vector3 At(int k)=>new Vector3(path[k].x,path[k].y,path[k].z);
            for(int i=0;i<path.Length;i++) {
                Vector3 tangent=(At(Mathf.Min(i+1,path.Length-1))-At(Mathf.Max(i-1,0))).normalized;
                Vector3 right=Vector3.Cross(Vector3.forward,tangent).normalized;
                Vector3 front=Vector3.Cross(tangent,right);
                for(int j=0;j<Sides;j++) {
                    float a=j*(2*Mathf.PI/Sides);
                    Vector3 n=right*Mathf.Cos(a)+front*Mathf.Sin(a);
                    Vertex(At(i)+n*path[i].radius,n,path[i].weight,Vector4.zero);
                    int k=start+i*Sides+j,l=start+i*Sides+(j+1)%Sides;
                    if(i>0) Quad(k-Sides,l-Sides,l,k);
                }
            }
            for(int j=1;j<Sides-1;j++) {
                int end=points.Count-Sides;
                indices.Add(start);indices.Add(start+j+1);indices.Add(start+j);
                indices.Add(end);indices.Add(end+j);indices.Add(end+j+1);
            }
        }

        // Control points from the pencil loop, in drawing coordinates relative to
        // the neck. A camera-facing outline keeps the centre open from every angle.
        static readonly Vector2[] Loop={
            new Vector2(-4,67),new Vector2(-11,69),new Vector2(-21,66),new Vector2(-30,57),
            new Vector2(-37,42),new Vector2(-40,26),new Vector2(-37,10),new Vector2(-29,3),
            new Vector2(-13,0),new Vector2(3,1),new Vector2(18,9),new Vector2(32,24),
            new Vector2(40,42),new Vector2(42,58),new Vector2(38,69),new Vector2(28,75),
            new Vector2(13,75),new Vector2(2,71)
        };
        void Head(Vector3 neck,float scale) {
            int first=points.Count;
            int count=Loop.Length*3;
            for(int i=0;i<count;i++) {
                int k=i/3;
                Vector2 a=Loop[(k+Loop.Length-1)%Loop.Length],b=Loop[k],
                        c=Loop[(k+1)%Loop.Length],d=Loop[(k+2)%Loop.Length];
                float t=i%3/3f;
                var p=c-a;var q=2*a-5*b+4*c-d;var r=3*(b-c)+d-a;
                var centre=(b+.5f*t*(p+t*(q+t*r)))*(.00865f*scale);
                var dir=(p+t*(2*q+3*t*r)).normalized;
                var edge=new Vector2(-dir.y,dir.x)*((.022f+.0023f*Mathf.Sin(i*.58f))*scale);
                for(int side=-1;side<=1;side+=2)
                    Vertex(neck,Vector3.up,Bone(1),new Vector4(centre.x,centre.y,edge.x*side,edge.y*side));
                int j=first+i*2,l=first+(i+1)%count*2;
                Quad(j,j+1,l+1,l);
            }
        }

        public Mesh Build(Transform root,Transform[] bones,ActorRole role) {
            colour=InkColour(role);
            var bind=new Matrix4x4[bones.Length];
            for(int i=0;i<bones.Length;i++)
                bind[i]=bones[i].worldToLocalMatrix*root.localToWorldMatrix;
            Head(new Vector3(0,1.177f,0),root.localScale.x);
            var torso=Bone(0);
            Stroke((0,1.183f,0,.019f,torso),(.005f,1.11f,0,.022f,torso),
                   (.009f,.99f,0,.023f,torso),(.001f,.89f,0,.021f,torso),
                   (-.003f,.75f,0,.024f,torso),(-.009f,.66f,0,.021f,torso),
                   (-.023f,.635f,0,.018f,torso),(-.044f,.632f,0,.011f,torso));
            for(int i=0;i<2;i++) {
                int s=i*2-1,arm=6+i,leg=2+i;
                var upper=Bone(arm);var lower=Bone(arm+2);
                Stroke((s*.207f,1.091f,0,.013f,upper),(s*.225f,1.078f,0,.021f,upper),
                       (s*.245f,1.059f,0,.022f,upper),(s*.259f,1.035f,0,.023f,Bone(arm,arm+2,.2f)),
                       (s*.268f,1.010f,0,.023f,Bone(arm,arm+2,.5f)),
                       (s*.270f,.988f,0,.022f,Bone(arm,arm+2,.8f)),(s*.267f,.935f,0,.022f,lower),
                       (s*.252f,.86f,0,.021f,lower),(s*.232f,.756f,0,.022f,lower),
                       (s*.227f,.71f,0,.014f,lower));
                var thigh=Bone(leg);var shin=Bone(leg+2);var ankle=Bone(leg+8);
                Stroke((s*.151f,.593f,0,.014f,thigh),(s*.157f,.573f,0,.022f,thigh),
                       (s*.156f,.541f,0,.023f,thigh),(s*.144f,.511f,0,.022f,thigh),
                       (s*.137f,.485f,0,.022f,Bone(leg,leg+2,.24f)),
                       (s*.132f,.467f,0,.024f,Bone(leg,leg+2,.5f)),
                       (s*.127f,.441f,0,.023f,Bone(leg,leg+2,.82f)),
                       (s*.119f,.38f,0,.021f,shin),(s*.107f,.267f,0,.022f,shin),
                       (s*.103f,.177f,0,.023f,shin),(s*.103f,.137f,0,.022f,Bone(leg+2,leg+8,.6f)),
                       (s*.103f,.087f,.008f,.023f,ankle),(s*.103f,.035f,.034f,.021f,ankle),
                       (s*.103f,-.005f,.069f,.014f,ankle));
            }
            var m=new Mesh{name="Ink / "+role};
            m.SetVertices(points);m.SetNormals(normals);m.SetUVs(0,outline);m.SetColors(colours);
            m.SetTriangles(indices,0);m.bindposes=bind;m.boneWeights=skin.ToArray();
            m.bounds=new Bounds(Vector3.up,new Vector3(2.2f,2.5f,2.5f));
            return m;
        }
    }
}
}
#endif
