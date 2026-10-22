import { io, type Socket } from "socket.io-client";
import { getToken } from "@/lib/auth-token";
import { API_URL } from "@/lib/config";

/**
 * Socket del namespace de chat. El token se lee en cada (re)conexión: con un
 * objeto fijo, al reconectar se reenviaría el token viejo y el servidor lo
 * rechazaría.
 */
export const createChatSocket = (): Socket =>
  io(`${API_URL}/conversations`, {
    transports: ["websocket"],
    auth: (setAuth) => {
      void getToken().then((token) => setAuth({ token: token ?? "" }));
    },
  });
