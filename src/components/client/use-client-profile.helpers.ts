import type { User } from "@/graphql/types";

/** Borrador editable de "Mi perfil" del cliente. */
export interface ProfileDraft {
  firstname: string;
  lastname: string;
  phone: string;
  cityUuid: string;
  municipalityUuid: string;
  photoUrl: string;
}

/** Borrador inicial a partir del usuario de la sesión (vacío si todavía no hay). */
export const buildProfileDraft = (user: User | null): ProfileDraft => ({
  firstname: user?.firstname ?? "",
  lastname: user?.lastname ?? "",
  phone: user?.phone ?? "",
  cityUuid: user?.city?.uuid ?? "",
  municipalityUuid: user?.municipality?.uuid ?? "",
  photoUrl: user?.pictureProfile ?? "",
});
