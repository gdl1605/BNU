using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Text;

namespace PackWebCampus
{
    sealed class MeshEntry
    {
        public int Index;
        public int VertCount;
        public int IndexCount;
        public float MinX, MinY, MinZ, MaxX, MaxY, MaxZ;
        public float DistSqFromSpawn;
        public long RawOffset;
        public int EstimatedBytes;
    }

    static class Program
    {
        const uint Magic = 0x32554E42; // "BNU2"
        const float SpawnX = -9f, SpawnZ = 16f;
        const int TargetChunkRawBytes = 10 * 1024 * 1024; // ~10 MB decoded (~1.2 MB gzipped) per chunk

        static int Main(string[] args)
        {
            string inputPath = args.Length > 0
                ? args[0]
                : Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "..", "Assets", "StreamingAssets", "BNUCampus", "campus.bnu"));
            string outputDir = args.Length > 1
                ? args[1]
                : Path.Combine(Path.GetDirectoryName(inputPath), "web");

            if (!File.Exists(inputPath))
            {
                Console.Error.WriteLine("Input not found: " + inputPath);
                return 1;
            }

            Directory.CreateDirectory(outputDir);
            foreach (var old in Directory.GetFiles(outputDir, "chunk_*.bnuc"))
                File.Delete(old);

            var entries = new List<MeshEntry>();
            using (var fs = File.OpenRead(inputPath))
            using (var br = new BinaryReader(fs))
            {
                int idx = 0;
                while (true)
                {
                    int v = br.ReadInt32();
                    if (v == 0) break;
                    int k = br.ReadInt32();
                    if (v < 0 || v > 8000000 || k < 3 || k > 24000000)
                        throw new InvalidDataException("Invalid mesh header at mesh " + idx);

                    long dataOffset = fs.Position;
                    byte[] vbuf = br.ReadBytes(v * 28);
                    float minX = float.MaxValue, minY = float.MaxValue, minZ = float.MaxValue;
                    float maxX = float.MinValue, maxY = float.MinValue, maxZ = float.MinValue;
                    for (int i = 0; i < v; i++)
                    {
                        int o = i * 28;
                        float x = BitConverter.ToSingle(vbuf, o);
                        float y = BitConverter.ToSingle(vbuf, o + 4);
                        float z = BitConverter.ToSingle(vbuf, o + 8);
                        if (x < minX) minX = x; if (x > maxX) maxX = x;
                        if (y < minY) minY = y; if (y > maxY) maxY = y;
                        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
                    }
                    fs.Seek(k * 4L, SeekOrigin.Current);

                    float cx = 0.5f * (minX + maxX);
                    float cz = 0.5f * (minZ + maxZ);
                    float dx = cx - SpawnX;
                    float dz = cz - SpawnZ;
                    // Prioritize core campus & ground/square meshes near spawn
                    float distSq = dx * dx + dz * dz;
                    // Keep huge ground planes (span > 250m) in chunk 0 so the floor appears immediately
                    if ((maxX - minX) > 250f || (maxZ - minZ) > 250f)
                        distSq = -1f;

                    bool use16 = v <= 65535;
                    entries.Add(new MeshEntry
                    {
                        Index = idx++,
                        VertCount = v,
                        IndexCount = k,
                        MinX = minX, MinY = minY, MinZ = minZ,
                        MaxX = maxX, MaxY = maxY, MaxZ = maxZ,
                        DistSqFromSpawn = distSq,
                        RawOffset = dataOffset,
                        EstimatedBytes = v * 13 + k * (use16 ? 2 : 4) + 36
                    });
                }
            }

            entries.Sort((a, b) => a.DistSqFromSpawn.CompareTo(b.DistSqFromSpawn));

            var chunks = new List<List<MeshEntry>>();
            var cur = new List<MeshEntry>();
            int curBytes = 0;
            foreach (var e in entries)
            {
                if (cur.Count > 0 && curBytes + e.EstimatedBytes > TargetChunkRawBytes)
                {
                    chunks.Add(cur);
                    cur = new List<MeshEntry>();
                    curBytes = 0;
                }
                cur.Add(e);
                curBytes += e.EstimatedBytes;
            }
            if (cur.Count > 0) chunks.Add(cur);

            long totalCompressed = 0;
            int coreChunks = 0;
            var manifest = new StringBuilder();
            manifest.AppendLine("{");
            manifest.AppendLine("  \"version\": 2,");
            manifest.AppendLine("  \"totalMeshes\": " + entries.Count + ",");

            var chunkInfos = new List<(string file, int meshes, long bytes, int verts, bool core)>();

            using (var fs = File.OpenRead(inputPath))
            using (var br = new BinaryReader(fs))
            {
                for (int c = 0; c < chunks.Count; c++)
                {
                    var list = chunks[c];
                    string fileName = $"chunk_{c:00}.bnuc";
                    string outPath = Path.Combine(outputDir, fileName);
                    int chunkVerts = 0;
                    bool isCore = false;

                    using (var outFs = File.Create(outPath))
                    using (var gz = new GZipStream(outFs, CompressionLevel.Optimal))
                    using (var bw = new BinaryWriter(gz))
                    {
                        bw.Write(Magic);
                        bw.Write(list.Count);

                        foreach (var e in list)
                        {
                            chunkVerts += e.VertCount;
                            // Within 185m of spawn (covers central square, teaching buildings, library, peony garden)
                            if (e.DistSqFromSpawn <= 185f * 185f) isCore = true;

                            fs.Seek(e.RawOffset, SeekOrigin.Begin);
                            byte[] vbuf = br.ReadBytes(e.VertCount * 28);
                            byte[] ibuf = br.ReadBytes(e.IndexCount * 4);

                            bool use16 = e.VertCount <= 65535;
                            bw.Write(e.VertCount);
                            bw.Write(e.IndexCount);
                            bw.Write((byte)(use16 ? 1 : 0));
                            bw.Write(e.MinX); bw.Write(e.MinY); bw.Write(e.MinZ);
                            bw.Write(e.MaxX); bw.Write(e.MaxY); bw.Write(e.MaxZ);

                            float invX = (e.MaxX - e.MinX) > 1e-6f ? 65535f / (e.MaxX - e.MinX) : 0f;
                            float invY = (e.MaxY - e.MinY) > 1e-6f ? 65535f / (e.MaxY - e.MinY) : 0f;
                            float invZ = (e.MaxZ - e.MinZ) > 1e-6f ? 65535f / (e.MaxZ - e.MinZ) : 0f;

                            // Planar SoA layout for much better GZip compression
                            byte[] qx = new byte[e.VertCount * 2];
                            byte[] qy = new byte[e.VertCount * 2];
                            byte[] qz = new byte[e.VertCount * 2];
                            byte[] nx = new byte[e.VertCount];
                            byte[] ny = new byte[e.VertCount];
                            byte[] nz = new byte[e.VertCount];
                            byte[] col = new byte[e.VertCount * 4];

                            for (int i = 0; i < e.VertCount; i++)
                            {
                                int o = i * 28;
                                float px = BitConverter.ToSingle(vbuf, o);
                                float py = BitConverter.ToSingle(vbuf, o + 4);
                                float pz = BitConverter.ToSingle(vbuf, o + 8);
                                ushort ux = (ushort)Math.Clamp((int)MathF.Round((px - e.MinX) * invX), 0, 65535);
                                ushort uy = (ushort)Math.Clamp((int)MathF.Round((py - e.MinY) * invY), 0, 65535);
                                ushort uz = (ushort)Math.Clamp((int)MathF.Round((pz - e.MinZ) * invZ), 0, 65535);
                                qx[i * 2] = (byte)(ux & 0xFF); qx[i * 2 + 1] = (byte)(ux >> 8);
                                qy[i * 2] = (byte)(uy & 0xFF); qy[i * 2 + 1] = (byte)(uy >> 8);
                                qz[i * 2] = (byte)(uz & 0xFF); qz[i * 2 + 1] = (byte)(uz >> 8);

                                float fnx = BitConverter.ToSingle(vbuf, o + 12);
                                float fny = BitConverter.ToSingle(vbuf, o + 16);
                                float fnz = BitConverter.ToSingle(vbuf, o + 20);
                                nx[i] = (byte)(sbyte)Math.Clamp((int)MathF.Round(fnx * 127f), -127, 127);
                                ny[i] = (byte)(sbyte)Math.Clamp((int)MathF.Round(fny * 127f), -127, 127);
                                nz[i] = (byte)(sbyte)Math.Clamp((int)MathF.Round(fnz * 127f), -127, 127);

                                col[i * 4] = vbuf[o + 24];
                                col[i * 4 + 1] = vbuf[o + 25];
                                col[i * 4 + 2] = vbuf[o + 26];
                                col[i * 4 + 3] = vbuf[o + 27];
                            }

                            bw.Write(qx); bw.Write(qy); bw.Write(qz);
                            bw.Write(nx); bw.Write(ny); bw.Write(nz);
                            bw.Write(col);

                            // Delta-encoded indices (wrapping modulo 65536 or 2^32)
                            if (use16)
                            {
                                byte[] idxOut = new byte[e.IndexCount * 2];
                                ushort prev = 0;
                                for (int i = 0; i < e.IndexCount; i++)
                                {
                                    ushort curIdx = (ushort)BitConverter.ToUInt32(ibuf, i * 4);
                                    ushort delta = unchecked((ushort)(curIdx - prev));
                                    prev = curIdx;
                                    idxOut[i * 2] = (byte)(delta & 0xFF);
                                    idxOut[i * 2 + 1] = (byte)(delta >> 8);
                                }
                                bw.Write(idxOut);
                            }
                            else
                            {
                                byte[] idxOut = new byte[e.IndexCount * 4];
                                uint prev = 0;
                                for (int i = 0; i < e.IndexCount; i++)
                                {
                                    uint curIdx = BitConverter.ToUInt32(ibuf, i * 4);
                                    uint delta = unchecked(curIdx - prev);
                                    prev = curIdx;
                                    idxOut[i * 4] = (byte)(delta & 0xFF);
                                    idxOut[i * 4 + 1] = (byte)((delta >> 8) & 0xFF);
                                    idxOut[i * 4 + 2] = (byte)((delta >> 16) & 0xFF);
                                    idxOut[i * 4 + 3] = (byte)((delta >> 24) & 0xFF);
                                }
                                bw.Write(idxOut);
                            }
                        }
                    }

                    long len = new FileInfo(outPath).Length;
                    totalCompressed += len;
                    if (isCore) coreChunks = c + 1;
                    chunkInfos.Add((fileName, list.Count, len, chunkVerts, isCore));
                }
            }

            if (coreChunks == 0 && chunkInfos.Count > 0) coreChunks = 1;
            long coreBytes = 0;
            for (int i = 0; i < coreChunks; i++) coreBytes += chunkInfos[i].bytes;

            manifest.AppendLine("  \"totalBytes\": " + totalCompressed + ",");
            manifest.AppendLine("  \"coreChunks\": " + coreChunks + ",");
            manifest.AppendLine("  \"coreBytes\": " + coreBytes + ",");
            manifest.AppendLine("  \"chunks\": [");
            for (int i = 0; i < chunkInfos.Count; i++)
            {
                var ci = chunkInfos[i];
                string comma = i + 1 < chunkInfos.Count ? "," : "";
                manifest.AppendLine($"    {{\"file\":\"{ci.file}\",\"meshes\":{ci.meshes},\"bytes\":{ci.bytes},\"verts\":{ci.verts},\"core\":{(ci.core ? "true" : "false")}}}{comma}");
            }
            manifest.AppendLine("  ]");
            manifest.AppendLine("}");

            File.WriteAllText(Path.Combine(outputDir, "manifest.json"), manifest.ToString(), new UTF8Encoding(false));

            long origBytes = new FileInfo(inputPath).Length;
            Console.WriteLine(string.Format(CultureInfo.InvariantCulture,
                "Packed {0} meshes into {1} chunks. Original: {2:F2} MB -> Compressed: {3:F2} MB ({4:F1}%), Core ({5} chunks): {6:F2} MB",
                entries.Count, chunkInfos.Count, origBytes / 1048576.0, totalCompressed / 1048576.0,
                100.0 * totalCompressed / origBytes, coreChunks, coreBytes / 1048576.0));
            return 0;
        }
    }
}
