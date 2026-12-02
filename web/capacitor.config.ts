import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.privateai.chat",
  appName: "Private AI",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
};

export default config;
