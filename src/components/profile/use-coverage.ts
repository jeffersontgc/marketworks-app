import React from "react";
import { Alert } from "react-native";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useProfessional } from "@/context/professional";
import {
  MY_COVERAGES,
  CREATE_COVERAGE,
  UPDATE_COVERAGE,
  REMOVE_COVERAGE,
} from "@/utils/querys";

export interface Coverage {
  uuid: string;
  allCoverage: boolean;
  label?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  radiusKm?: number | null;
}

/** Lógica de zonas de cobertura: query, límites por plan, crear/editar/eliminar. */
export const useCoverage = () => {
  const { user } = useAuth();
  const { hasActiveSubscription } = useProfessional();
  const isPro = hasActiveSubscription;

  const initialCenter =
    user?.latitude != null && user?.longitude != null
      ? { latitude: user.latitude, longitude: user.longitude }
      : null;

  const { data, loading, refetch } = useQuery(MY_COVERAGES, {
    fetchPolicy: "cache-and-network",
  });
  const coverages: Coverage[] = data?.myCoverages ?? [];

  const [createCoverage] = useMutation(CREATE_COVERAGE);
  const [updateCoverage] = useMutation(UPDATE_COVERAGE);
  const [removeCoverage] = useMutation(REMOVE_COVERAGE);

  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Coverage | null>(null);
  const [national, setNational] = React.useState(false);
  const [label, setLabel] = React.useState("");
  const [lat, setLat] = React.useState<number | null>(null);
  const [lng, setLng] = React.useState<number | null>(null);
  const [radiusKm, setRadiusKm] = React.useState("5");
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<Coverage | null>(null);

  const canAddMore = isPro || coverages.length === 0;

  const existingZones = coverages
    .filter(
      (c) =>
        !c.allCoverage &&
        c.latitude != null &&
        c.longitude != null &&
        (!editing || c.uuid !== editing.uuid),
    )
    .map((c) => ({
      latitude: c.latitude as number,
      longitude: c.longitude as number,
      radiusKm: c.radiusKm ?? 1,
      label: c.label,
    }));

  const openCreate = () => {
    setEditing(null);
    setNational(false);
    setLabel("");
    setLat(null);
    setLng(null);
    setRadiusKm("5");
    setOpen(true);
  };

  const openEdit = (c: Coverage) => {
    setEditing(c);
    setNational(c.allCoverage);
    setLabel(c.label ?? "");
    setLat(c.latitude ?? null);
    setLng(c.longitude ?? null);
    setRadiusKm(c.radiusKm != null ? String(c.radiusKm) : "5");
    setOpen(true);
  };

  const handleSubmit = async () => {
    if (!national) {
      if (!label.trim()) {
        Alert.alert("Faltan datos", "Ponle un nombre a la zona.");
        return;
      }
      if (lat == null || lng == null) {
        Alert.alert("Faltan datos", "Marca el punto en el mapa.");
        return;
      }
    }

    const input = national
      ? { allCoverage: true, label: label.trim() || null }
      : {
          allCoverage: false,
          label: label.trim(),
          latitude: lat,
          longitude: lng,
          radiusKm: Number(radiusKm),
        };

    setSaving(true);
    try {
      if (editing) {
        await updateCoverage({
          variables: { input: { uuid: editing.uuid, ...input } },
        });
      } else {
        await createCoverage({ variables: { input } });
      }
      await refetch();
      setOpen(false);
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo guardar la cobertura.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeCoverage({ variables: { uuid: deleteTarget.uuid } });
      await refetch();
      setDeleteTarget(null);
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo eliminar.");
    }
  };

  return {
    isPro,
    loading,
    coverages,
    initialCenter,
    existingZones,
    canAddMore,
    open,
    setOpen,
    editing,
    national,
    setNational,
    label,
    setLabel,
    lat,
    setLat,
    lng,
    setLng,
    radiusKm,
    setRadiusKm,
    saving,
    deleteTarget,
    setDeleteTarget,
    openCreate,
    openEdit,
    handleSubmit,
    confirmDelete,
  };
};
