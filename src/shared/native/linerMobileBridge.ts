import { Capacitor } from "@capacitor/core";
import { APP_VERSION } from "@/shared/config/version";

// The desktop renderer talks to Electron through window.linerElectron.
// On iOS the same renderer runs inside Capacitor's WKWebView with no Electron,
// so this module installs a small shim with the same shape. Features that make
// no sense on a phone (window buttons, tray, Discord RPC, auto-updater, OBS
// overlay, Touch Bar, downloads folder) are quiet no-ops. Features that already
// have a web fallback in the renderer (auth session in localStorage, covers,
// network probe, local/saved file libraries) are left out on purpose so the
// renderer keeps using its own fallback.

const noop = (): void => {};
const noopAsync = (): Promise<void> => Promise.resolve();
const falseAsync = (): Promise<boolean> => Promise.resolve(false);
const unsubscribe = (): (() => void) => () => {};

/** True when the page runs inside the Capacitor iOS shell. */
export function isMobileShell(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

// local layout preview: build with VITE_MOBILE_PREVIEW=1 and open /?ios=1
function isMobilePreview(): boolean {
  if (typeof window === "undefined") return false;
  if (!(import.meta.env.DEV || import.meta.env.VITE_MOBILE_PREVIEW === "1"))
    return false;
  return new URLSearchParams(window.location.search).has("ios");
}

export function installMobileBridge(): void {
  if (typeof window === "undefined") return;
  if (!isMobileShell() && !isMobilePreview()) return;

  document.documentElement.classList.add("ios-app");

  if (window.linerElectron) return;

  const bridge = {
    platform: "ios",
    isHyprland: false,
    minimize: noopAsync,
    toggleMaximize: noopAsync,
    toggleFullScreen: noopAsync,
    close: noopAsync,
    isMaximized: falseAsync,
    isFullScreen: falseAsync,
    getRememberWindowBounds: falseAsync,
    setRememberWindowBounds: falseAsync,
    onWindowStateChange: unsubscribe,
    onWindowRestored: unsubscribe,
    onWindowMinimized: unsubscribe,
    notePresence: noop,
    warmOverlay: noop,
    dragStart: noop,
    dragMove: noop,
    dragEnd: noop,
    setEdgeKey: noop,
    onDeeplink: unsubscribe,
    takeDeeplink: async () => null,
    openDownloads: falseAsync,
    openExportFolder: falseAsync,
    setAppIcon: noopAsync,
    getAppVersion: async () => `${APP_VERSION}-ios`,
    openCacheFolder: falseAsync,
    clearCoversCache: async () => true,
    clearAudioCache: async () => true,
    clearHttpCache: async () => true,
    checkForUpdates: async () => ({ available: false }),
    downloadUpdate: async () => ({
      success: false,
      error: "This build updates with the app installer.",
    }),
    quitAndInstall: falseAsync,
    onUpdateAvailable: unsubscribe,
    onUpdateDownloadProgress: unsubscribe,
    onUpdateDownloaded: unsubscribe,
    onUpdateError: unsubscribe,
    touchbarUpdateState: noop,
    onTouchBarAction: unsubscribe,
    sendTouchBarAction: noop,
    getTouchBarInitialState: async () => null,
    onTouchBarRequestSync: unsubscribe,
    overlayUpdateState: noop,
    overlayReady: noop,
    onOverlayAction: unsubscribe,
    sendOverlayAction: noop,
    toggleOverlay: falseAsync,
    isOverlayOpen: falseAsync,
    closeOverlay: noop,
    onOverlayState: unsubscribe,
    getOverlayInitialState: async () => null,
    updateOverlaySettings: noop,
    pauseOverlayShortcuts: noop,
    onOverlaySettingsChanged: unsubscribe,
    onOverlayVisibility: unsubscribe,
    setOverlayAuthenticated: noop,
    discordUpdateState: noop,
    discordUpdateSettings: noop,
    getDiscordStatus: async () => ({ connected: false }),
    pathForFile: () => "",
  };

  window.linerElectron = bridge as unknown as NonNullable<
    Window["linerElectron"]
  >;
}
