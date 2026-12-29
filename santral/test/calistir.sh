#!/bin/bash
# Unity'nin kendi derleyicisi ve kutuphaneleriyle: 1) butun oyun kodu derlenir 2) dovus ve carpisma sinanir.  UNITY=<Editor/Data kopyasi>
set -e; K=$(cd "$(dirname "$0")/.." && pwd); U=${UNITY:?}; O=${CIKIS:-/tmp/santral-test}; mkdir -p "$O"; DN="$U/NetCoreRuntime/dotnet"; CSC="$DN exec $U/DotNetSdkRoslyn/csc.dll"
R=(); for d in "$U"/NetStandard/ref/2.1.0/*.dll; do R+=("-r:$d"); done; for d in "$U"/Managed/UnityEngine/UnityEngine*.dll; do R+=("-r:$d"); done
C="$K/Unity/Assets/Santral"; $CSC -nologo -nostdlib -langversion:9 -warnaserror- -nowarn:0649,0414,0169,1701,1702 -t:library -define:UNITY_6000,UNITY_WEBGL,UNITY_6000_3 -out:"$O/Oyun.dll" "${R[@]}" $(find "$C/Kod" -name '*.cs'); echo "oyun kodu derlendi"
if ls "$C"/Editor/*.cs >/dev/null 2>&1; then E=(); for d in "$U"/Managed/UnityEngine/UnityEditor*.dll; do E+=("-r:$d"); done; $CSC -nologo -nostdlib -langversion:9 -nowarn:1701,1702 -t:library -define:UNITY_EDITOR,UNITY_WEBGL -out:"$O/Editor.dll" "${R[@]}" "${E[@]}" -r:"$O/Oyun.dll" "$C"/Editor/*.cs; echo "editor kodu derlendi"; fi
V=$(ls "$U/NetCoreRuntime/shared/Microsoft.NETCore.App" | tail -1); F=(); for d in "$U/NetCoreRuntime/shared/Microsoft.NETCore.App/$V"/{System*,Microsoft*,mscorlib,netstandard}*.dll; do case "$d" in *.Native.dll) ;; *) F+=("-r:$d");; esac; done
for T in Dovus Bastan; do $CSC -nologo -nostdlib -langversion:latest -nowarn:1701,1702,0169,0414 -t:exe -out:"$O/$T.dll" "${F[@]}" -r:"$U/Managed/UnityEngine/UnityEngine.CoreModule.dll" "$K/test/$T.cs" "$C"/Kod/Cekirdek/*.cs; echo "{\"runtimeOptions\":{\"framework\":{\"name\":\"Microsoft.NETCore.App\",\"version\":\"$V\"}}}" > "$O/$T.runtimeconfig.json"; done
cp "$U"/Managed/UnityEngine/UnityEngine.{CoreModule,SharedInternalsModule}.dll "$O/"; B="${BOLUM:-$C/Resources/bolum.json}"
if [ -n "$KARE" ]; then $DN exec "$O/Bastan.dll" "$B" "$C/Resources/Ses" "$KARE" ${TOHUM:-1} ${ARA:-1}; exit; fi
$DN exec "$O/Dovus.dll" "$B" > "$O/dovus.txt" & P=$!; R1=0; $DN exec "$O/Bastan.dll" "$B" "$C/Resources/Ses" || R1=1; R2=0; wait $P || R2=1; grep -v ^tamam "$O/dovus.txt"; exit $((R1+R2))
