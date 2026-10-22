import React from "react";
import { useAuth } from "@/context/auth";

export interface ClientLocation {
  latitude: number;
  longitude: number;
}

interface ClientContextProps {
  /** Ubicación elegida para buscar cerca (o la del perfil por defecto). */
  location: ClientLocation | null;
  setLocation: (loc: ClientLocation | null) => void;
}

const ClientContext = React.createContext({} as ClientContextProps);

/** Estado transversal del cliente (selecciones de UI, no data de servidor). */
export const useClient = (): ClientContextProps => React.useContext(ClientContext);

/**
 * Provider del área cliente. Se monta en `app/client/_layout`. Arranca mínimo:
 * mantiene la ubicación de búsqueda (sembrada desde el perfil) que Explorar podrá
 * usar para orden por cercanía. Las listas (servicios, reservas) siguen en Apollo.
 */
const ClientProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [override, setOverride] = React.useState<ClientLocation | null>(null);
  // Primitivos: depender de `user` re-calcularía en cada refetch de `me`.
  const profileLatitude = user?.latitude;
  const profileLongitude = user?.longitude;

  const location = React.useMemo<ClientLocation | null>(() => {
    if (override) return override;
    if (profileLatitude != null && profileLongitude != null) {
      return { latitude: profileLatitude, longitude: profileLongitude };
    }
    return null;
  }, [override, profileLatitude, profileLongitude]);

  const value = React.useMemo(
    () => ({ location, setLocation: setOverride }),
    [location],
  );

  return (
    <ClientContext.Provider value={value}>{children}</ClientContext.Provider>
  );
};

export default ClientProvider;
