import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "id.my.audira.qsh",
  appName: "AUDIRA QSH",
  webDir: "out",
  android: {
    allowMixedContent: false,
    backgroundColor: "#FAF7F0",
  },
  plugins: {
    SystemBars: {
      insetsHandling: "css",
      style: "LIGHT",
    },
    StatusBar: {
      style: "LIGHT",
      backgroundColor: "#FAF7F0",
    },
  },
};

export default config;
