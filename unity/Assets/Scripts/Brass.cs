using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        sealed class BrassShell
        {
            public Transform transform;
            public Vector3 velocity,spin;
            public float age;
            public int bounces;
            public bool live;
        }
        const int BrassCapacity=12;
        readonly BrassShell[] brassShells=new BrassShell[BrassCapacity];
        readonly List<Vector3> brassVertices=new List<Vector3>();
        readonly List<Color> brassColors=new List<Color>();
        readonly List<int> brassTriangles=new List<int>();
        Transform brassRoot;
        Mesh brassMesh;
        Material brassMaterial;
        Solid[] brassCover;
        Round brassRound;
        Vector3 brassPreviousEye,brassCarrier;
        int brassNext;
        bool brassShotgun;

        static Color BrassColor(string hex,float metal=.72f)
        {
            ColorUtility.TryParseHtmlString(hex,out var c);c.a=metal;return c;
        }
        void BrassFace(Vector3 a,Vector3 b,Vector3 c,Vector3 d,Color tint)
        {
            int n=brassVertices.Count;
            brassVertices.Add(a);brassVertices.Add(b);brassVertices.Add(c);brassVertices.Add(d);
            for(int i=0;i<4;i++)brassColors.Add(tint);
            brassTriangles.Add(n);brassTriangles.Add(n+1);brassTriangles.Add(n+2);
            brassTriangles.Add(n);brassTriangles.Add(n+2);brassTriangles.Add(n+3);
        }
        void BrassSection(float z0,float z1,float r0,float r1,Color color,int segments=16)
        {
            for(int i=0;i<segments;i++)
            {
                float a=i*Mathf.PI*2/segments,b=(i+1)*Mathf.PI*2/segments;
                var p=new Vector2(Mathf.Cos(a),Mathf.Sin(a));var q=new Vector2(Mathf.Cos(b),Mathf.Sin(b));
                BrassFace(new Vector3(p.x*r0,p.y*r0,z0),new Vector3(q.x*r0,q.y*r0,z0),new Vector3(q.x*r1,q.y*r1,z1),new Vector3(p.x*r1,p.y*r1,z1),color);
            }
        }
        void BrassEnd(float z,float inner,float outer,Color tint,bool reverse=false)
        {
            for(int i=0;i<16;i++)
            {
                float a=i*Mathf.PI/8,b=(i+1)*Mathf.PI/8;
                var p=new Vector3(Mathf.Cos(a),Mathf.Sin(a),0);var q=new Vector3(Mathf.Cos(b),Mathf.Sin(b),0);var at=Vector3.forward*z;
                if(reverse)BrassFace(at+p*inner,at+q*inner,at+q*outer,at+p*outer,tint);
                else BrassFace(at+p*outer,at+q*outer,at+q*inner,at+p*inner,tint);
            }
        }

        void BuildBrass(Transform root,Round r)
        {
            brassRound=r;brassCover=FieldData.Read().cover;brassPreviousEye=r.Eye;
            brassRoot=Group(root,"黄铜抛壳池");
            brassShotgun=r.Weapon.model=="scatter";
            Color gold=BrassColor("#c79547"), edge=BrassColor("#f2d18b"), inside=BrassColor("#503722",.30f), primer=BrassColor("#969582");
            float length=brassShotgun?.064f:r.Weapon.model=="sniper"?.061f:r.Weapon.model=="smg"?.025f:.046f;
            float radius=brassShotgun?.010f:r.Weapon.model=="sniper"?.0061f:r.Weapon.model=="smg"?.0047f:.0052f;
            float baseZ=-length*.5f, mouth=length*.5f;
            BrassSection(baseZ,baseZ+.0025f,radius*1.13f,radius*1.13f,edge);
            BrassSection(baseZ+.0025f,baseZ+.0042f,radius*.91f,radius*.91f,inside);
            BrassSection(baseZ+.0042f,baseZ+.006f,radius,radius,gold);
            if(brassShotgun)
            {
                var red=BrassColor("#923524",.10f);
                BrassSection(baseZ+.006f,baseZ+.013f,radius,radius,gold);
                BrassSection(baseZ+.013f,mouth,radius*.98f,radius*.98f,red);
                for(int j=0;j<8;j++)
                {
                    float a=j*Mathf.PI*.25f;
                    var p=new Vector3(Mathf.Cos(a),Mathf.Sin(a),0)*radius;
                    var q=new Vector3(Mathf.Cos(a+.045f),Mathf.Sin(a+.045f),0)*radius;
                    BrassFace(p+Vector3.forward*(baseZ+.014f),q+Vector3.forward*(baseZ+.014f),q+Vector3.forward*mouth,p+Vector3.forward*mouth,BrassColor("#bd5e3c",.08f));
                }
                BrassEnd(mouth,radius*.83f,radius,BrassColor("#b15d43",.12f));
                BrassSection(mouth-.012f,mouth,radius*.82f,radius*.82f,inside);
                BrassEnd(mouth-.012f,0,radius*.82f,inside);
            }
            else
            {
                float shoulder=mouth-length*.23f,neck=mouth-length*.10f;
                float opening=r.Weapon.model=="smg"?radius*.94f:radius*.65f;
                BrassSection(baseZ+.006f,shoulder,radius,radius*.94f,gold);
                BrassSection(shoulder,neck,radius*.94f,opening,gold);
                BrassSection(neck,mouth,opening,opening,edge);
                BrassEnd(mouth,opening*.77f,opening,edge);
                BrassSection(mouth-length*.13f,mouth,opening*.76f,opening*.76f,inside);
                BrassEnd(mouth-length*.13f,0,opening*.76f,inside);
            }
            BrassEnd(baseZ,0,radius*1.13f,gold,true);
            BrassEnd(baseZ-.0002f,0,radius*.33f,primer,true);
            BrassEnd(baseZ-.0003f,radius*.31f,radius*.40f,inside,true);
            brassMesh=new Mesh {name=brassShotgun?"红色霰弹空壳":"缩颈黄铜空壳"};
            brassMesh.SetVertices(brassVertices);brassMesh.SetColors(brassColors);brassMesh.SetTriangles(brassTriangles,0);
            brassMesh.RecalculateNormals();brassMesh.RecalculateBounds();brassMesh.UploadMeshData(true);
            brassVertices.Clear();brassColors.Clear();brassTriangles.Clear();
            brassMaterial=new Material(Resources.Load<Shader>("Rig"));
            for(int i=0;i<brassShells.Length;i++)
            {
                var go=Group(brassRoot,"空壳 "+i).gameObject;go.layer=8;
                go.AddComponent<MeshFilter>().sharedMesh=brassMesh;
                var renderer=go.AddComponent<MeshRenderer>();renderer.sharedMaterial=brassMaterial;
                renderer.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
                brassShells[i]=new BrassShell {transform=go.transform};go.SetActive(false);
            }
        }

        void Eject(Round r)
        {
            if(!brassRoot || r.Blade)return;
            var b=brassShells[brassNext];brassNext=(brassNext+1)%brassShells.Length;
            b.live=true;b.age=0;b.bounces=0;
            // This is the same receiver position and world transform as the near-field weapon mesh.
            var port=new Vector3(.102f,.033f,r.Weapon.model=="smg"?.30f:.34f);
            b.transform.position=gun.TransformPoint(port);
            b.transform.rotation=gun.rotation*Quaternion.Euler(Random.Range(-24,24),72,Random.Range(0,360));
            b.transform.localScale=Vector3.one*1.12f;
            b.transform.gameObject.layer=8;b.transform.gameObject.SetActive(true);
            b.velocity=camera.transform.right*Random.Range(1.15f,1.75f)+Vector3.up*Random.Range(1.0f,1.65f)+camera.transform.forward*Random.Range(.18f,.43f)+brassCarrier*.50f;
            b.spin=new Vector3(Random.Range(540,1060),Random.Range(-520,520),Random.Range(-1080,-540));
        }

        float BrassFloor(Vector3 p,float previousY)
        {
            float y=0;
            foreach(var cover in brassCover)
            {
                if(cover.type=="tree" || cover.h>previousY+.025f)continue;
                if(Mathf.Abs(p.x-cover.x)<cover.w*.5f && Mathf.Abs(p.z-cover.z)<cover.d*.5f)y=Mathf.Max(y,cover.h);
            }
            foreach(var chest in brassRound.Chests)
            {
                if(chest.open || chest.drop || chest.position.y+1>previousY+.025f)continue;
                if(Mathf.Abs(p.x-chest.position.x)<.83f && Mathf.Abs(p.z-chest.position.z)<.53f)y=Mathf.Max(y,chest.position.y+.98f);
            }
            return y+.009f;
        }

        void UpdateBrass(float dt)
        {
            if(!brassRoot)return;
            dt=Mathf.Max(0,dt);
            if(dt>0)
            {
                brassCarrier=Vector3.Lerp(brassCarrier,(brassRound.Eye-brassPreviousEye)/dt,1-Mathf.Exp(-dt*12));
                brassPreviousEye=brassRound.Eye;
            }
            foreach(var b in brassShells)
            {
                if(!b.live)continue;
                b.age+=dt;
                float step=Mathf.Min(dt,.06f);
                var before=b.transform.position;
                b.velocity.y-=9.81f*step;
                var p=before+b.velocity*step;
                float ground=BrassFloor(p,before.y);
                if(p.y<ground && b.velocity.y<0)
                {
                    p.y=ground;b.velocity.y=-b.velocity.y*(b.bounces==0?.28f:.13f);
                    b.velocity.x*=.59f;b.velocity.z*=.59f;b.spin*=.43f;b.bounces++;
                    if(b.bounces>2){b.velocity=Vector3.zero;b.spin=Vector3.zero;}
                }
                b.transform.position=p;b.transform.Rotate(b.spin*step,Space.Self);
                if(b.age>.24f)b.transform.gameObject.layer=0;
                var view=camera.WorldToViewportPoint(p);
                if(b.transform.gameObject.layer==8 && view.z>0)
                {
                    // Match the fixed 56-degree near-field camera while a casing clears the receiver.
                    var local=camera.transform.InverseTransformPoint(p);
                    float tangent=Mathf.Tan(28*Mathf.Deg2Rad);
                    view.x=.5f+local.x/(2*local.z*tangent*camera.aspect);view.y=.5f+local.y/(2*local.z*tangent);
                }
                if(b.age>2.8f || (b.age>.045f && (view.z<.015f || view.x<-.05f || view.x>1.05f || view.y<-.07f || view.y>1.07f)))
                {
                    b.live=false;b.transform.gameObject.SetActive(false);
                }
            }
        }

        void ReleaseBrass()
        {
            if(brassRoot)Object.Destroy(brassRoot.gameObject);
            if(brassMesh)Object.Destroy(brassMesh);
            if(brassMaterial)Object.Destroy(brassMaterial);
        }
    }
}
