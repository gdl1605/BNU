using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        readonly List<Mesh> shuttleShellMeshes=new List<Mesh>();
        const string shuttleShellIvory="#e6eee9",shuttleShellNavy="#194d80",shuttleShellBlue="#29a1c0",shuttleShellGasket="#182a32",shuttleShellAlloy="#879a9e";

        void ShuttleSidePart(Transform root,int side,float y,float z,float height,float length,float thickness,string tint,float proud=0)
        {
            Part(root,new Vector3(side*(1.125f+proud),y,z),new Vector3(thickness,height,length),tint);
        }

        // A thin solid side panel follows the wheel arch with actual curved geometry on both skins.
        void ShuttleSkirt(Transform root,int side,float start,float end)
        {
            if(end-start<.002f) return;
            var v=new List<Vector3>();var ix=new List<int>();
            void Quad(Vector3 a,Vector3 b,Vector3 c,Vector3 d)
            {
                int n=v.Count;v.Add(a);v.Add(b);v.Add(c);v.Add(d);
                ix.Add(n);ix.Add(n+1);ix.Add(n+2);ix.Add(n);ix.Add(n+2);ix.Add(n+3);
                // Independent back faces keep normals well-defined at the reflected left-hand skin.
                n=v.Count;v.Add(d);v.Add(c);v.Add(b);v.Add(a);
                ix.Add(n);ix.Add(n+1);ix.Add(n+2);ix.Add(n);ix.Add(n+2);ix.Add(n+3);
            }
            float Bottom(float z)
            {
                float y=.325f;
                foreach(float axle in new[]{-2.45f,1.70f})
                {
                    float d=z-axle;
                    if(Mathf.Abs(d)<.619f) y=Mathf.Max(y,.48f+Mathf.Sqrt(.619f*.619f-d*d));
                }
                return y;
            }
            int strips=Mathf.CeilToInt((end-start)/.055f);
            for(int i=0;i<strips;i++)
            {
                float a=Mathf.Lerp(start,end,i/(float)strips),b=Mathf.Lerp(start,end,(i+1f)/strips);
                float ya=Bottom(a),yb=Bottom(b),xo=side*1.17f,xi=side*1.080f;
                Quad(new Vector3(xo,ya,a),new Vector3(xo,yb,b),new Vector3(xo,1.415f,b),new Vector3(xo,1.415f,a));
                Quad(new Vector3(xi,ya,a),new Vector3(xi,1.415f,a),new Vector3(xi,1.415f,b),new Vector3(xi,yb,b));
                Quad(new Vector3(xo,ya,a),new Vector3(xi,ya,a),new Vector3(xi,yb,b),new Vector3(xo,yb,b));
            }
            var mesh=new Mesh {name="校车 · 曲面轮拱裙板"};
            mesh.SetVertices(v);mesh.SetTriangles(ix,0);mesh.RecalculateNormals();mesh.RecalculateBounds();
            shuttleShellMeshes.Add(mesh);
            var panel=Group(root,"校车侧裙").gameObject;
            panel.AddComponent<MeshFilter>().sharedMesh=mesh;
            panel.AddComponent<MeshRenderer>().sharedMaterial=Surface(shuttleShellIvory,true);
        }

        void ShuttleArch(Transform root,int side,float axle)
        {
            // A thin rubber seal separates the steel arch lip from the wheel. The entire tyre envelope stays clear.
            for(int i=0;i<24;i++)
            {
                float a=i*Mathf.PI/24,b=(i+1)*Mathf.PI/24,m=(a+b)*.5f;
                float r=.641f;
                var p=new Vector3(side*1.171f,.48f+Mathf.Sin(m)*r,axle+Mathf.Cos(m)*r);
                var seal=Part(root,p,new Vector3(.021f,.030f,r*(b-a)*1.035f),shuttleShellGasket).transform;
                seal.localRotation=Quaternion.Euler(-m*Mathf.Rad2Deg-90,0,0);
                p.x=side*1.184f;p.y+=Mathf.Sin(m)*.025f;p.z+=Mathf.Cos(m)*.025f;
                Part(root,p,new Vector3(.025f,.026f,r*(b-a)*1.035f),shuttleShellAlloy).transform.localRotation=seal.localRotation;
            }
        }

        void ShuttleShell(Transform root)
        {
            // The grounded underframe clears the front step well and remains behind both axle envelopes.
            Part(root,new Vector3(0,.244f,0),new Vector3(1.76f,.066f,7.96f),shuttleShellGasket);
            foreach(int side in new[]{-1,1})
                Part(root,new Vector3(side*.49f,.314f,-.15f),new Vector3(.102f,.11f,7.60f),"#344852");
            // Floor top is y=.56. Right-front stair recess is x>.63 and z2.50..3.63.
            Part(root,new Vector3(0,.518f,-.75f),new Vector3(2.16f,.084f,6.50f),"#45555a");
            Part(root,new Vector3(0,.518f,3.815f),new Vector3(2.16f,.084f,.37f),"#45555a");
            Part(root,new Vector3(-.225f,.518f,3.065f),new Vector3(1.71f,.084f,1.13f),"#45555a");
            foreach(int side in new[]{-1,1})
            {
                // Outer sheet metal ends at the independent front and rear assemblies at z=±4.00.
                if(side<0) ShuttleSkirt(root,side,-4,4);
                else {ShuttleSkirt(root,side,-4,2.42f);ShuttleSkirt(root,side,3.80f,4);}
                ShuttleArch(root,side,-2.45f);ShuttleArch(root,side,1.70f);
                float end=side>0?2.42f:4;
                float len=end+4,mid=(end-4)*.5f;
                ShuttleSidePart(root,side,1.264f,mid,.162f,len,.094f,shuttleShellNavy,.006f);
                ShuttleSidePart(root,side,1.363f,mid,.022f,len,.106f,shuttleShellBlue,.012f);
                ShuttleSidePart(root,side,1.163f,mid,.019f,len,.109f,shuttleShellAlloy,.011f);
                if(side>0)
                {
                    ShuttleSidePart(root,side,1.264f,3.90f,.162f,.20f,.094f,shuttleShellNavy,.006f);
                    ShuttleSidePart(root,side,1.363f,3.90f,.022f,.20f,.106f,shuttleShellBlue,.012f);
                }
                // Five passenger window bays retain a deep perimeter, rubber reveal and interior beads.
                ShuttleSidePart(root,side,1.430f,-.78f,.070f,6.27f,.106f,shuttleShellGasket,.005f);
                ShuttleSidePart(root,side,2.684f,-.78f,.070f,6.27f,.106f,shuttleShellGasket,.005f);
                for(int divider=0;divider<=5;divider++)
                {
                    float z=-3.86f+divider*1.232f;
                    ShuttleSidePart(root,side,2.052f,z,1.264f,.073f,.096f,shuttleShellGasket,.010f);
                    ShuttleSidePart(root,side,2.052f,z,1.250f,.039f,.025f,shuttleShellAlloy,-.055f);
                    ShuttleSidePart(root,side,2.052f,z,1.226f,.018f,.016f,shuttleShellIvory,-.074f);
                }
                // Interior ledge, with the front entry and driver side kept open above the waist.
                ShuttleSidePart(root,side,1.449f,-.78f,.045f,6.26f,.102f,shuttleShellIvory,-.076f);
                ShuttleSidePart(root,side,2.682f,-.78f,.043f,6.26f,.105f,shuttleShellIvory,-.076f);
                ShuttleSidePart(root,side,2.848f,-.01f,.284f,7.98f,.100f,shuttleShellIvory,-.002f);
                ShuttleSidePart(root,side,2.713f,-.01f,.022f,7.98f,.113f,shuttleShellNavy,.007f);
                ShuttleSidePart(root,side,2.985f,-.01f,.018f,7.98f,.116f,shuttleShellAlloy,.006f);
                // End pillars and the driver/front-door aperture share the same frame envelope.
                ShuttleSidePart(root,side,2.045f,-3.948f,1.270f,.104f,.113f,shuttleShellIvory,.004f);
                ShuttleSidePart(root,side,2.045f,3.944f,1.270f,.112f,.113f,shuttleShellIvory,.004f);
                if(side<0)
                {
                    ShuttleSidePart(root,side,2.047f,2.385f,1.270f,.157f,.111f,shuttleShellIvory,.003f);
                    ShuttleSidePart(root,side,1.438f,3.115f,.055f,1.30f,.104f,shuttleShellGasket,.008f);
                    ShuttleSidePart(root,side,2.678f,3.115f,.050f,1.30f,.104f,shuttleShellGasket,.008f);
                    ShuttleSidePart(root,side,2.050f,3.805f,1.26f,.075f,.100f,shuttleShellGasket,.008f);
                }
                else
                {
                    // Front door is fully open: clear z2.42..3.80 and y.28..2.70.
                    ShuttleSidePart(root,side,1.490f,2.362f,2.420f,.116f,.132f,shuttleShellGasket,-.002f);
                    ShuttleSidePart(root,side,1.490f,3.858f,2.420f,.116f,.132f,shuttleShellGasket,-.002f);
                    ShuttleSidePart(root,side,2.727f,3.110f,.054f,1.496f,.136f,shuttleShellGasket,-.002f);
                    ShuttleSidePart(root,side,2.735f,3.110f,.020f,1.496f,.141f,shuttleShellBlue,.006f);
                }
                // Recessed service hatches, pressed seams and unobtrusive side reflectors.
                foreach(float z in new[]{-3.50f,-.82f,.20f})
                {
                    ShuttleSidePart(root,side,.779f,z,.567f,.019f,.103f,"#becdc9",.006f);
                    ShuttleSidePart(root,side,.508f,z+.36f,.014f,.66f,.104f,"#cad6d0",.006f);
                    ShuttleSidePart(root,side,1.037f,z+.36f,.014f,.66f,.104f,"#cad6d0",.006f);
                    ShuttleSidePart(root,side,.935f,z+.20f,.033f,.115f,.020f,shuttleShellGasket,.060f);
                }
                foreach(float z in new[]{-3.80f,-.20f,3.92f})
                {
                    if(side>0 && z>2.4f && z<3.8f) continue;
                    ShuttleSidePart(root,side,.641f,z,.040f,.132f,.025f,"#794128",.057f);
                    ShuttleSidePart(root,side,.641f,z,.020f,.101f,.028f,"#d89a43",.073f);
                }
                // Rear equipment-bay vents use separate slats with recessed shadows.
                ShuttleSidePart(root,side,.835f,-3.64f,.293f,.498f,.013f,shuttleShellGasket,.053f);
                for(int vent=0;vent<7;vent++)
                    ShuttleSidePart(root,side,.712f+vent*.041f,-3.64f,.017f,.458f,.019f,shuttleShellIvory,.064f);
            }
            // A shallow curved crown has a lower centre panel and two rolled shoulder sections.
            Part(root,new Vector3(0,3.050f,0),new Vector3(2.06f,.100f,8.00f),shuttleShellIvory);
            foreach(int side in new[]{-1,1})
            {
                Part(root,new Vector3(side*1.060f,3.010f,0),new Vector3(.156f,.159f,8.00f),shuttleShellIvory).transform.localRotation=Quaternion.Euler(0,0,side*23);
                Part(root,new Vector3(side*1.108f,2.960f,0),new Vector3(.102f,.078f,7.99f),shuttleShellIvory);
                Part(root,new Vector3(side*1.134f,2.960f,0),new Vector3(.018f,.025f,7.98f),shuttleShellAlloy);
                Part(root,new Vector3(side*.804f,3.104f,0),new Vector3(.025f,.014f,7.78f),"#bacbc6");
            }
            // Low-profile rooftop HVAC leaves the total shell height at 3.26 metres.
            Part(root,new Vector3(0,3.125f,-.52f),new Vector3(1.36f,.050f,2.18f),shuttleShellGasket);
            Part(root,new Vector3(0,3.189f,-.52f),new Vector3(1.30f,.128f,2.10f),"#d3dfda");
            Part(root,new Vector3(0,3.251f,-.52f),new Vector3(1.25f,.018f,2.03f),shuttleShellIvory);
            foreach(int side in new[]{-1,1})
            {
                Part(root,new Vector3(side*.656f,3.190f,-.52f),new Vector3(.009f,.083f,1.72f),shuttleShellGasket);
                for(int slat=0;slat<22;slat++)
                    Part(root,new Vector3(side*.665f,3.192f,-1.33f+slat*.077f),new Vector3(.014f,.081f,.025f),"#c0cfca");
            }
            foreach(float z in new[]{-1.05f,.01f})
            {
                Part(root,new Vector3(0,3.247f,z),new Vector3(.79f,.008f,.41f),shuttleShellGasket);
                for(int bar=0;bar<10;bar++)
                    Part(root,new Vector3(-.354f+bar*.079f,3.255f,z),new Vector3(.021f,.010f,.382f),"#b5c6c2");
            }
        }
        void DisposeShuttleShell()
        {
            foreach(var mesh in shuttleShellMeshes) Object.Destroy(mesh);
            shuttleShellMeshes.Clear();
        }
    }
}
