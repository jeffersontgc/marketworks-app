import React from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation } from "@apollo/client";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { uploadFile } from "@/lib/upload";
import { friendlyError } from "@/lib/errors";
import { WORKS, CITIES, MUNICIPALITIES, UPDATE_MY_PROFILE } from "@/utils/querys";
import { getInitials } from "@/utils/utils";
import type { LatLng } from "@/graphql/types";

export interface InfoFormValues {
  firstname: string;
  lastname: string;
  phone: string;
  description: string;
}

/** Lógica del formulario de perfil: hidratación, foto, GPS y guardado. */
export const useInfoForm = () => {
  const { user, loading, updateSession } = useAuth();
  const toast = useToast();

  // El layout del profesional no monta esta pantalla sin sesión (muestra el
  // Loader o redirige), así que el estado se inicializa una sola vez desde
  // `user`, de forma diferida: sin efecto de hidratación ni bandera `hydrated`.
  const [photoUrl, setPhotoUrl] = React.useState<string>(() => user?.pictureProfile ?? "");
  const [uploadingPhoto, setUploadingPhoto] = React.useState<boolean>(false);
  const [workTypeUuid, setWorkTypeUuid] = React.useState<string>(() => user?.workType?.uuid ?? "");
  const [cityUuid, setCityUuid] = React.useState<string>(() => user?.city?.uuid ?? "");
  const [municipalityUuid, setMunicipalityUuid] = React.useState<string>(
    () => user?.municipality?.uuid ?? "",
  );
  const [handlesEmergencies, setHandlesEmergencies] = React.useState<boolean>(
    () => !!user?.handlesEmergencies,
  );
  const [isBilingual, setIsBilingual] = React.useState<boolean>(() => !!user?.isBilingual);
  const [languages, setLanguages] = React.useState<string[]>(() =>
    (user?.languages ?? []).filter(Boolean) as string[],
  );
  const [location, setLocation] = React.useState<LatLng | null>(() =>
    user?.latitude != null && user?.longitude != null
      ? { latitude: user.latitude, longitude: user.longitude }
      : null,
  );
  const [saving, setSaving] = React.useState<boolean>(false);
  const [locating, setLocating] = React.useState<boolean>(false);

  // `defaultValues` solo se lee en el primer render.
  const { control, handleSubmit } = useForm<InfoFormValues>({
    defaultValues: {
      firstname: user?.firstname ?? "",
      lastname: user?.lastname ?? "",
      phone: user?.phone ?? "",
      description: user?.description ?? "",
    },
  });

  const { data: worksData } = useQuery(WORKS, { fetchPolicy: "cache-first" });
  const { data: citiesData } = useQuery(CITIES, { fetchPolicy: "cache-first" });
  const { data: muniData } = useQuery(MUNICIPALITIES, {
    variables: { cityUuid },
    skip: !cityUuid,
  });

  const [updateProfile] = useMutation(UPDATE_MY_PROFILE);

  const workOptions = (worksData?.works?.data ?? []).map(
    (w: { uuid: string; name: string }) => ({ value: w.uuid, label: w.name }),
  );
  const cityOptions = (citiesData?.cities ?? []).map(
    (c: { uuid: string; name: string }) => ({ value: c.uuid, label: c.name }),
  );
  const muniOptions = (muniData?.municipalities ?? []).map(
    (m: { uuid: string; name: string }) => ({ value: m.uuid, label: m.name }),
  );

  const handlePhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      toast.warning("Necesitamos acceso a sus fotos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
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
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo subir la foto."));
    } finally {
      setUploadingPhoto(false);
    }
  };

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
      setLocation({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    } catch {
      toast.error("No pudimos obtener su ubicación.");
    } finally {
      setLocating(false);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      await updateProfile({
        variables: {
          input: {
            firstname: values.firstname,
            lastname: values.lastname,
            phone: values.phone || null,
            description: values.description || null,
            languages,
            handlesEmergencies,
            isBilingual,
            profilePhoto: photoUrl || null,
            workTypeUuid: workTypeUuid || null,
            cityUuid: cityUuid || null,
            municipalityUuid: municipalityUuid || null,
            location: location ?? undefined,
          },
        },
      });
      await updateSession();
      toast.success("Perfil actualizado");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo actualizar el perfil."));
    } finally {
      setSaving(false);
    }
  });

  const initials = getInitials(user?.firstname, user?.lastname);

  return {
    user,
    loading,
    control,
    onSubmit,
    saving,
    photoUrl,
    uploadingPhoto,
    handlePhoto,
    workTypeUuid,
    setWorkTypeUuid,
    cityUuid,
    setCityUuid,
    municipalityUuid,
    setMunicipalityUuid,
    handlesEmergencies,
    setHandlesEmergencies,
    isBilingual,
    setIsBilingual,
    languages,
    setLanguages,
    location,
    locating,
    captureLocation,
    workOptions,
    cityOptions,
    muniOptions,
    initials,
  };
};
