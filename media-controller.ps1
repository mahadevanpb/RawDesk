param(
    [Parameter(Mandatory=$false)]
    [double]$SeekSeconds = -1
)

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
Function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(1500) | Out-Null
    $netTask.Result
}

[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime] | Out-Null
$asyncOp = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()
$mgr = Await $asyncOp ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])

if ($mgr) {
    $session = $mgr.GetCurrentSession()
    if ($session) {
        if ($SeekSeconds -ge 0) {
            # 1 tick = 100 nanoseconds, 10,000,000 ticks in 1 second
            $ticks = [long]($SeekSeconds * 10000000)
            $seekOp = $session.TryChangePlaybackPositionAsync($ticks)
            $seekRes = Await $seekOp ([bool])
            Write-Output ("JSON:{" + "`"seekSuccess`":$($seekRes.ToString().ToLower())" + "}")
            exit 0
        }

        $propsOp = $session.TryGetMediaPropertiesAsync()
        $props = Await $propsOp ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
        $timeline = $session.GetTimelineProperties()
        $playback = $session.GetPlaybackInfo()

        $title = if ($props -and $props.Title) { $props.Title.Replace('\','\\').Replace('"','\"') } else { "" }
        $artist = if ($props -and $props.Artist) { $props.Artist.Replace('\','\\').Replace('"','\"') } else { "" }
        $status = if ($playback) { $playback.PlaybackStatus.ToString() } else { "Unknown" }
        $pos = if ($timeline) { [Math]::Round($timeline.Position.TotalSeconds, 1) } else { 0 }
        $dur = if ($timeline) { [Math]::Round($timeline.EndTime.TotalSeconds, 1) } else { 0 }

        Write-Output ("JSON:{" + "`"hasMedia`":true,`"title`":`"$title`",`"artist`":`"$artist`",`"status`":`"$status`",`"position`":$pos,`"duration`":$dur" + "}")
    } else {
        Write-Output "JSON:{`"hasMedia`":false}"
    }
} else {
    Write-Output "JSON:{`"hasMedia`":false}"
}
