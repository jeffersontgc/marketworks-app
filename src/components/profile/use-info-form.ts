import React from "react";
import { Alert } from "react-native";
import { useForm } from "react-hook-form";
import { useQuery, useMutation } from "@apollo/client";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useAuth } from "@/context/auth";
import { uploadFile } from "@/lib/upload";
import { WORKS, CITIES, MUNICIPALITIES, UPDATE_MY_PROFILE } from "@/utils/querys";
import { getInitials } from "@/utils/utils";

export interface InfoFormValues {
  firstname: string;
  lastname: string;
  phone: string;
  description: string;
}

/** Lógica del formulario de perfil: hidratación, foto, GPS y guardado. */
export const useInfoForm = () => {
  const { user, loading, updateSession } = useAuth();

  const [photoUrl, setPhotoUrl] = React.useState("");
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const [workTypeUuid, setWorkTypeUuid] = React.useState("");
  const [cityUuid, setCityUuid] = React.useState("");
  const [municipalityUuid, setMunicipalityUuid] = React.useState("");
  const [handlesEmergencies, setHandlesEmergencies] = React.useState(false);
  const [isBilingual, setIsBilingual] = React.useState(false);
  const [languages, setLanguages] = React.useState<string[]>([]);
  const [location, setLocation] = React.useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [locating, setLocating] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);

  const { control, handleSubmit, reset } = useForm<InfoFormValues>({
    defaultValues: { firstname: "", lastname: "", phone: "", description: "" },
  });

  React.useEffect(() => {
    if (!user || hydrated) return;
    reset({
      firstname: user.firstname ?? "",
      lastname: user.lastname ?? "",
      phone: user.phone ?? "",
      description: user.description ?? "",
    });
    setPhotoUrl(user.pictureProfile ?? "");
    setWorkTypeUuid(user.workType?.uuid ?? "");
    setCityUuid(user.city?.uuid ?? "");
    setMunicipalityUuid(user.municipality?.uuid ?? "");
    setHandlesEmergencies(!!user.handlesEmergencies);
    setIsBilingual(!!user.isBilingual);
    setLanguages((user.languages ?? []).filter(Boolean) as string[]);
    setLocation(
      user.latitude != null && user.longitude != null
        ? { latitude: user.latitude, longitude: user.longitude }
        : null,
    );
    setHydrated(true);
  }, [user, hydrated, reset]);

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
      Alert.alert("Permiso requerido", "Necesitamos acceso a tus fotos.");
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
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo subir la foto.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const captureLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso denegado", "Activá el permiso de ubicación en Ajustes.");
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
      Alert.alert("Error", "No pudimos obtener tu ubicación.");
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
      Alert.alert("Listo", "Perfil actualizado");
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo actualizar el perfil.");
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
