import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const apiUrl = loadEnv(mode, process.cwd()).VITE_API_URL?.trim();
  if (command === "build" && apiUrl && apiUrl !== "/api") {
    const url = URL.parse(apiUrl);
    if (!url || url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
      throw new Error("VITE_API_URL harus berupa URL HTTPS atau /api.");
    }
  }
  return { plugins: [react(), tailwindcss()] };
});
