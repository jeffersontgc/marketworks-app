import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { gql, useMutation, useQuery } from "@apollo/client";
import { useRouter } from "expo-router";
import { getToken, setToken, clearToken } from "@/lib/auth-token";
import { setOnUnauthenticated } from "@/lib/apollo";
import { UserRole } from "@/graphql/enums";
import { friendlyError } from "@/lib/errors";
import { LOGIN_WITH_GOOGLE } from "@/utils/querys";
import type { AuthPayload, LoginInput, RegisterInput, User } from "@/graphql/types";

interface AuthResult {
  error: boolean;
  message?: string;
}

interface AuthContextProps {
  user: User | null;
  loading: boolean;
  signIn: (input: LoginInput) => Promise<AuthResult>;
  /** Inicia sesión con un idToken de Google (expo-auth-session). */
  signInWithGoogle: (idToken: string) => Promise<AuthResult>;
  signUpClient: (input: RegisterInput) => Promise<AuthResult>;
  signUpProfessional: (input: RegisterInput) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  /** Re-consulta `me` y actualiza el usuario en memoria. */
  updateSession: () => Promise<void>;
}

const AUTH_USER_FIELDS = `
  accessToken
  user { uuid email firstname lastname role { uuid value name status } }
`;

const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) { ${AUTH_USER_FIELDS} }
  }
`;
const REGISTER_CLIENT_MUTATION = gql`
  mutation RegisterClient($input: RegisterInput!) {
    registerClient(input: $input) { ${AUTH_USER_FIELDS} }
  }
`;
const REGISTER_PROFESSIONAL_MUTATION = gql`
  mutation RegisterProfessional($input: RegisterInput!) {
    registerProfessional(input: $input) { ${AUTH_USER_FIELDS} }
  }
`;
const LOGOUT_MUTATION = gql`
  mutation Logout {
    logout { status message }
  }
`;
const ME_QUERY = gql`
  query Me {
    me {
      uuid firstname lastname email phone description
      latitude longitude pictureProfile isVerified verificationStatus
      unreadNotifications unreadMessages handlesEmergencies isBilingual languages
      rating reviewsCount
      role { uuid value name status }
      workType { uuid name }
      city { uuid name }
      municipality { uuid name }
      subscription { uuid status currentPeriodEnd cancelAtPeriodEnd }
    }
  }
`;

const AuthContext = createContext({} as AuthContextProps);
export const useAuth = (): AuthContextProps => useContext(AuthContext);

const dashboardFor = (role?: string | null) =>
  role === UserRole.Professional
    ? "/professional/dashboard"
    : "/client/dashboard";

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // null = aún no sabemos si hay token; true/false = resuelto.
  const [hasToken, setHasToken] = useState<boolean | null>(null);

  const [loginMutation] = useMutation(LOGIN_MUTATION);
  const [registerClientMutation] = useMutation(REGISTER_CLIENT_MUTATION);
  const [registerProfessionalMutation] = useMutation(
    REGISTER_PROFESSIONAL_MUTATION,
  );
  const [logoutMutation] = useMutation(LOGOUT_MUTATION);
  const [googleMutation] = useMutation(LOGIN_WITH_GOOGLE);

  const { data, error, refetch } = useQuery(ME_QUERY, {
    skip: !hasToken,
    fetchPolicy: "network-only",
  });

  // Al montar: ¿hay token guardado?
  useEffect(() => {
    getToken().then((t) => setHasToken(!!t));
  }, []);

  // Estado derivado de ME (o ausencia de token) → resuelve loading.
  // En error (red o sesión inválida) resolvemos igual para no colgar el splash;
  // el errorLink maneja el redirect en UNAUTHENTICATED.
  useEffect(() => {
    if (hasToken === false) {
      setUser(null);
      setLoading(false);
    } else if (data?.me) {
      setUser(data.me as User);
      setLoading(false);
    } else if (error) {
      setLoading(false);
    }
  }, [hasToken, data, error]);

  // Sesión expirada (UNAUTHENTICATED desde el errorLink).
  useEffect(() => {
    setOnUnauthenticated(() => {
      setUser(null);
      setHasToken(false);
      router.replace("/login");
    });
    return () => setOnUnauthenticated(null);
  }, [router]);

  const finishAuth = async (
    payload: AuthPayload | null | undefined,
  ): Promise<AuthResult> => {
    if (!payload?.accessToken) {
      return { error: true, message: "No se recibió token del servidor" };
    }
    await setToken(payload.accessToken);
    setUser(payload.user);
    setHasToken(true);
    router.replace(dashboardFor(payload.user.role?.value) as never);
    return { error: false };
  };

  const signIn = async (input: LoginInput): Promise<AuthResult> => {
    try {
      const res = await loginMutation({ variables: { input } });
      return finishAuth(res.data?.login);
    } catch (err: any) {
      return {
        error: true,
        message: friendlyError(err, "No se pudo iniciar sesión. Intente de nuevo."),
      };
    }
  };

  const signInWithGoogle = async (idToken: string): Promise<AuthResult> => {
    try {
      const res = await googleMutation({ variables: { idToken } });
      return finishAuth(res.data?.loginWithGoogle);
    } catch (err: any) {
      return {
        error: true,
        message: friendlyError(err, "No se pudo entrar con Google. Intente de nuevo."),
      };
    }
  };

  const signUpClient = async (input: RegisterInput): Promise<AuthResult> => {
    try {
      const res = await registerClientMutation({ variables: { input } });
      return finishAuth(res.data?.registerClient);
    } catch (err: any) {
      return {
        error: true,
        message: friendlyError(err, "No se pudo crear la cuenta. Intente de nuevo."),
      };
    }
  };

  const signUpProfessional = async (
    input: RegisterInput,
  ): Promise<AuthResult> => {
    try {
      const res = await registerProfessionalMutation({ variables: { input } });
      return finishAuth(res.data?.registerProfessional);
    } catch (err: any) {
      return {
        error: true,
        message: friendlyError(err, "No se pudo crear la cuenta. Intente de nuevo."),
      };
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      await logoutMutation();
    } catch {
      // si el backend falla, igual cerramos sesión localmente
    }
    await clearToken();
    setUser(null);
    setHasToken(false);
    router.replace("/login");
  };

  const updateSession = async (): Promise<void> => {
    if (await getToken()) {
      const { data: refetched } = await refetch();
      if (refetched?.me) setUser(refetched.me as User);
    }
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signInWithGoogle,
      signUpClient,
      signUpProfessional,
      signOut,
      updateSession,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
