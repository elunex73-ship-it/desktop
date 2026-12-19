import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.venmoth.liner",
  appName: "Liner",
  webDir: "dist",
  ios: {
    // The page fills the screen; the layout handles the safe areas itself.
    contentInset: "never",
    limitsNavigationsToAppBoundDomains: false,
    backgroundColor: "#000000",
  },
  plugins: {
    // Native HTTP for cross-origin calls that the WKWebView would block:
    // YouTube / SoundCloud lookups, cover hosts and any API host without CORS.
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
