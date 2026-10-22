import React from "react";
import { Platform } from "react-native";
import { useRouter } from "expo-router";
import type { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { friendlyError } from "@/lib/errors";
import { CONTACT_PROFESSIONAL, MY_ADDRESSES } from "@/utils/querys";
import {
  getDefaultAddressUuid,
  getDefaultContactDate,
  withDateOf,
  withTimeOf,
} from "./service-detail.helpers";
import type { ContactPickerMode, SavedAddress } from "./types";

/**
 * Solicitud de contacto desde un servicio: modal, dirección + fecha elegidas y
 * la mutación que abre (o reutiliza) la conversación con el profesional.
 */
export const useContactProfessional = (serviceUuid?: string) => {
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();

  const [isContactOpen, setIsContactOpen] = React.useState<boolean>(false);
  const [date, setDate] = React.useState<Date>(getDefaultContactDate);
  const [pickerMode, setPickerMode] = React.useState<ContactPickerMode | null>(null);
  const [chosenAddressUuid, setChosenAddressUuid] = React.useState<string>("");

  const { data: addressesData } = useQuery<{ myAddresses: SavedAddress[] }>(MY_ADDRESSES, {
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const addresses = addressesData?.myAddresses ?? [];
  const addressOptions = addresses.map((address) => ({
    value: address.uuid,
    label: address.label || address.reference || "Dirección",
  }));
  // Si el cliente no eligió una, se usa la predeterminada (derivado, sin efecto).
  const addressUuid = chosenAddressUuid || getDefaultAddressUuid(addresses);

  const [contactProfessional, { loading: isContacting }] = useMutation<{
    contactProfessional: { status: string; uuid?: string | null; isExistingConversation: boolean };
  }>(CONTACT_PROFESSIONAL);

  const openContact = () => {
    if (!user?.uuid) {
      toast.warning("Inicie sesión como cliente para contactar.");
      return;
    }
    setChosenAddressUuid("");
    setDate(getDefaultContactDate());
    setPickerMode(null);
    setIsContactOpen(true);
  };

  const closeContact = () => setIsContactOpen(false);

  // Android muestra un diálogo por modo (no existe "datetime"): fecha y hora se eligen por separado.
  const handlePickerChange = (event: DateTimePickerEvent, picked?: Date) => {
    const mode = pickerMode;
    if (Platform.OS !== "ios") setPickerMode(null);
    if (event.type === "dismissed" || !picked || !mode) return;
    setDate((current) => (mode === "date" ? withDateOf(current, picked) : withTimeOf(current, picked)));
  };

  const handleContact = async () => {
    if (!user?.uuid || !serviceUuid) return;
    if (!addressUuid) {
      toast.warning("Necesita una dirección guardada.");
      return;
    }
    if (date.getTime() <= Date.now()) {
      toast.warning("Elija una fecha y hora futuras.");
      return;
    }
    try {
      const response = await contactProfessional({
        variables: {
          clientUuid: user.uuid,
          serviceUuid,
          scheduledDate: date.toISOString(),
          addressUuid,
        },
      });
      const result = response.data?.contactProfessional;
      if (!result?.status) return;
      setIsContactOpen(false);
      // El backend reutiliza la conversación abierta: no se crea una solicitud nueva.
      if (result.isExistingConversation) {
        toast.info("Ya tiene una conversación abierta con este profesional.");
      } else {
        toast.success("Solicitud enviada");
      }
      router.push(result.uuid ? `/client/messages/${result.uuid}` : "/client/messages");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo contactar al profesional."));
    }
  };

  return {
    isContactOpen,
    openContact,
    closeContact,
    date,
    pickerMode,
    setPickerMode,
    handlePickerChange,
    addresses,
    addressOptions,
    addressUuid,
    setAddressUuid: setChosenAddressUuid,
    isContacting,
    handleContact,
  };
};

export type ContactProfessionalApi = ReturnType<typeof useContactProfessional>;
