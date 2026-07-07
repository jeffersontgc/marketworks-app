import React from "react";
import * as Location from "expo-location";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import {
  UPDATE_MY_PROFILE,
  MY_ADDRESSES,
  CREATE_ADDRESS,
  UPDATE_ADDRESS,
  REMOVE_ADDRESS,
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
  const [savingInfo, setSavingInfo] = React.useState(false);

  React.useEffect(() => {
    if (!user) return;
    setFirstname(user.firstname ?? "");
    setLastname(user.lastname ?? "");
    setPhone(user.phone ?? "");
  }, [user]);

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
