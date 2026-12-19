using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        readonly List<Material> archiveShellMaterials=new List<Material>();
        Material archiveBrick,archiveStone,archiveGlass,archivePlaster,archiveInterior;
        Material ArchiveFinish(string html,int mode)
        {
            var material=new Material(Resources.Load<Shader>("Brickwork"));
            material.color=ColorOf(html);material.SetFloat("_Mode",mode);
            archiveShellMaterials.Add(material);return material;
        }
        void ArchiveBlock(Transform root,Vector3 p,Vector3 size,Material finish)
        {
            Part(root,p,size,Ink).GetComponent<Renderer>().sharedMaterial=finish;
        }
        void ArchiveFace(Transform parent,Vector3 outward,float along,float y,float depth,float width,float height,float thickness,Material finish)
        {
            var tangent=new Vector3(-outward.z,0,outward.x);
            Vector3 size=Mathf.Abs(outward.x)>.5f?new Vector3(thickness,height,width):new Vector3(width,height,thickness);
            ArchiveBlock(parent,outward*(6+depth)+tangent*along+Vector3.up*y,size,finish);
        }
        void ArchiveWindow(Transform parent,Vector3 n,float u,float w)
        {
            const float bottom=1.18f,top=3.12f;
            float mid=(bottom+top)*.5f,height=top-bottom;
            // A stone sill overhangs its mortared reveal; the sealed glass sits behind the exterior face.
            ArchiveFace(parent,n,u,bottom-.065f,.13f,w+.34f,.13f,.49f,archiveStone);
            ArchiveFace(parent,n,u,top+.060f,.065f,w+.22f,.12f,.38f,archiveStone);
            foreach(int side in new[]{-1,1})
            {
                ArchiveFace(parent,n,u+side*(w*.5f+.035f),mid,.050f,.070f,height,.24f,archiveStone);
                ArchiveFace(parent,n,u+side*(w*.5f-.042f),mid,.077f,.084f,height-.018f,.11f,archivePlaster);
                ArchiveFace(parent,n,u+side*(w*.5f-.058f),mid,.092f,.050f,height-.050f,.086f,archiveStone);
            }
            // The glass is opaque frosted security glazing, with dimensioned steel mullions.
            ArchiveFace(parent,n,u,mid,.052f,w-.133f,height-.10f,.026f,archiveGlass);
            foreach(int edge in new[]{-1,1})
                ArchiveFace(parent,n,u,mid+edge*(height*.5f-.047f),.090f,w-.07f,.077f,.097f,archivePlaster);
            ArchiveFace(parent,n,u,mid,.090f,.050f,height-.10f,.103f,archivePlaster);
            ArchiveFace(parent,n,u,2.535f,.090f,w-.10f,.044f,.101f,archivePlaster);
            // Interior glazing beads and a continuous bottom weather strip.
            ArchiveFace(parent,n,u,1.243f,-.125f,w-.08f,.042f,.045f,archivePlaster);
            foreach(int side in new[]{-1,1})
                ArchiveFace(parent,n,u+side*(w*.5f-.070f),mid,-.136f,.038f,height-.11f,.034f,archivePlaster);
        }
        void ArchiveElevation(Transform root,Vector3 n,bool door)
        {
            const float lower=1.18f,upper=3.12f;
            float[] centers=door?new[]{-4.20f,4.20f}:new[]{-3.85f,0,3.85f};
            float window=door?2.20f:2.42f;
            if(door)
            {
                foreach(int side in new[]{-1,1})
                {
                    ArchiveFace(root,n,side*3.95f,lower*.5f,0,4.10f,lower,.32f,archiveBrick);
                    ArchiveFace(root,n,side*3.95f,.23f,.027f,4.10f,.46f,.38f,archiveStone);
                    ArchiveFace(root,n,side*3.95f,.491f,.026f,4.10f,.062f,.38f,archiveStone);
                }
                ArchiveFace(root,n,0,3.675f,0,12.0f,1.05f,.32f,archiveBrick);
                // The opening keeps its full contracted width and height after the recessed lining is added.
                foreach(int side in new[]{-1,1})
                {
                    ArchiveFace(root,n,side*1.970f,1.575f,.015f,.14f,3.15f,.35f,archiveStone);
                    ArchiveFace(root,n,side*2.075f,1.575f,.10f,.045f,3.15f,.15f,archivePlaster);
                }
                ArchiveFace(root,n,0,3.240f,.034f,4.08f,.18f,.40f,archiveStone);
                ArchiveFace(root,n,0,3.175f,.187f,3.80f,.039f,.055f,archivePlaster);
                // A thin metal drip canopy sits beneath the independent sign panel.
                ArchiveFace(root,n,0,3.270f,.385f,4.47f,.075f,.91f,archivePlaster);
                ArchiveFace(root,n,0,3.306f,.395f,4.51f,.026f,.94f,archiveStone);
                foreach(int side in new[]{-1,1})
                    ArchiveFace(root,n,side*2.155f,3.110f,.342f,.045f,.31f,.65f,archivePlaster);
            }
            else
            {
                ArchiveFace(root,n,0,lower*.5f,0,12.0f,lower,.32f,archiveBrick);
                ArchiveFace(root,n,0,.23f,.027f,12.05f,.46f,.38f,archiveStone);
                ArchiveFace(root,n,0,.491f,.026f,12.05f,.062f,.38f,archiveStone);
                ArchiveFace(root,n,0,3.66f,0,12.0f,1.08f,.32f,archiveBrick);
            }
            // Remaining piers are the actual brick wall, including the reveal depth on both sides.
            float start=-6;
            foreach(float center in centers)
            {
                float left=center-window*.5f,right=center+window*.5f;
                if(left>start)
                {
                    void Pier(float lo,float hi)
                    {
                        if(hi<=lo) return;
                        float mid=(lo+hi)*.5f,width=hi-lo;
                        ArchiveFace(root,n,mid,(lower+upper)*.5f,0,width,upper-lower,.32f,archiveBrick);
                        float il=Mathf.Max(lo,-5.84f),ir=Mathf.Min(hi,5.84f);
                        if(ir>il) ArchiveFace(root,n,(il+ir)*.5f,(lower+upper)*.5f,-.169f,ir-il,upper-lower,.014f,archiveInterior);
                    }
                    if(door) {Pier(start,Mathf.Min(left,-1.9f));Pier(Mathf.Max(start,1.9f),left);}
                    else Pier(start,left);
                }
                ArchiveWindow(root,n,center,window);
                start=right;
            }
            if(start<6)
            {
                ArchiveFace(root,n,(start+6)*.5f,(lower+upper)*.5f,0,6-start,upper-lower,.32f,archiveBrick);
                if(start<5.84f) ArchiveFace(root,n,(start+5.84f)*.5f,(lower+upper)*.5f,-.169f,5.84f-start,upper-lower,.014f,archiveInterior);
            }
            // Stone cornice and the dark shadow joint articulate the roof against the brickwork.
            ArchiveFace(root,n,0,4.095f,.055f,12.19f,.15f,.43f,archiveStone);
            ArchiveFace(root,n,0,3.989f,.028f,12.15f,.035f,.37f,archivePlaster);
            // The inner surface has an independent thin plaster lining, placed clear of the glazing.
            ArchiveFace(root,n,0,door?3.675f:3.66f,-.169f,11.68f,door?1.05f:1.08f,.014f,archiveInterior);
            if(door)
            {
                foreach(int side in new[]{-1,1})
                {
                    ArchiveFace(root,n,side*3.92f,.66f,-.169f,3.84f,1.07f,.014f,archiveInterior);
                    ArchiveFace(root,n,side*3.92f,.12f,-.184f,3.84f,.23f,.033f,archivePlaster);
                }
            }
            else
            {
                ArchiveFace(root,n,0,.66f,-.169f,11.68f,1.07f,.014f,archiveInterior);
                ArchiveFace(root,n,0,.12f,-.184f,11.68f,.23f,.033f,archivePlaster);
            }
        }

        void ArchiveShell(Transform root)
        {
            archiveBrick=ArchiveFinish("#85503d",0);
            archiveStone=ArchiveFinish("#b1afa1",1);
            archiveGlass=ArchiveFinish("#34515a",2);
            archivePlaster=ArchiveFinish("#2d3c42",3);
            archiveInterior=ArchiveFinish("#b9b7a8",4);
            ArchiveElevation(root,Vector3.left,true);
            ArchiveElevation(root,Vector3.forward,true);
            ArchiveElevation(root,Vector3.right,false);
            ArchiveElevation(root,Vector3.back,false);
            // Roof underside starts at y=4.2, giving a clear and level ceiling line throughout the hall.
            ArchiveBlock(root,new Vector3(0,4.36f,0),new Vector3(12.65f,.32f,12.65f),archiveStone);
            ArchiveBlock(root,new Vector3(0,4.535f,0),new Vector3(12.76f,.030f,12.76f),archivePlaster);
            ArchiveBlock(root,new Vector3(0,4.580f,0),new Vector3(12.63f,.060f,12.63f),archiveStone);
            foreach(int side in new[]{-1,1})
            {
                // Raised roof edge and drainage outlet remain outside both door approaches.
                ArchiveBlock(root,new Vector3(side*6.19f,4.66f,0),new Vector3(.16f,.18f,12.48f),archiveStone);
                ArchiveBlock(root,new Vector3(0,4.66f,side*6.19f),new Vector3(12.48f,.18f,.16f),archiveStone);
                ArchiveBlock(root,new Vector3(side*6.18f,2.04f,-5.60f),new Vector3(.074f,4.03f,.074f),archivePlaster);
                foreach(float y in new[]{.55f,2.05f,3.65f})
                    ArchiveBlock(root,new Vector3(side*6.189f,y,-5.60f),new Vector3(.10f,.055f,.11f),archiveStone);
            }
        }

        void DisposeArchiveShell()
        {
            foreach(var finish in archiveShellMaterials) Object.Destroy(finish);
            archiveShellMaterials.Clear();
        }
    }
}
