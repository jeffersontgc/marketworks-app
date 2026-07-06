import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { onError } from "@apollo/client/link/error";
import { getToken, clearToken } from "./auth-token";
import { GRAPHQL_URL } from "./config";

// Callback que el AuthProvider registra para reaccionar a sesión expirada.
let onUnauthenticated: (() => void) | null = null;
export const setOnUnauthenticated = (cb: (() => void) | null) => {
  onUnauthenticated = cb;
};

const httpLink = new HttpLink({ uri: GRAPHQL_URL });

const authLink = setContext(async (_, { headers }) => {
  const token = await getToken();
  return {
    headers: {
      ...headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  };
});

// v1: ante UNAUTHENTICATED cerramos sesión (sin refresh; ver TODO en auth-token).
const errorLink = onError(({ graphQLErrors }) => {
  const isAuthError = graphQLErrors?.some(
    (e) => e.extensions?.code === "UNAUTHENTICATED",
  );
  if (isAuthError) {
    void clearToken();
    onUnauthenticated?.();
  }
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});

export default apolloClient;
