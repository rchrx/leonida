import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
const allowedHosts = [".preview.chatgpt.site"];
export default defineConfig({
  plugins: [react()],
  server: { allowedHosts, strictPort: true },
  preview: { allowedHosts },
  base: "/leonida/",
});
