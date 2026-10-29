import React from "react";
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
      rating reviewsCount createdAt
      role { uuid value name status }
      workType { uuid name }
      city { uuid name }
      municipality { uuid name }
      subscription { uuid status currentPeriodEnd cancelAtPeriodEnd }
    }
  }
`;

const AuthContext = React.createContext({} as AuthContextProps);
export const useAuth = (): AuthContextProps => React.useContext(AuthContext);

const dashboardFor = (role?: string | null) =>
  role === UserRole.Professional
    ? "/professional/dashboard"
    : "/client/dashboard";

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  // Usuario devuelto por login/registro: se muestra mientras llega `me`.
  const [sessionUser, setSessionUser] = React.useState<User | null>(null);
  // null = aún no sabemos si hay token; true/false = resuelto.
  const [hasToken, setHasToken] = React.useState<boolean | null>(null);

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

  // Al montar: ¿hay token guardado? (se ignora si el provider se desmontó)
  React.useEffect(() => {
    let isMounted = true;
    getToken().then((token) => {
      if (isMounted) setHasToken(!!token);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Sesión expirada (UNAUTHENTICATED desde el errorLink).
  React.useEffect(() => {
    setOnUnauthenticated(() => {
      setSessionUser(null);
      setHasToken(false);
      router.replace("/login");
    });
    return () => setOnUnauthenticated(null);
  }, [router]);

  // Derivados (sin copiarlos a estado con un efecto): sin token no hay usuario;
  // con token, manda `me` y, mientras llega, el usuario del login. En error de
  // `me` se deja de cargar igual para no colgar el splash (el errorLink
  // redirige si fue UNAUTHENTICATED).
  const me = (data?.me as User | undefined) ?? null;
  const user = hasToken === false ? null : (me ?? sessionUser);
  const loading = hasToken === null || (hasToken && !user && !error);

  const finishAuth = React.useCallback(
    async (payload: AuthPayload | null | undefined): Promise<AuthResult> => {
      if (!payload?.accessToken) {
        return { error: true, message: "No se recibió token del servidor" };
      }
      await setToken(payload.accessToken);
      setSessionUser(payload.user);
      setHasToken(true);
      router.replace(dashboardFor(payload.user.role?.value) as never);
      return { error: false };
    },
    [router],
  );

  const signIn = React.useCallback(
    async (input: LoginInput): Promise<AuthResult> => {
      try {
        const res = await loginMutation({ variables: { input } });
        return finishAuth(res.data?.login);
      } catch (err) {
        return {
          error: true,
          message: friendlyError(err, "No se pudo iniciar sesión. Intente de nuevo."),
        };
      }
    },
    [loginMutation, finishAuth],
  );

  const signInWithGoogle = React.useCallback(
    async (idToken: string): Promise<AuthResult> => {
      try {
        const res = await googleMutation({ variables: { idToken } });
        return finishAuth(res.data?.loginWithGoogle);
      } catch (err) {
        return {
          error: true,
          message: friendlyError(err, "No se pudo entrar con Google. Intente de nuevo."),
        };
      }
    },
    [googleMutation, finishAuth],
  );

  const signUpClient = React.useCallback(
    async (input: RegisterInput): Promise<AuthResult> => {
      try {
        const res = await registerClientMutation({ variables: { input } });
        return finishAuth(res.data?.registerClient);
      } catch (err) {
        return {
          error: true,
          message: friendlyError(err, "No se pudo crear la cuenta. Intente de nuevo."),
        };
      }
    },
    [registerClientMutation, finishAuth],
  );

  const signUpProfessional = React.useCallback(
    async (input: RegisterInput): Promise<AuthResult> => {
      try {
        const res = await registerProfessionalMutation({ variables: { input } });
        return finishAuth(res.data?.registerProfessional);
      } catch (err) {
        return {
          error: true,
          message: friendlyError(err, "No se pudo crear la cuenta. Intente de nuevo."),
        };
      }
    },
    [registerProfessionalMutation, finishAuth],
  );

  const signOut = React.useCallback(async (): Promise<void> => {
    try {
      await logoutMutation();
    } catch {
      // si el backend falla, igual cerramos sesión localmente
    }
    await clearToken();
    setSessionUser(null);
    setHasToken(false);
    router.replace("/login");
  }, [logoutMutation, router]);

  // Re-consulta `me`: el usuario expuesto se actualiza solo (es derivado).
  const updateSession = React.useCallback(async (): Promise<void> => {
    if (await getToken()) await refetch();
  }, [refetch]);

  const value = React.useMemo(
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
    [
      user,
      loading,
      signIn,
      signInWithGoogle,
      signUpClient,
      signUpProfessional,
      signOut,
      updateSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
