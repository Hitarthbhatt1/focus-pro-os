import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Download,
  Smartphone,
  Monitor,
  Apple,
  CheckCircle2,
  X,
  Terminal,
  Copy,
  Check,
  Sparkles,
  Wifi,
  WifiOff,
  ShieldCheck,
  Laptop,
  ExternalLink
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

interface CrossPlatformAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CrossPlatformAppModal: React.FC<CrossPlatformAppModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, isWindows, isMac, isOnline, install } = usePWAInstall();
  const [selectedPlatform, setSelectedPlatform] = useState<'windows' | 'mac' | 'mobile'>(
    isMac ? 'mac' : isIOS || isAndroid ? 'mobile' : 'windows'
  );
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  if (!isOpen) return null;

  const appUrl = window.location.origin;

  const handleCopyCommand = (cmd: string, label: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCommand(label);
    toast.success(`Copied ${label} command to clipboard!`);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  const handleDownloadWindowsLauncher = () => {
    const batScript = `@echo off
title Focus Pro - Student Life OS (Windows Desktop App)
echo Launching Focus Pro Desktop Application...
where msedge >nul 2>nul
if %errorlevel%==0 (
  start "" msedge --app="${appUrl}" --window-size=1440,920
  exit
)
where chrome >nul 2>nul
if %errorlevel%==0 (
  start "" chrome --app="${appUrl}" --window-size=1440,920
  exit
)
start "" "${appUrl}"
`;
    const blob = new Blob([batScript], { type: 'application/x-bat' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'FocusPro-Windows-App.bat';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Downloaded FocusPro-Windows-App.bat! Double-click it on Windows to launch Focus Pro as a standalone PC app.');
  };

  const handleDownloadMacLauncher = () => {
    const macScript = `#!/bin/bash
# Focus Pro — macOS Standalone Desktop App Launcher
APP_URL="${appUrl}"
if [ -d "/Applications/Google Chrome.app" ]; then
  open -n -a "Google Chrome" --args --app="$APP_URL" --window-size=1440,920
elif [ -d "/Applications/Microsoft Edge.app" ]; then
  open -n -a "Microsoft Edge" --args --app="$APP_URL" --window-size=1440,920
else
  open "$APP_URL"
fi
`;
    const blob = new Blob([macScript], { type: 'text/x-shellscript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'FocusPro-macOS-App.command';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Downloaded FocusPro-macOS-App.command! Double-click it on macOS to open Focus Pro as a standalone Mac app.');
  };

  const handleTriggerNativePWAInstall = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        toast.success('Focus Pro installed as a native app!');
        onClose();
      }
    } else if (isInstalled) {
      toast.info('Focus Pro is already running in installed standalone app mode!');
    } else {
      toast.info('Use the 1-Click Standalone Launcher download below or your browser address bar Install icon.');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          className="w-full max-w-3xl rounded-3xl bg-card border border-border shadow-2xl overflow-hidden my-auto"
        >
          {/* Header */}
          <div className="p-6 border-b border-border bg-gradient-to-r from-emerald-500/10 via-indigo-500/5 to-transparent flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/25 shrink-0">
                <Download size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-extrabold tracking-tight">
                    Download Focus Pro for PC, Mac & Mobile
                  </h2>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                    Offline-Ready PWA + Electron
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Install directly on Windows (.exe), macOS (.dmg / App), Android, and iPhone/iPad with full offline sync
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto custom-scrollbar">
            {/* Instant Browser Native Install Banner */}
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="text-emerald-500 shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="text-sm font-extrabold">
                    {isInstalled
                      ? 'Focus Pro is Installed & Running in Standalone Mode'
                      : 'Instant 1-Click Native App Installation'}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isInstalled
                      ? 'Your tasks, notes, flashcards, and focus sessions work 100% offline.'
                      : 'Installs directly to your Desktop Start Menu / Applications Dock or Mobile Home Screen with zero setup.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 border',
                    isOnline
                      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                  )}
                >
                  {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
                  {isOnline ? 'Offline Cache Ready' : 'Offline Mode Active'}
                </span>

                {!isInstalled && (
                  <Button
                    onClick={handleTriggerNativePWAInstall}
                    className="h-9 px-4 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <Sparkles size={14} className="mr-1.5" />
                    {isInstallable ? 'Install Now' : 'Quick Install'}
                  </Button>
                )}
              </div>
            </div>

            {/* Platform Tabs */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedPlatform('windows')}
                className={cn(
                  'p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3',
                  selectedPlatform === 'windows'
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                    : 'bg-background/70 border-border hover:border-emerald-500/40'
                )}
              >
                <Monitor size={20} className="shrink-0" />
                <div>
                  <p className="text-xs font-extrabold">Windows PC</p>
                  <p className={cn('text-[10px]', selectedPlatform === 'windows' ? 'text-emerald-100' : 'text-muted-foreground')}>
                    .EXE Installer & App
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPlatform('mac')}
                className={cn(
                  'p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3',
                  selectedPlatform === 'mac'
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                    : 'bg-background/70 border-border hover:border-emerald-500/40'
                )}
              >
                <Laptop size={20} className="shrink-0" />
                <div>
                  <p className="text-xs font-extrabold">macOS (M1–M4 / Intel)</p>
                  <p className={cn('text-[10px]', selectedPlatform === 'mac' ? 'text-emerald-100' : 'text-muted-foreground')}>
                    .DMG & Dock App
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPlatform('mobile')}
                className={cn(
                  'p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3',
                  selectedPlatform === 'mobile'
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                    : 'bg-background/70 border-border hover:border-emerald-500/40'
                )}
              >
                <Smartphone size={20} className="shrink-0" />
                <div>
                  <p className="text-xs font-extrabold">Android & iOS</p>
                  <p className={cn('text-[10px]', selectedPlatform === 'mobile' ? 'text-emerald-100' : 'text-muted-foreground')}>
                    Mobile App & APK
                  </p>
                </div>
              </button>
            </div>

            {/* Platform Content */}
            {selectedPlatform === 'windows' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Option 1: Instant Standalone Windows Desktop App */}
                  <div className="p-5 rounded-2xl bg-background/70 border border-border flex flex-col justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                        Recommended · Instant PC App
                      </span>
                      <h3 className="text-base font-extrabold mt-2">
                        Windows Standalone Desktop Launcher
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        Downloads <code className="font-mono">FocusPro-Windows-App.bat</code> to launch Focus Pro in a dedicated frameless Windows desktop window (no browser tabs) with offline PWA caching.
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button
                        onClick={handleDownloadWindowsLauncher}
                        className="w-full h-10 rounded-xl font-extrabold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Download size={15} className="mr-1.5" />
                        Download Windows Launcher (.bat)
                      </Button>
                      {isInstallable && (
                        <Button
                          variant="outline"
                          onClick={handleTriggerNativePWAInstall}
                          className="w-full h-9 rounded-xl font-bold text-xs"
                        >
                          Or 1-Click Install to Windows Start Menu
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Option 2: Native Electron .EXE Installer Build */}
                  <div className="p-5 rounded-2xl bg-background/70 border border-border flex flex-col justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                        Electron Builder + CI · Native .EXE
                      </span>
                      <h3 className="text-base font-extrabold mt-2">
                        Build Standalone Windows <code className="font-mono">.exe</code> Installer
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        Includes <code className="font-mono">electron/main.cjs</code> (embedded local server), <code className="font-mono">electron-builder.json</code>, and <code className="font-mono">.github/workflows/build-desktop-mobile.yml</code> for automated NSIS Setup &amp; Portable <code className="font-mono">.exe</code> builds.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="p-2.5 rounded-xl bg-card border border-border font-mono text-[11px] flex items-center justify-between gap-2">
                        <span className="truncate">npm run desktop:win</span>
                        <button
                          type="button"
                          onClick={() => handleCopyCommand('npm run desktop:win', 'Windows .EXE build')}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground shrink-0"
                          title="Copy build command"
                        >
                          {copiedCommand === 'Windows .EXE build' ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                        </button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Outputs <code className="font-mono">release/Focus-Pro-*-x64-nsis.exe</code> &amp; portable <code className="font-mono">.exe</code>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedPlatform === 'mac' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Option 1: Instant macOS Dock Launcher */}
                  <div className="p-5 rounded-2xl bg-background/70 border border-border flex flex-col justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                        Recommended · macOS App
                      </span>
                      <h3 className="text-base font-extrabold mt-2">
                        macOS Standalone Dock Launcher
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        Downloads <code className="font-mono">FocusPro-macOS-App.command</code> to launch Focus Pro in its own dedicated macOS application window, or use Safari <strong>File → Add to Dock</strong>.
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button
                        onClick={handleDownloadMacLauncher}
                        className="w-full h-10 rounded-xl font-extrabold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Download size={15} className="mr-1.5" />
                        Download macOS App Launcher (.command)
                      </Button>
                      {isInstallable && (
                        <Button
                          variant="outline"
                          onClick={handleTriggerNativePWAInstall}
                          className="w-full h-9 rounded-xl font-bold text-xs"
                        >
                          Or 1-Click Install to macOS Applications
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Option 2: Native Electron .DMG Build */}
                  <div className="p-5 rounded-2xl bg-background/70 border border-border flex flex-col justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                        Apple Silicon M1–M4 &amp; Intel · .DMG
                      </span>
                      <h3 className="text-base font-extrabold mt-2">
                        Build Native macOS <code className="font-mono">.dmg</code> Package
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        Compiles a universal <code className="font-mono">.dmg</code> and <code className="font-mono">Focus Pro.app</code> with native macOS inset titlebar and <code className="font-mono">Cmd+Shift+F</code> shortcut locally or via GitHub Actions.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="p-2.5 rounded-xl bg-card border border-border font-mono text-[11px] flex items-center justify-between gap-2">
                        <span className="truncate">npm run desktop:mac</span>
                        <button
                          type="button"
                          onClick={() => handleCopyCommand('npm run desktop:mac', 'macOS .DMG build')}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground shrink-0"
                          title="Copy build command"
                        >
                          {copiedCommand === 'macOS .DMG build' ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                        </button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Outputs <code className="font-mono">release/Focus-Pro-macOS-*-universal.dmg</code>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedPlatform === 'mobile' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* iOS / iPhone & iPad */}
                <div className="p-5 rounded-2xl bg-background/70 border border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                      iPhone & iPad (iOS)
                    </span>
                    <Apple size={18} className="text-muted-foreground" />
                  </div>
                  <h3 className="text-base font-extrabold">Install on iOS Home Screen</h3>
                  <ol className="text-xs text-muted-foreground space-y-2 list-decimal list-inside leading-relaxed">
                    <li>Open Focus Pro in <strong>Safari</strong> on your iPhone or iPad.</li>
                    <li>Tap the <strong>Share</strong> icon in the bottom navigation bar.</li>
                    <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                    <li>Launch <strong>FocusPro</strong> full-screen with full offline storage.</li>
                  </ol>
                </div>

                {/* Android APK & Capacitor */}
                <div className="p-5 rounded-2xl bg-background/70 border border-border flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                        Android PWA & Native APK
                      </span>
                      <Smartphone size={18} className="text-muted-foreground" />
                    </div>
                    <h3 className="text-base font-extrabold mt-2">Install on Android / Build .APK</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      On Android Chrome, tap <strong>Install App</strong> above (or <strong>⋮ → Install app</strong>) for an instant native home screen app, or build an Android <code className="font-mono">.apk</code> via Capacitor (<code className="font-mono">capacitor.config.json</code> included):
                    </p>
                  </div>

                  <div className="space-y-2">
                    {isInstallable && (
                      <Button
                        onClick={handleTriggerNativePWAInstall}
                        className="w-full h-9 rounded-xl font-extrabold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        1-Click Install on Android
                      </Button>
                    )}
                    <div className="p-2.5 rounded-xl bg-card border border-border font-mono text-[11px] flex items-center justify-between gap-2">
                      <span className="truncate">npx cap add android && npm run mobile:sync</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyCommand(
                            'npm install @capacitor/core @capacitor/cli @capacitor/android && npx cap add android && npm run mobile:sync',
                            'Android APK build'
                          )
                        }
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground shrink-0"
                        title="Copy Capacitor Android command"
                      >
                        {copiedCommand === 'Android APK build' ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-border bg-muted/30 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CheckCircle2 size={15} className="text-emerald-500" />
              <span>All configurations (<code className="font-mono">electron/main.cjs</code>, <code className="font-mono">electron-builder.json</code>, <code className="font-mono">capacitor.config.json</code>, PWA Service Worker) are active.</span>
            </div>
            <Button variant="outline" size="sm" onClick={onClose} className="h-8 rounded-xl font-bold text-xs">
              Done
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
