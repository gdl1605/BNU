using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using UnityEngine;
using UnityEngine.Rendering;

namespace Jingshi
{
    public sealed partial class RaidView
    {
        static readonly List<Mesh> campusMeshes=new List<Mesh>();
        static readonly List<Material> campusMaterials=new List<Material>();
        GameObject campusRoot;

        // Campus positions are quantized inside each finish's bounds. Unpack once when entering the raid.
        void BuildCampus(Transform parent)
        {
            if(campusMeshes.Count==0) LoadCampus();
            campusRoot=new GameObject("京师实景 · 前主楼与木铎");
            campusRoot.transform.SetParent(parent,false);
            for(int i=0;i<campusMeshes.Count;i++)
            {
                var go=new GameObject("校园饰面 "+i);go.transform.SetParent(campusRoot.transform,false);
                go.AddComponent<MeshFilter>().sharedMesh=campusMeshes[i];
                var renderer=go.AddComponent<MeshRenderer>();renderer.sharedMaterial=campusMaterials[i];
                renderer.shadowCastingMode=ShadowCastingMode.Off;renderer.receiveShadows=true;
            }
        }

        static int CampusDelta(byte[] data,ref int cursor)
        {
            uint value=0;int shift=0;byte part;
            do {part=data[cursor++];value|=(uint)(part&127)<<shift;shift+=7;}while((part&128)!=0);
            return (int)(value>>1)^-((int)value&1);
        }

        static uint CampusUInt(byte[] data,ref int cursor)
        {
            uint value=BitConverter.ToUInt32(data,cursor);cursor+=4;return value;
        }
        static float CampusFloat(byte[] data,ref int cursor)
        {
            float value=BitConverter.ToSingle(data,cursor);cursor+=4;return value;
        }

        static void LoadCampus()
        {
            var source=Resources.Load<TextAsset>("Campus");
            using(var compressed=new MemoryStream(source.bytes))
            using(var gzip=new GZipStream(compressed,CompressionMode.Decompress))
            using(var decoded=new MemoryStream())
            {
                gzip.CopyTo(decoded);
                byte[] data=decoded.ToArray();int cursor=0;
                if(CampusUInt(data,ref cursor)!=0x35434e42) throw new InvalidDataException("Campus mesh format");
                int count=(int)CampusUInt(data,ref cursor);
                var shader=Resources.Load<Shader>("CampusSurface");
                for(int section=0;section<count;section++)
                {
                    Color color=new Color(CampusFloat(data,ref cursor),CampusFloat(data,ref cursor),CampusFloat(data,ref cursor),1);
                    float roughness=CampusFloat(data,ref cursor),metallic=CampusFloat(data,ref cursor),style=CampusFloat(data,ref cursor),emission=CampusFloat(data,ref cursor);
                    var min=new Vector3(CampusFloat(data,ref cursor),CampusFloat(data,ref cursor),CampusFloat(data,ref cursor));
                    var max=new Vector3(CampusFloat(data,ref cursor),CampusFloat(data,ref cursor),CampusFloat(data,ref cursor));
                    int vertexCount=(int)CampusUInt(data,ref cursor),indexCount=(int)CampusUInt(data,ref cursor);
                    var vertices=new Vector3[vertexCount];var normals=new Vector3[vertexCount];var indices=new int[indexCount];
                    var span=(max-min)/65535f;
                    for(int axis=0;axis<3;axis++)
                    {
                        int previous=0;
                        for(int i=0;i<vertexCount;i++) {previous+=CampusDelta(data,ref cursor);vertices[i][axis]=min[axis]+previous*span[axis];}
                    }
                    for(int axis=0;axis<3;axis++)
                        for(int i=0;i<vertexCount;i++) normals[i][axis]=unchecked((sbyte)data[cursor++])/127f;
                    int previousIndex=0;
                    for(int i=0;i<indexCount;i++) {previousIndex+=CampusDelta(data,ref cursor);indices[i]=previousIndex;}

                    var mesh=new Mesh {name="京师实景 "+section,indexFormat=IndexFormat.UInt32};
                    mesh.vertices=vertices;mesh.normals=normals;mesh.triangles=indices;mesh.RecalculateBounds();mesh.UploadMeshData(true);
                    campusMeshes.Add(mesh);
                    var material=new Material(shader){color=color};
                    material.SetFloat("_Roughness",roughness);material.SetFloat("_Metallic",metallic);
                    material.SetFloat("_Style",style);material.SetFloat("_Emission",emission);
                    campusMaterials.Add(material);
                }
            }
        }

        void DisposeCampus()
        {
            if(campusRoot) {campusRoot.SetActive(false);UnityEngine.Object.Destroy(campusRoot);}
            // Bounded shared geometry remains cached across raids; every live scene releases its renderers.
        }
    }
}
