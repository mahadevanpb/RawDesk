const { app, BrowserWindow, ipcMain, dialog, shell, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

// Hardware acceleration & GPU performance switches for ultra-smooth rendering & 120Hz display sync
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-accelerated-2d-canvas');
app.commandLine.appendSwitch('disable-software-rasterizer');

// Single-instance lock prevents duplicate heavy processes from competing for system resources
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}

let mainWindow;

function getAppIcon() {
  const possiblePaths = [
    path.join(__dirname, 'public', 'icon.ico'),
    path.join(__dirname, 'public', 'icon.png'),
    path.join(process.resourcesPath, 'public', 'icon.ico'),
    path.join(process.resourcesPath, 'public', 'icon.png'),
    path.join(__dirname, 'dist', 'icon.ico'),
    path.join(__dirname, 'dist', 'icon.png')
  ];

  for (const iconPath of possiblePaths) {
    if (fs.existsSync(iconPath)) {
      return nativeImage.createFromPath(iconPath);
    }
  }
  return null;
}

function createWindow() {
  const icon = getAppIcon();
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 920,
    minWidth: 1000,
    minHeight: 700,
    title: "Desk — Personal Dashboard",
    icon: icon || path.join(__dirname, 'public', 'icon.ico'),
    backgroundColor: '#f5f5f7',
    show: false, // Prevents blank/white window flashing on startup; displays instantly when ready
    autoHideMenuBar: true,
    frame: false,
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'electron-preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false, // allow local file protocol access for photos
      backgroundThrottling: false, // ensures smooth background playback and timers
      spellcheck: false // saves CPU and memory
    }
  });

  if (icon) {
    mainWindow.setIcon(icon);
  }

  // Smooth, instant window reveal once initial DOM & layout are painted
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.on('maximize', () => {
    mainWindow.webContents.send('window-maximized-state', true);
  });
  mainWindow.on('unmaximize', () => {
    mainWindow.webContents.send('window-maximized-state', false);
  });

  if (app.isPackaged || process.env.NODE_ENV === 'production') {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  } else {
    mainWindow.loadURL('http://localhost:5173').catch(() => {
      mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.rawdesk.desktop');
  }
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// Window Control IPC Handlers
ipcMain.handle('window-minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('window-maximize-toggle', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
      return false;
    } else {
      mainWindow.maximize();
      return true;
    }
  }
  return false;
});

ipcMain.handle('window-close', () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.handle('window-is-maximized', () => {
  return mainWindow ? mainWindow.isMaximized() : false;
});

ipcMain.handle('window-set-fullscreen', (event, flag) => {
  if (mainWindow) {
    const target = typeof flag === 'boolean' ? flag : !mainWindow.isFullScreen();
    mainWindow.setFullScreen(target);
    return target;
  }
  return false;
});

ipcMain.handle('window-is-fullscreen', () => {
  return mainWindow ? mainWindow.isFullScreen() : false;
});

// IPC Handler: Browse for an .exe file anywhere on the user's PC
ipcMain.handle('browse-exe-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Application Executable (.exe)',
    properties: ['openFile'],
    filters: [
      { name: 'Executable Applications', extensions: ['exe'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }

  const selectedPath = result.filePaths[0];
  const appName = path.basename(selectedPath, path.extname(selectedPath));
  return {
    canceled: false,
    name: appName,
    path: selectedPath
  };
});

// IPC Handler: Scan user's PC for installed applications (Start Menu, Program Files, Desktop)
ipcMain.handle('scan-installed-apps', async () => {
  try {
    const scanDirs = [
      path.join(process.env.PROGRAMDATA || 'C:\\ProgramData', 'Microsoft\\Windows\\Start Menu\\Programs'),
      path.join(process.env.APPDATA || '', 'Microsoft\\Windows\\Start Menu\\Programs'),
      path.join(process.env.PUBLIC || 'C:\\Users\\Public', 'Desktop'),
      path.join(process.env.USERPROFILE || '', 'Desktop')
    ];

    const results = [];
    function walk(dir) {
      if (!fs.existsSync(dir)) return;
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(fullPath);
          } else if (entry.isFile()) {
            const ext = path.extname(entry.name).toLowerCase();
            if (ext === '.lnk' || ext === '.exe') {
              const base = path.basename(entry.name, ext);
              if (!/uninstall|remove|help|readme|documentation|license|install/i.test(base)) {
                results.push({
                  name: base,
                  path: fullPath,
                  type: ext === '.lnk' ? 'shortcut' : 'executable'
                });
              }
            }
          }
        }
      } catch {}
    }

    for (const d of scanDirs) {
      walk(d);
    }

    // Deduplicate by lowercase application name
    const appMap = new Map();
    for (const item of results) {
      const key = item.name.trim().toLowerCase();
      if (!appMap.has(key)) {
        appMap.set(key, item);
      }
    }

    const sortedApps = Array.from(appMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    );

    return { success: true, apps: sortedApps };
  } catch (err) {
    console.error('Error scanning installed apps:', err);
    return { success: false, error: err.message, apps: [] };
  }
});

// IPC Handler: Select local directory for photos
ipcMain.handle('select-photo-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Select Photo Folder for Dashboard'
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true, images: [] };
  }

  const folderPath = result.filePaths[0];
  try {
    const files = fs.readdirSync(folderPath);
    const validExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp'];
    const imagePaths = files
      .filter(file => validExts.includes(path.extname(file).toLowerCase()))
      .map(file => `file://${path.join(folderPath, file).replace(/\\/g, '/')}`);

    return {
      canceled: false,
      folderPath,
      images: imagePaths
    };
  } catch (err) {
    console.error("Error reading folder images:", err);
    return { canceled: false, error: err.message, images: [] };
  }
});

// IPC Handler: System Media Key Controls via Windows user32 keybd_event
// Handles Play/Pause, Next Track, Previous Track, Mute, Volume Up/Down
ipcMain.handle('control-media-playback', async (event, action) => {
  if (process.platform === 'win32') {
    // Virtual key codes:
    // 0xB3 = 179 = Play/Pause
    // 0xB0 = 176 = Next Track
    // 0xB1 = 177 = Previous Track
    // 0xAF = 175 = Volume Up
    // 0xAE = 174 = Volume Down
    // 0xAD = 173 = Mute
    const keyMap = {
      'play-pause': 179,
      'next': 176,
      'prev': 177,
      'volume-up': 175,
      'volume-down': 174,
      'mute': 173
    };

    const vk = keyMap[action];
    if (vk) {
      const script = `
Add-Type -TypeDefinition @'
using System.Runtime.InteropServices;
public class WinKey {
    [DllImport("user32.dll")]
    public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, uint dwExtraInfo);
}
'@ -ErrorAction SilentlyContinue
[WinKey]::keybd_event(${vk}, 0, 0, 0)
[WinKey]::keybd_event(${vk}, 0, 2, 0)
`;
      const encoded = Buffer.from(script, 'utf16le').toString('base64');
      exec(`powershell -NoProfile -NonInteractive -EncodedCommand ${encoded}`, (err) => {
        if (err) console.error("Media key dispatch error:", err);
      });
      return { success: true, action };
    }
  }
  return { success: false, reason: 'Unsupported action or platform' };
});

// IPC Handler: Set system master volume (0 - 100) via PowerShell AudioEndpointVolume
ipcMain.handle('set-system-volume', async (event, volumePercent) => {
  if (process.platform === 'win32') {
    const vol = Math.max(0, Math.min(100, Math.round(volumePercent))) / 100.0;
    // PowerShell script using SndVol or AudioEndpointVolume to set master audio volume
    const psScript = `
      $def = @'
      using System.Runtime.InteropServices;
      [Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
      public interface IAudioEndpointVolume {
        int f(); int g(); int h(); int i();
        int SetMasterVolumeLevelScalar(float fLevel, System.Guid pguidEventContext);
        int j();
        int GetMasterVolumeLevelScalar(out float pfLevel);
      }
      [Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
      public interface IMMDevice {
        int Activate(ref System.Guid id, int clsCtx, int activationParams, out IAudioEndpointVolume aev);
      }
      [Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
      public interface IMMDeviceEnumerator {
        int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice endpoint);
      }
      [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] public class MMDevEnum {}
      public class Vol {
        public static void Set(float v) {
          var de = new MMDevEnum() as IMMDeviceEnumerator;
          IMMDevice ep;
          de.GetDefaultAudioEndpoint(0, 1, out ep);
          var iid = typeof(IAudioEndpointVolume).GUID;
          IAudioEndpointVolume aev;
          ep.Activate(ref iid, 1, 0, out aev);
          aev.SetMasterVolumeLevelScalar(v, System.Guid.Empty);
        }
      }
'@
      try {
        Add-Type -TypeDefinition $def -ErrorAction SilentlyContinue
        [Vol]::Set(${vol})
      } catch {}
    `;
    const encoded = Buffer.from(psScript, 'utf16le').toString('base64');
    exec(`powershell -NoProfile -NonInteractive -EncodedCommand ${encoded}`, (err) => {
      if (err) console.error("Volume adjustment error:", err);
    });
    return { success: true, volume: volumePercent };
  }
  return { success: false, reason: 'Unsupported platform' };
});

// Helper for running embedded PowerShell scripts safely in both unpackaged and packaged (asar) modes
const MEDIA_PROBE_SCRIPT = `
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
Function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(1200) | Out-Null
    $netTask.Result
}
[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime] | Out-Null
$mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
if ($mgr) {
    $sessions = $mgr.GetSessions()
    $chosenSession = $null
    foreach ($s in $sessions) {
        $p = $s.GetPlaybackInfo()
        if ($p -and $p.PlaybackStatus.ToString() -eq 'Playing') {
            $chosenSession = $s
            break
        }
    }
    if (-not $chosenSession) {
        $chosenSession = $mgr.GetCurrentSession()
    }
    if (-not $chosenSession -and $sessions.Count -gt 0) {
        $chosenSession = $sessions[0]
    }
    if ($chosenSession) {
        $props = Await ($chosenSession.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
        $timeline = $chosenSession.GetTimelineProperties()
        $playback = $chosenSession.GetPlaybackInfo()
        
        $title = if ($props -and $props.Title) { $props.Title } else { '' }
        $artist = if ($props -and $props.Artist) { $props.Artist } else { '' }
        $app = if ($chosenSession.SourceAppUserModelId) { $chosenSession.SourceAppUserModelId } else { 'Media' }
        $status = if ($playback) { $playback.PlaybackStatus.ToString() } else { 'Unknown' }
        $pos = if ($timeline) { [Math]::Round($timeline.Position.TotalSeconds, 1) } else { 0 }
        $dur = if ($timeline) { [Math]::Round($timeline.EndTime.TotalSeconds, 1) } else { 0 }
        
        $obj = @{
            hasMedia = [bool]($title.Length -gt 0 -or $status -eq 'Playing')
            title = $title
            artist = $artist
            sourceApp = $app
            status = $status
            position = $pos
            duration = $dur
        }
        Write-Output ('JSON:' + ($obj | ConvertTo-Json -Compress))
    } else {
        Write-Output 'JSON:{"hasMedia":false}'
    }
} else {
    Write-Output 'JSON:{"hasMedia":false}'
}
`;
const ENCODED_MEDIA_PROBE = Buffer.from(MEDIA_PROBE_SCRIPT, 'utf16le').toString('base64');

// State cache & mutex for system media queries to eliminate CPU spikes and avoid overlapping PowerShell processes
let cachedMediaInfo = { hasMedia: false };
let lastMediaCheckTime = 0;
let isMediaProbeActive = false;

// IPC Handler: Query current playing song & timeline from Windows System Media Transport Controls
ipcMain.handle('get-media-info', async () => {
  if (process.platform === 'win32') {
    const now = Date.now();
    // Return cached info if queried within last 2000ms or if a probe is already actively running
    if (now - lastMediaCheckTime < 2000 || isMediaProbeActive) {
      return cachedMediaInfo;
    }

    isMediaProbeActive = true;
    lastMediaCheckTime = now;

    return new Promise((resolve) => {
      exec(`powershell -NoProfile -NonInteractive -EncodedCommand ${ENCODED_MEDIA_PROBE}`, { timeout: 2200 }, (err, stdout) => {
        isMediaProbeActive = false;
        if (err || !stdout) {
          resolve(cachedMediaInfo);
          return;
        }
        const jsonMatch = stdout.match(/JSON:(\{.*\})/);
        if (jsonMatch && jsonMatch[1]) {
          try {
            const data = JSON.parse(jsonMatch[1]);
            cachedMediaInfo = data;
            resolve(data);
          } catch {
            resolve(cachedMediaInfo);
          }
        } else {
          resolve(cachedMediaInfo);
        }
      });
    });
  }
  return { hasMedia: false };
});

// IPC Handler: Seek playback position in seconds
ipcMain.handle('seek-media', async (event, seconds) => {
  if (process.platform === 'win32') {
    const seekScript = `
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
Function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(1200) | Out-Null
    $netTask.Result
}
[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime] | Out-Null
$mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
if ($mgr) {
    $session = $mgr.GetCurrentSession()
    if ($session) {
        $ticks = [long](${Number(seconds)} * 10000000)
        $seekOp = $session.TryChangePlaybackPositionAsync($ticks)
        $seekRes = Await $seekOp ([bool])
        Write-Output ('JSON:{"seekSuccess":' + $($seekRes.ToString().ToLower()) + '}')
        exit 0
    }
}
Write-Output 'JSON:{"seekSuccess":false}'
`;
    const encodedSeek = Buffer.from(seekScript, 'utf16le').toString('base64');
    return new Promise((resolve) => {
      exec(`powershell -NoProfile -NonInteractive -EncodedCommand ${encodedSeek}`, (err, stdout) => {
        if (err || !stdout) {
          resolve({ success: false });
          return;
        }
        const jsonMatch = stdout.match(/JSON:(\{.*\})/);
        if (jsonMatch && jsonMatch[1]) {
          try {
            const data = JSON.parse(jsonMatch[1]);
            resolve(data);
          } catch {
            resolve({ success: false });
          }
        } else {
          resolve({ success: false });
        }
      });
    });
  }
  return { success: false };
});

// IPC Handler: Launch desktop applications by app protocol, executable path, or shell link
ipcMain.handle('launch-app', async (event, { protocol, command, path: targetPath, fallbackUrl }) => {
  if (process.platform === 'win32') {
    // 1. If explicit file path is provided (e.g. .exe or .lnk chosen from scan or file picker)
    if (targetPath) {
      try {
        const err = await shell.openPath(targetPath);
        if (!err) {
          return { success: true, launched: 'path' };
        }
      } catch {}

      // Fallback to start command for path
      return new Promise((resolve) => {
        exec(`start "" "${targetPath}"`, (err) => {
          if (!err) {
            resolve({ success: true, launched: 'exec-path' });
          } else if (fallbackUrl) {
            shell.openExternal(fallbackUrl);
            resolve({ success: true, launched: 'fallback-url' });
          } else {
            resolve({ success: false, error: err?.message });
          }
        });
      });
    }

    // 2. Try launching protocol if given (e.g. notion://, figma://, vscode://)
    if (protocol) {
      try {
        await shell.openExternal(protocol);
        return { success: true, launched: 'protocol' };
      } catch {}
    }

    // 3. Try launching executable / command if specified
    if (command) {
      return new Promise((resolve) => {
        exec(`start "" ${command}`, async (err) => {
          if (!err) {
            resolve({ success: true, launched: 'command' });
          } else if (fallbackUrl) {
            await shell.openExternal(fallbackUrl);
            resolve({ success: true, launched: 'fallback-url' });
          } else {
            resolve({ success: false, error: err.message });
          }
        });
      });
    }
  }

  // Fallback to web browser URL
  if (fallbackUrl) {
    await shell.openExternal(fallbackUrl);
    return { success: true, launched: 'url' };
  }
  return { success: false, error: 'No launch target specified' };
});

// IPC Handler: Open external links safely via default browser or desktop app
ipcMain.handle('open-url', async (event, url) => {
  if (url) {
    try {
      await shell.openExternal(url);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
  return { success: false, error: 'Empty URL' };
});
