import React from "react";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { uploadFile } from "@/lib/upload";
import { friendlyError } from "@/lib/errors";
import { getInitials } from "@/utils/utils";
import {
  UPDATE_MY_PROFILE,
  MY_ADDRESSES,
  CREATE_ADDRESS,
  UPDATE_ADDRESS,
  REMOVE_ADDRESS,
  CITIES,
  MUNICIPALITIES,
} from "@/utils/querys";
import type { LatLng } from "@/graphql/types";
import { buildProfileDraft, type ProfileDraft } from "./use-client-profile.helpers";

export interface Address {
  uuid: string;
  label?: string | null;
  reference?: string | null;
  latitude: number;
  longitude: number;
  isDefault: boolean;
}

/**
 * Lógica del perfil del cliente: información personal (nombre/apellido/teléfono)
 * y CRUD de direcciones (con ubicación GPS) que se usan al contratar.
 */
export const useClientProfile = () => {
  const { user, updateSession, signOut } = useAuth();
  const toast = useToast();

  // ── Información personal ──
  const [draft, setDraft] = React.useState<ProfileDraft>(() => buildProfileDraft(user));
  const [draftUserUuid, setDraftUserUuid] = React.useState<string | null>(user?.uuid ?? null);
  const [uploadingPhoto, setUploadingPhoto] = React.useState<boolean>(false);
  const [savingInfo, setSavingInfo] = React.useState<boolean>(false);

  // Reinicia el borrador solo si cambia QUIÉN es el usuario (o llega tarde).
  // Ajuste durante el render (patrón de React) en vez de un efecto atado al
  // objeto `user`, que cambiaba en cada refetch y pisaba lo que se escribía.
  if (user && user.uuid !== draftUserUuid) {
    setDraftUserUuid(user.uuid);
    setDraft(buildProfileDraft(user));
  }

  const updateDraft = (patch: Partial<ProfileDraft>) =>
    setDraft((previous) => ({ ...previous, ...patch }));
  const { firstname, lastname, phone, cityUuid, municipalityUuid, photoUrl } = draft;

  const handlePhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      toast.warning("Necesitamos acceso a sus fotos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    setUploadingPhoto(true);
    try {
      const url = await uploadFile({
        uri: asset.uri,
        name: asset.fileName ?? `photo-${Date.now()}.jpg`,
        type: asset.mimeType ?? "image/jpeg",
      });
      updateDraft({ photoUrl: url });
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo subir la foto."));
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Catálogos de departamento/municipio (municipio depende de la ciudad).
  const { data: citiesData } = useQuery(CITIES, { fetchPolicy: "cache-first" });
  const cityOptions = (citiesData?.cities ?? []).map(
    (c: { uuid: string; name: string }) => ({ value: c.uuid, label: c.name }),
  );
  const { data: muniData } = useQuery(MUNICIPALITIES, {
    variables: { cityUuid },
    skip: !cityUuid,
    fetchPolicy: "cache-first",
  });
  const muniOptions = (muniData?.municipalities ?? []).map(
    (m: { uuid: string; name: string }) => ({ value: m.uuid, label: m.name }),
  );

  // El municipio depende de la ciudad: cambiarla lo limpia.
  const onCityChange = (uuid: string) => updateDraft({ cityUuid: uuid, municipalityUuid: "" });

  const [updateProfile] = useMutation(UPDATE_MY_PROFILE);

  const saveInfo = async () => {
    if (!firstname.trim() || !lastname.trim()) {
      toast.warning("Nombre y apellido son obligatorios.");
      return;
    }
    setSavingInfo(true);
    try {
      await updateProfile({
        variables: {
          input: {
            firstname: firstname.trim(),
            lastname: lastname.trim(),
            phone: phone.trim() || null,
            cityUuid: cityUuid || null,
            municipalityUuid: municipalityUuid || null,
            profilePhoto: photoUrl || null,
          },
        },
      });
      await updateSession();
      toast.success("Perfil actualizado");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo guardar el perfil."));
    } finally {
      setSavingInfo(false);
    }
  };

  // ── Direcciones ──
  const { data, refetch } = useQuery(MY_ADDRESSES, {
    fetchPolicy: "cache-and-network",
  });
  const addresses: Address[] = data?.myAddresses ?? [];

  const [createAddress] = useMutation(CREATE_ADDRESS);
  const [updateAddress] = useMutation(UPDATE_ADDRESS);
  const [removeAddress] = useMutation(REMOVE_ADDRESS);

  const [open, setOpen] = React.useState<boolean>(false);
  const [editing, setEditing] = React.useState<Address | null>(null);
  const [label, setLabel] = React.useState<string>("");
  const [reference, setReference] = React.useState<string>("");
  const [loc, setLoc] = React.useState<LatLng | null>(null);
  const [isDefault, setIsDefault] = React.useState<boolean>(false);
  const [savingAddr, setSavingAddr] = React.useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = React.useState<Address | null>(null);
  const [locating, setLocating] = React.useState<boolean>(false);

  // Captura de ubicación GPS inline (expo-location) para la dirección.
  const captureLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        toast.warning("Active el permiso de ubicación en Ajustes.");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLoc({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    } catch {
      toast.error("No pudimos obtener su ubicación. Revise los permisos.");
    } finally {
      setLocating(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setLabel("");
    setReference("");
    setLoc(null);
    setIsDefault(addresses.length === 0);
    setOpen(true);
  };

  const openEdit = (a: Address) => {
    setEditing(a);
    setLabel(a.label ?? "");
    setReference(a.reference ?? "");
    setLoc({ latitude: a.latitude, longitude: a.longitude });
    setIsDefault(a.isDefault);
    setOpen(true);
  };

  const saveAddress = async () => {
    if (!loc) {
      toast.warning("Capture la ubicación de la dirección.");
      return;
    }
    setSavingAddr(true);
    try {
      if (editing) {
        await updateAddress({
          variables: {
            input: {
              uuid: editing.uuid,
              label: label.trim() || null,
              reference: reference.trim() || null,
              latitude: loc.latitude,
              longitude: loc.longitude,
              isDefault,
            },
          },
        });
      } else {
        await createAddress({
          variables: {
            input: {
              label: label.trim() || null,
              reference: reference.trim() || null,
              latitude: loc.latitude,
              longitude: loc.longitude,
              isDefault,
            },
          },
        });
      }
      await refetch();
      setOpen(false);
      toast.success("Dirección guardada");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo guardar la dirección."));
    } finally {
      setSavingAddr(false);
    }
  };

  const setDefault = async (a: Address) => {
    try {
      await updateAddress({
        variables: { input: { uuid: a.uuid, isDefault: true } },
      });
      await refetch();
      toast.success("Dirección actualizada");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo actualizar la dirección."));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeAddress({ variables: { uuid: deleteTarget.uuid } });
      await refetch();
      setDeleteTarget(null);
      toast.success("Dirección eliminada");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo eliminar la dirección."));
    }
  };

  return {
    user,
    signOut,
    firstname,
    setFirstname: (value: string) => updateDraft({ firstname: value }),
    lastname,
    setLastname: (value: string) => updateDraft({ lastname: value }),
    phone,
    setPhone: (value: string) => updateDraft({ phone: value }),
    cityUuid,
    onCityChange,
    municipalityUuid,
    setMunicipalityUuid: (value: string) => updateDraft({ municipalityUuid: value }),
    cityOptions,
    muniOptions,
    photoUrl,
    uploadingPhoto,
    handlePhoto,
    initials: getInitials(user?.firstname, user?.lastname),
    savingInfo,
    saveInfo,
    addresses,
    open,
    setOpen,
    editing,
    label,
    setLabel,
    reference,
    setReference,
    loc,
    setLoc,
    isDefault,
    setIsDefault,
    savingAddr,
    deleteTarget,
    setDeleteTarget,
    locating,
    captureLocation,
    openCreate,
    openEdit,
    saveAddress,
    setDefault,
    confirmDelete,
  };
};
