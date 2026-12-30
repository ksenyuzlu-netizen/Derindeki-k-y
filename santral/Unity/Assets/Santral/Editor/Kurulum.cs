using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEngine;
using UnityEngine.Rendering;

namespace Santral.EditorAraclari
{
    /// <summary>Projeyi bulutta ilk açılışta doğru ayara getirir. Elle yapılacak bir şey yoktur.</summary>
    [InitializeOnLoad]
    public static class Kurulum
    {
        const string SAHNE = "Assets/Santral/Santral.unity";
        static Kurulum() { Ayarla(); }
        [MenuItem("Santral/Ayarları uygula")]
        public static void Ayarla()
        {
            PlayerSettings.companyName = "Santral"; PlayerSettings.productName = "Santral"; if (PlayerSettings.colorSpace != ColorSpace.Linear) PlayerSettings.colorSpace = ColorSpace.Linear;
            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.WebGL, false); PlayerSettings.SetGraphicsAPIs(BuildTarget.WebGL, new[] { GraphicsDeviceType.OpenGLES3 }); PlayerSettings.runInBackground = false; PlayerSettings.stripEngineCode = false; PlayerSettings.SetManagedStrippingLevel(NamedBuildTarget.WebGL, ManagedStrippingLevel.Low); PlayerSettings.gcIncremental = true; PlayerSettings.MTRendering = false; PlayerSettings.defaultWebScreenWidth = 1280; PlayerSettings.defaultWebScreenHeight = 592;
            PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Gzip; PlayerSettings.WebGL.decompressionFallback = true; PlayerSettings.WebGL.dataCaching = true; PlayerSettings.WebGL.exceptionSupport = WebGLExceptionSupport.FullWithoutStacktrace; PlayerSettings.WebGL.linkerTarget = WebGLLinkerTarget.Wasm; PlayerSettings.WebGL.nameFilesAsHashes = false; PlayerSettings.WebGL.threadsSupport = false; PlayerSettings.WebGL.powerPreference = WebGLPowerPreference.HighPerformance; PlayerSettings.WebGL.initialMemorySize = 96; PlayerSettings.WebGL.maximumMemorySize = 1024; PlayerSettings.WebGL.memoryGrowthMode = WebGLMemoryGrowthMode.Geometric; PlayerSettings.WebGL.showDiagnostics = false; PlayerSettings.WebGL.template = "PROJECT:Santral"; PlayerSettings.SplashScreen.showUnityLogo = false; PlayerSettings.SplashScreen.show = false;
            EditorUserBuildSettings.webGLBuildSubtarget = WebGLTextureSubtarget.ASTC; EskiGirdi(); GraphicsSettings.defaultRenderPipeline = null;
            if (File.Exists(SAHNE) && !EditorBuildSettings.scenes.Any(s => s.enabled && s.path == SAHNE)) EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(SAHNE, true) };
        }
        /// <summary>Dokunuş Input.touches ile okunuyor: eski girdi yolu açık olmalı.</summary>
        static void EskiGirdi()
        {
            var a = Resources.FindObjectsOfTypeAll<PlayerSettings>().FirstOrDefault(); if (a == null) return; var s = new SerializedObject(a); var p = s.FindProperty("activeInputHandler"); if (p != null && p.intValue != 0) { p.intValue = 0; s.ApplyModifiedPropertiesWithoutUndo(); }
        }
    }

    public class DerlemeOncesi : IPreprocessBuildWithReport
    {
        public int callbackOrder { get { return -100; } }
        public void OnPreprocessBuild(BuildReport r)
        {
            Kurulum.Ayarla(); foreach (var y in new[] { "bolum", "Model/yaratik", "Model/hareket", "Model/prob", "Doku/yaratik_r", "Doku/isik_ana", "Doku/arayuz", "Ses/ates1", "Model/izler", "Model/varil", "Doku/izler", "Ses/kap1", "Golgelendirici/Canli", "Golgelendirici/Cila", "Golgelendirici/Cikartma", "Golgelendirici/Avlu", "Golgelendirici/Gok", "Golgelendirici/Yagmur", "Model/disari", "Doku/pano_gok", "Ses/gok1" }) if (Resources.Load(y) == null) throw new BuildFailedException("Eksik kaynak: " + y);
            foreach (var g in AssetDatabase.FindAssets("t:Shader", new[] { "Assets/Santral" })) { var s = AssetDatabase.LoadAssetAtPath<Shader>(AssetDatabase.GUIDToAssetPath(g)); if (s != null && ShaderUtil.ShaderHasError(s)) throw new BuildFailedException("Golgelendirici hatasi: " + s.name); }
            foreach (var g in AssetDatabase.FindAssets("t:Texture2D", new[] { "Assets/Santral/Resources/Doku" })) { var i = AssetImporter.GetAtPath(AssetDatabase.GUIDToAssetPath(g)) as TextureImporter; if (i != null && i.sRGBTexture != Iceri.Srgb(i.assetPath)) i.SaveAndReimport(); }
        }
    }

    public class Iceri : AssetPostprocessor
    {
        public override uint GetVersion() { return 6; }
        static string Ad(string y) { return Path.GetFileNameWithoutExtension(y); }
        public static bool Srgb(string y) { string a = Ad(y); return a.EndsWith("_r") || a == "izler" || a == "arayuz" || a == "baslik"; }
        void OnPreprocessTexture()
        {
            if (!assetPath.Contains("/Santral/Resources/Doku/")) return; var i = (TextureImporter)assetImporter; string a = Ad(assetPath); bool isik = a.StartsWith("isik_"), pano = a.StartsWith("pano_"), ui = a == "arayuz" || a == "baslik", ham = isik || pano || ui || a == "gurultu" || a == "parcacik";
            i.textureType = TextureImporterType.Default; i.sRGBTexture = Srgb(assetPath); i.npotScale = TextureImporterNPOTScale.None; i.isReadable = false; i.mipmapEnabled = !isik && !ui; i.streamingMipmaps = false; i.filterMode = ham && !(a == "gurultu" || a == "parcacik") ? FilterMode.Bilinear : FilterMode.Trilinear; i.anisoLevel = ham ? 1 : 4; i.wrapMode = isik || ui || a == "izler" || a == "parcacik" ? TextureWrapMode.Clamp : TextureWrapMode.Repeat; i.alphaSource = ui || a == "izler" || a == "gurultu" || a == "parcacik" ? TextureImporterAlphaSource.FromInput : TextureImporterAlphaSource.None; i.alphaIsTransparency = ui; i.maxTextureSize = 2048;
            var p = i.GetPlatformTextureSettings("WebGL"); p.overridden = true; p.maxTextureSize = a.StartsWith("yaratik") || a.StartsWith("maske") || a.StartsWith("turbin") || a.StartsWith("el_") ? 2048 : a.EndsWith("_a") ? 512 : 1024; p.format = ham ? (isik || pano ? TextureImporterFormat.RGB24 : TextureImporterFormat.RGBA32) : a.EndsWith("_n") ? TextureImporterFormat.ASTC_6x6 : a == "izler" || a.StartsWith("yaratik") || a.StartsWith("maske") || a.StartsWith("turbin") || a.StartsWith("fener") || a.StartsWith("el_") || a.StartsWith("tabanca") ? TextureImporterFormat.ASTC_5x5 : TextureImporterFormat.ASTC_8x8; p.compressionQuality = 50; i.SetPlatformTextureSettings(p);
        }
        void OnPreprocessAudio()
        {
            if (!assetPath.Contains("/Santral/Resources/Ses/")) return; var i = (AudioImporter)assetImporter; string a = Ad(assetPath); i.forceToMono = !a.StartsWith("muzik"); i.loadInBackground = false; var s = i.defaultSampleSettings; s.loadType = AudioClipLoadType.DecompressOnLoad; s.compressionFormat = AudioCompressionFormat.AAC; s.quality = .55f; s.preloadAudioData = true; i.defaultSampleSettings = s; i.SetOverrideSampleSettings("WebGL", s);
        }
    }
}
