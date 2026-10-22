# Capa de datos

## Apollo Client (`src/lib/apollo.ts`)

Cliente Apollo v3 (`@apollo/client ^3.14`), montado con `ApolloProvider` normal en el root layout (no hay SSR). Cadena de links: `errorLink → authLink → httpLink`.

- **`httpLink`**: apunta a `GRAPHQL_URL` (`EXPO_PUBLIC_GRAPHQL_URL` o `http://localhost:3000/graphql`).
- **`authLink`** (`setContext`, async): lee el token con `getToken()` de **`expo-secure-store`** y lo adjunta como `authorization: Bearer <token>`. **No usa cookies** (diferencia clave con la web).
- **`errorLink`** (`onError`): si algún `graphQLError.extensions.code === "UNAUTHENTICATED"`, llama `clearToken()` y dispara `onUnauthenticated()`. El `AuthProvider` registra ese callback con `setOnUnauthenticated(cb)` (borra la sesión y redirige a `/login`).
- **`cache`**: `InMemoryCache` por defecto.

> v1 **no refresca** el token: ante `UNAUTHENTICATED` cierra sesión. Ver el TODO de refresh en [`auth.md`](./auth.md).

> **Los contextos (`src/context/`) no guardan data de servidor cruda** (reservas, servicios, etc.): eso vive en la caché de Apollo. Los contextos solo exponen identidad (`auth`), señales de UI (`global`) y algún estado transversal derivado del perfil (`professional`: suscripción/documentos; `client`: ubicación). Ver [`architecture.md`](./architecture.md).

## Endpoints (`src/lib/config.ts`)

```ts
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";
export const GRAPHQL_URL = process.env.EXPO_PUBLIC_GRAPHQL_URL ?? `${API_URL}/graphql`;
```

`GRAPHQL_URL` se deriva de `API_URL` si no se define aparte. **Ojo:** en dispositivo/emulador `localhost` no apunta a tu PC — ver [`environment.md`](./environment.md).

## Operaciones GraphQL — `src/utils/querys.ts`

Documentos exportados en `UPPER_SNAKE_CASE`, agrupados por módulo con comentarios de sección. Son **los mismos documentos que la web** (reuso máximo):

- `// ─── Catálogos ───`: `WORKS`, `WORK_ATTRIBUTES`, `CITIES`, `MUNICIPALITIES`.
- `// ─── Servicios ───`: `MY_SERVICES`, `SERVICE_REVIEWS`, `EXPLORE_SERVICES`, `PROFESSIONAL_PROFILE`, `PROFESSIONAL_SERVICES`, `SERVICE_DETAIL`, `CONTACT_PROFESSIONAL`, `MY_COVERAGES_FOR_SERVICE`, `CREATE_SERVICE`, `UPDATE_SERVICE`, `REMOVE_SERVICE`. Los servicios incluyen el campo opcional **`photo`** (banner; si falta, la UI muestra un placeholder — ver `ui/service-photo.tsx`).
- `// ─── Descubrimiento (Explorar home) ───`: `POPULAR_SERVICES` (servicios con más reservas), `TOP_RATED_PROFESSIONALS` (profesionales por rating + reseñas), `POPULAR_WORKS` (oficios con más profesionales). Alimentan las secciones de la home de Explorar; ver [`components.md`](./components.md).
- `// ─── Perfil y direcciones del cliente ───`: `UPDATE_MY_PROFILE`, `MY_ADDRESSES`, `CREATE_ADDRESS`, `UPDATE_ADDRESS`, `REMOVE_ADDRESS`.
- `// ─── Reservas ───`: `RECENT_NOTIFICATIONS`, `PROFESSIONAL_BOOKINGS`, `PROFESSIONAL_BOOKING_DETAIL`, `CLIENT_BOOKINGS`, `CLIENT_BOOKING_DETAIL`, `UPDATE_BOOKING_STATUS`, `CREATE_REVIEW`, `CREATE_USER_REPORT`.
- `// ─── Estadísticas ───`: `BASIC_ANALYTICS`, `PRO_ANALYTICS`.
- `// ─── Cobertura ───`: `MY_COVERAGES`, `CREATE_COVERAGE`, `UPDATE_COVERAGE`, `REMOVE_COVERAGE`.
- `// ─── Suscripción (Stripe) ───`: `CREATE_CHECKOUT_SESSION`, `CREATE_CUSTOMER_PORTAL`.
- `// ─── Auth: reset de contraseña + Google ───`: `REQUEST_PASSWORD_RESET`, `RESET_PASSWORD`, `LOGIN_WITH_GOOGLE`.

Operaciones ligadas a un solo contexto van inline con `gql`: `context/auth.tsx` (login/registerClient/registerProfessional/logout/me), `context/professional.tsx` (`myDocuments`) y `components/messages/chat-thread.tsx` (`ConversationDetail`, `MarkConversationAsRead`, `RespondToOffer`).

```tsx
import { useQuery } from "@apollo/client";
import { CLIENT_BOOKINGS } from "@/utils/querys";

const { data, loading } = useQuery(CLIENT_BOOKINGS, {
  variables: { clientUuid: user?.uuid ?? "" },
  skip: !user?.uuid,
  fetchPolicy: "cache-and-network",
});
```

## fetchPolicy

| Política | Cuándo |
| -------- | ------ |
| `cache-and-network` | Listas, detalles, dashboards, documentos (datos que cambian). |
| `cache-first` | Catálogos estáticos: oficios, ciudades, atributos. |
| `network-only` | `me` (en `context/auth.tsx`). |

## El backend hace TODO el filtrado

El front no filtra listas grandes: arma variables y las envía; el matching/orden lo hace el backend.

- **Inputs de texto** (búsqueda, rangos de precio) → **`hook/useDebounce`** (recomendado **300ms**; el default del hook es 500ms, pasá `300` explícito). Una consulta cuando el usuario deja de escribir.
- **Toggles / checkboxes / selects** → se aplican al instante.

Datos estáticos de UI (opciones de select, filtros) viven en `utils/data.ts`, no se consultan al backend.

## Enums y tipos — `src/graphql/enums.ts` + `types.ts`

- **Codegen diferido:** hoy son un **espejo manual** del backend (`enums.ts`: `BookingStatus`, `NotificationType`, `UserRole`, `VerificationStatus`, `MessageType`, `OfferStatus`; `types.ts`: `User`, `Role`, `Subscription`, `LoginInput`, `RegisterInput`, `LatLng`, `AuthPayload`). Los nombres de miembro (PascalCase) coinciden con lo que generaría codegen, para que el código de las vistas sea idéntico al de la web.
- En la **Fase 5** se reemplazan por los tipos generados con `graphql-codegen` apuntando al mismo backend. Hasta entonces, para campos/operaciones nuevas basta `gql` inline en `querys.ts`.
- El backend debe **reiniciarse** para exponer operaciones nuevas.

## Realtime — chat (`socket.io-client`)

`components/messages/chat-thread.tsx` abre un socket a `${API_URL}/conversations`. El token (SecureStore) se pasa al conectar. Eventos (mismos que la web):

| Dirección | Evento | Uso |
| --------- | ------ | --- |
| emit | `join_conversation` | al conectar y en cada reconexión (`{ conversationUuid }`) |
| emit | `leave_conversation` | al desmontar |
| emit | `read_conversation` | marcar como leída |
| emit + ack | `send_message` | enviar (texto, oferta, adjuntos). Se usa `emitWithAck` con timeout: responde `{ status: "ok", uuid }` o `{ status: "error", message }`. El mensaje se muestra al instante como "enviando" y, si falla, queda "No se envió · Reintentar". |
| emit | `typing` | "escribiendo" (`{ conversationUuid, isTyping }`, con throttle) |
| on | `new_message` | mensaje entrante → actualiza el hilo |
| on | `messages_read` | acuse de lectura (`readAt`): solo cuenta como leído lo enviado ANTES |
| on | `offers_updated` | oferta aceptada / rechazada / contraofertada → la tarjeta cambia al instante; si se aceptó, se recarga el hilo (precio, estado y PIN de la reserva) |
| on | `typing` | indicador "escribiendo…" de la otra parte |
| on | `conversation_updated` | el chat se cerró (trabajo terminado o cancelado) → se bloquea el composer |

Al **reconectar** se vuelve a pedir el hilo (resincroniza lo perdido). Marcar como leído se agrupa (una consulta por ráfaga, no por mensaje). Las operaciones viven en `utils/querys.ts` (`CONVERSATION_DETAIL`, `MARK_CONVERSATION_READ`, `RESPOND_TO_OFFER`) y la lógica en `components/messages/chat/` (`use-chat-socket.ts`, `use-chat-thread.ts`). Adjuntos: `expo-document-picker` + `uploadFile`; las imágenes se amplían y los PDF abren con `expo-web-browser`.

## Subidas de archivos — `src/lib/upload.ts`

```ts
uploadFile(asset: { uri: string; name: string; type: string }): Promise<string>
```

`POST multipart/form-data` a `${API_URL}/files/uploadFile`; devuelve `public_url` (S3). En RN el `FormData` recibe `{ uri, name, type }` (no un `File`). Usado en foto de perfil, documentos de verificación y adjuntos del chat. Lanza error legible si falla.
