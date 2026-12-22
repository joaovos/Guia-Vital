import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { handleChatRequest } from "./server/chat-api.ts";

function guiaChatApi() {
  return {
    name: "guiavital-chat-api",
    configureServer(server: { middlewares: { use: (path: string, handler: (request: any, response: any) => void) => void } }) {
      server.middlewares.use("/api/chat", (request, response) => {
        void handleChatRequest(request, response);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), guiaChatApi()],
});
