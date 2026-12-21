#if UNITY_EDITOR
using System;
using System.IO;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace Bnu
{
    public static class MidnightBuild
    {
        static readonly string[] Scenes = { "Assets/Scenes/SampleScene.unity" };

        [MenuItem("BNU 午夜之前/构建 Windows 64 位")]
        public static void BuildWindowsMenu() => BuildWindows();

        [MenuItem("BNU 午夜之前/构建 WebGL 网页版")]
        public static void BuildWebGLMenu() => BuildWebGL();

        public static void BuildWindows()
        {
            string outDir = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "Build", "Win64"));
            Directory.CreateDirectory(outDir);
            string exePath = Path.Combine(outDir, "Midnight.exe");
            var opts = new BuildPlayerOptions
            {
                scenes = Scenes,
                locationPathName = exePath,
                target = BuildTarget.StandaloneWindows64,
                options = BuildOptions.None
            };
            var report = BuildPipeline.BuildPlayer(opts);
            Debug.Log($"BNU WIN64 BUILD {report.summary.result} / {report.summary.totalErrors} -> {exePath}");
            if (report.summary.result != BuildResult.Succeeded)
                throw new Exception("Windows build failed: " + report.summary.result);
        }

        public static void BuildWebGL()
        {
            if (!BuildPipeline.IsBuildTargetSupported(BuildTargetGroup.WebGL, BuildTarget.WebGL))
                throw new Exception("WebGL Build Support is not installed in this Unity Editor. Install it via Unity Hub -> Installs -> 2022.3.62f3c1 -> Add Modules -> WebGL Build Support.");

            string webManifest = Path.Combine(Application.streamingAssetsPath, "BNUCampus", "web", "manifest.json");
            if (!File.Exists(webManifest))
                throw new Exception("Missing WebGL campus chunks: " + webManifest + ". Run Tools/PackWebCampus first.");

            PlayerSettings.WebGL.template = "PROJECT:BNUMidnight";
            PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Gzip;
            PlayerSettings.WebGL.decompressionFallback = true;
            PlayerSettings.WebGL.nameFilesAsHashes = true;
            PlayerSettings.WebGL.dataCaching = true;
            PlayerSettings.WebGL.exceptionSupport = WebGLExceptionSupport.ExplicitlyThrownExceptionsOnly;
            PlayerSettings.WebGL.memoryGrowthMode = WebGLMemoryGrowthMode.Geometric;
            PlayerSettings.WebGL.maximumMemorySize = 2048;

            string outDir = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "Build", "WebGL"));
            if (Directory.Exists(outDir)) Directory.Delete(outDir, true);
            Directory.CreateDirectory(outDir);

            var opts = new BuildPlayerOptions
            {
                scenes = Scenes,
                locationPathName = outDir,
                target = BuildTarget.WebGL,
                // Rebuild player data together with code. Reusing old serialized data caused
                // class 115 / layout errors in the browser after incremental WebGL builds.
                options = BuildOptions.CleanBuildCache
            };
            var report = BuildPipeline.BuildPlayer(opts);
            Debug.Log($"BNU WEBGL BUILD {report.summary.result} / {report.summary.totalErrors} -> {outDir}");
            if (report.summary.result != BuildResult.Succeeded)
                throw new Exception("WebGL build failed: " + report.summary.result);

            // Exclude the 241 MB raw desktop campus.bnu from the WebGL output; WebGL streams web/*.bnuc (11.7 MB)
            string rawCopy = Path.Combine(outDir, "StreamingAssets", "BNUCampus", "campus.bnu");
            if (File.Exists(rawCopy)) File.Delete(rawCopy);
            string rawMeta = rawCopy + ".meta";
            if (File.Exists(rawMeta)) File.Delete(rawMeta);
            Debug.Log("BNU WEBGL OUTPUT READY: " + outDir);
        }
    }
}
#endif
