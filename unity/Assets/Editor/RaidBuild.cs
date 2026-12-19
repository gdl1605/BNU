using System;
using UnityEditor;
using UnityEditor.Build.Reporting;

public static class RaidBuild
{
    [MenuItem("BNU/Build macOS")]
    public static void Mac()
    {
        Build(BuildTarget.StandaloneOSX, "Build/Jingshi.app");
    }

    [MenuItem("BNU/Build Web")]
    public static void Web()
    {
#if UNITY_WEBGL
        UnityEditor.WebGL.UserBuildSettings.codeOptimization=UnityEditor.WebGL.WasmCodeOptimization.DiskSizeLTO;
#endif
        PlayerSettings.WebGL.compressionFormat=WebGLCompressionFormat.Brotli;
        PlayerSettings.WebGL.decompressionFallback=true;
        PlayerSettings.WebGL.dataCaching=false;
        PlayerSettings.WebGL.debugSymbolMode=WebGLDebugSymbolMode.Off;
        PlayerSettings.WebGL.exceptionSupport=WebGLExceptionSupport.ExplicitlyThrownExceptionsOnly;
        Build(BuildTarget.WebGL, "Build/Web");
    }

    [MenuItem("BNU/Build Windows x64")]
    public static void Windows()
    {
        Build(BuildTarget.StandaloneWindows64, "Build/Windows/Jingshi.exe");
    }

    static void Build(BuildTarget target, string path)
    {
        PlayerSettings.productName="Jingshi";
        PlayerSettings.companyName="BNU Parallel";
        PlayerSettings.defaultScreenWidth=1280;
        PlayerSettings.defaultScreenHeight=720;
        PlayerSettings.fullScreenMode=UnityEngine.FullScreenMode.Windowed;
        var report = BuildPipeline.BuildPlayer(new[] { "Assets/Scenes/Jingshi.unity" },
            path, target, BuildOptions.None);
        if (report.summary.result != BuildResult.Succeeded)
            throw new Exception(report.summary.result.ToString());
    }
}
