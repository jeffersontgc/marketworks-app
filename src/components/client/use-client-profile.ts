import React from "react";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { uploadFile } from "@/lib/upload";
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
  const [firstname, setFirstname] = React.useState("");
  const [lastname, setLastname] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [cityUuid, setCityUuid] = React.useState("");
  const [municipalityUuid, setMunicipalityUuid] = React.useState("");
  const [photoUrl, setPhotoUrl] = React.useState("");
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const [savingInfo, setSavingInfo] = React.useState(false);

  React.useEffect(() => {
    if (!user) return;
    setFirstname(user.firstname ?? "");
    setLastname(user.lastname ?? "");
    setPhone(user.phone ?? "");
    setCityUuid(user.city?.uuid ?? "");
    setMunicipalityUuid(user.municipality?.uuid ?? "");
    setPhotoUrl(user.pictureProfile ?? "");
  }, [user]);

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
      setPhotoUrl(url);
    } catch (err: any) {
      toast.error(err.message || "No se pudo subir la foto.");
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

  const onCityChange = (uuid: string) => {
    setCityUuid(uuid);
    setMunicipalityUuid(""); // el municipio depende de la ciudad
  };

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
    } catch (err: any) {
      toast.error(err.message || "No se pudo guardar el perfil.");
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

  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Address | null>(null);
  const [label, setLabel] = React.useState("");
  const [reference, setReference] = React.useState("");
  const [loc, setLoc] = React.useState<LatLng | null>(null);
  const [isDefault, setIsDefault] = React.useState(false);
  const [savingAddr, setSavingAddr] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<Address | null>(null);
  const [locating, setLocating] = React.useState(false);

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
    } catch (err: any) {
      toast.error(err.message || "No se pudo guardar la dirección.");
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
    } catch (err: any) {
      toast.error(err.message || "No se pudo actualizar la dirección.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeAddress({ variables: { uuid: deleteTarget.uuid } });
      await refetch();
      setDeleteTarget(null);
      toast.success("Dirección eliminada");
    } catch (err: any) {
      toast.error(err.message || "No se pudo eliminar la dirección.");
    }
  };

  return {
    user,
    signOut,
    firstname,
    setFirstname,
    lastname,
    setLastname,
    phone,
    setPhone,
    cityUuid,
    onCityChange,
    municipalityUuid,
    setMunicipalityUuid,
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
