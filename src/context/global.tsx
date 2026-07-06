import React, { createContext, useContext, useMemo } from "react";
import { useAuth } from "@/context/auth";

interface GlobalContextProps {
  /** Notificaciones sin leer (para el badge del header). */
  unreadNotifications: number;
  /** Mensajes sin leer (para el badge del header). */
  unreadMessages: number;
  /** Ganancias cobradas del mes en curso (profesional) — badge del header. */
  earningsThisMonth: number;
  /** Refresca la sesión (`me`) para actualizar contadores/estado. */
  refreshSession: () => Promise<void>;
}

const GlobalContext = createContext({} as GlobalContextProps);

/** Estado de UI transversal a ambos roles (header, contadores). */
export const useGlobal = (): GlobalContextProps => useContext(GlobalContext);

/**
 * Provider global (raíz, bajo Auth). Expone señales de UI compartidas por ambos
 * roles. Arranca mínimo (lo que necesita el header) y crece según haga falta
 * (toasts, conectividad, etc.). No guarda data de servidor cruda.
 */
const GlobalProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, updateSession } = useAuth();

  const value = useMemo(
    () => ({
      unreadNotifications: user?.unreadNotifications ?? 0,
      unreadMessages: user?.unreadMessages ?? 0,
      earningsThisMonth: user?.earningsThisMonth ?? 0,
      refreshSession: updateSession,
    }),
    [
      user?.unreadNotifications,
      user?.unreadMessages,
      user?.earningsThisMonth,
      updateSession,
    ],
  );

  return (
    <GlobalContext.Provider value={value}>{children}</GlobalContext.Provider>
  );
};

export default GlobalProvider;
