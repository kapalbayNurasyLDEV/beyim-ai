$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$root = Split-Path -Parent $PSScriptRoot
$directory = Join-Path $root 'public/audio'
New-Item -ItemType Directory -Path $directory -Force | Out-Null
$json = & node --input-type=module -e "import {libraries} from './skills.mjs'; console.log(JSON.stringify(libraries.listening.map(x=>x[3])))"
$passages = $json | ConvertFrom-Json
$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.Rate = -1
try {
  for ($i = 0; $i -lt $passages.Count; $i++) {
    $file = Join-Path $directory ('listening-' + ($i + 1) + '.wav')
    $voice.SetOutputToWaveFile($file)
    $voice.Speak($passages[$i])
    $voice.SetOutputToNull()
  }
} finally { $voice.Dispose() }
