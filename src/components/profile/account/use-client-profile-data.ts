import { useRouter } from "expo-router";
import { useQuery } from "@apollo/client";
import { Bell, CalendarDays, Camera, Heart, LifeBuoy, MapPin, Phone, UserRound } from "lucide-react-native";
import { useAuth } from "@/context/auth";
import { CLIENT_NOTIFICATION_OPTIONS, type NotificationSettingKey } from "@/utils/data";
import {
  CLIENT_BOOKING_COUNTS,
  MY_ADDRESSES,
  MY_FAVORITE_UUIDS,
  MY_NOTIFICATION_SETTINGS,
} from "@/utils/querys";
import type { SavedAddress } from "@/components/client/explore/nearby/nearby.types";
import { formatMemberSince, pluralize, summarizeNotifications } from "./profile.helpers";
import type { ProfileChip, ProfileScreenData } from "./profile.types";

const PROFILE_BASE = "/client/profile";

/** Datos del perfil del cliente para `ProfileScreen`. */
export const useClientProfileData = (): ProfileScreenData => {
  const router = useRouter();
  const { user } = useAuth();
  const userUuid = user?.uuid ?? "";

  const { data: countsData } = useQuery<{ myBookingCounts: { active: number; completed: number } }>(
    CLIENT_BOOKING_COUNTS,
    { fetchPolicy: "cache-and-network" },
  );
  const { data: favoritesData } = useQuery<{
    myFavoriteUuids: { serviceUuids: string[]; professionalUuids: string[] };
  }>(MY_FAVORITE_UUIDS, { variables: { userUuid }, skip: !userUuid, fetchPolicy: "cache-and-network" });
  const { data: addressesData } = useQuery<{ myAddresses: SavedAddress[] }>(MY_ADDRESSES, {
    skip: !userUuid,
    fetchPolicy: "cache-and-network",
  });
  const { data: settingsData } = useQuery<{
    myNotificationSettings: Partial<Record<NotificationSettingKey, boolean | null>> | null;
  }>(MY_NOTIFICATION_SETTINGS, { fetchPolicy: "cache-and-network" });

  const addresses = addressesData?.myAddresses ?? [];
  const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0];
  const favoriteServices = favoritesData?.myFavoriteUuids.serviceUuids.length ?? 0;
  const favoriteProfessionals = favoritesData?.myFavoriteUuids.professionalUuids.length ?? 0;
  const memberSince = formatMemberSince(user?.createdAt);
  const goTo = (path: string) => () => router.push(path as never);

  const chips: ProfileChip[] = [
    ...(user?.city?.name ? [{ key: "city", label: user.city.name, icon: MapPin, tone: "neutral" as const }] : []),
    ...(memberSince
      ? [{ key: "since", label: `Cliente desde ${memberSince}`, icon: CalendarDays, tone: "neutral" as const }]
      : []),
  ];

  return {
    subtitle: "Su cuenta y preferencias.",
    identity: {
      firstname: user?.firstname,
      lastname: user?.lastname,
      pictureProfile: user?.pictureProfile,
      contactLine: [user?.phone, user?.email].filter(Boolean).join(" · "),
    },
    chips,
    stats: [
      { key: "active", value: String(countsData?.myBookingCounts.active ?? 0), label: "Activas" },
      { key: "completed", value: String(countsData?.myBookingCounts.completed ?? 0), label: "Completadas" },
      { key: "favorites", value: String(favoriteServices + favoriteProfessionals), label: "Favoritos" },
    ],
    completionTitle: "Complete su perfil",
    completionSteps: [
      { key: "phone", icon: Phone, label: "Agregue su teléfono", isDone: !!user?.phone, onPress: goTo(`${PROFILE_BASE}/info`) },
      {
        key: "address",
        icon: MapPin,
        label: "Guarde la dirección de su casa",
        isDone: addresses.length > 0,
        onPress: goTo(`${PROFILE_BASE}/addresses`),
      },
      { key: "photo", icon: Camera, label: "Agregue una foto", isDone: !!user?.pictureProfile, onPress: goTo(`${PROFILE_BASE}/info`) },
    ],
    groups: [
      {
        key: "account",
        title: "Cuenta",
        rows: [
          {
            key: "info",
            icon: UserRound,
            title: "Mis datos",
            detail: user?.phone ? "Nombre, teléfono y correo" : "Falta su teléfono",
            onPress: goTo(`${PROFILE_BASE}/info`),
          },
          {
            key: "addresses",
            icon: MapPin,
            title: "Mis direcciones",
            detail: defaultAddress
              ? `${pluralize(addresses.length, "guardada", "guardadas")} · ${defaultAddress.label || "Predeterminada"}`
              : "Ninguna guardada",
            onPress: goTo(`${PROFILE_BASE}/addresses`),
          },
          {
            key: "favorites",
            icon: Heart,
            title: "Mis favoritos",
            detail: `${pluralize(favoriteProfessionals, "profesional", "profesionales")} · ${pluralize(favoriteServices, "servicio", "servicios")}`,
            onPress: goTo(`${PROFILE_BASE}/favorites`),
          },
        ],
      },
      {
        key: "preferences",
        title: "Preferencias",
        rows: [
          {
            key: "notifications",
            icon: Bell,
            title: "Notificaciones",
            detail: summarizeNotifications(CLIENT_NOTIFICATION_OPTIONS, settingsData?.myNotificationSettings),
            onPress: goTo(`${PROFILE_BASE}/notification-settings`),
          },
        ],
      },
      {
        key: "help",
        title: "Ayuda",
        rows: [
          {
            key: "support",
            icon: LifeBuoy,
            title: "Soporte",
            detail: "Preguntas frecuentes y chat con el equipo",
            onPress: goTo(`${PROFILE_BASE}/support`),
          },
        ],
      },
    ],
    onEditProfile: goTo(`${PROFILE_BASE}/info`),
  };
};
