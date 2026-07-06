import React, { createContext, useContext, useMemo } from "react";
import { gql, useQuery } from "@apollo/client";
import { useAuth } from "@/context/auth";

/** Documento subido por el profesional (para verificación). */
export interface UserDoc {
  uuid: string;
  documentType: string;
  fileUrl: string;
  createdAt: string;
}

interface ProfessionalContextProps {
  /** Suscripción activa (ACTIVE o TRIALING). */
  hasActiveSubscription: boolean;
  /** Documentos del profesional. */
  userDocs: UserDoc[];
  refetchDocs: () => Promise<void>;
}

const ACTIVE_SUB = new Set(["ACTIVE", "TRIALING"]);

const MY_DOCUMENTS = gql`
  query MyDocuments {
    myDocuments {
      uuid
      documentType
      fileUrl
      createdAt
    }
  }
`;

const ProfessionalContext = createContext({} as ProfessionalContextProps);

/** Estado transversal del profesional (suscripción, documentos). */
export const useProfessional = (): ProfessionalContextProps =>
  useContext(ProfessionalContext);

/**
 * Provider del área profesional. Se monta en `app/professional/_layout` para que
 * su data solo cargue dentro de esa sección. Los datos de servidor por pantalla
 * (servicios, reservas) siguen viviendo en Apollo, no acá.
 */
const ProfessionalProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();

  const { data, refetch } = useQuery(MY_DOCUMENTS, {
    fetchPolicy: "cache-and-network",
  });
  const userDocs: UserDoc[] = data?.myDocuments ?? [];
  const refetchDocs = async () => {
    await refetch();
  };

  const hasActiveSubscription = useMemo(
    () =>
      user?.subscription?.status
        ? ACTIVE_SUB.has(user.subscription.status)
        : false,
    [user],
  );

  const value = useMemo(
    () => ({ hasActiveSubscription, userDocs, refetchDocs }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hasActiveSubscription, userDocs],
  );

  return (
    <ProfessionalContext.Provider value={value}>
      {children}
    </ProfessionalContext.Provider>
  );
};

export default ProfessionalProvider;
