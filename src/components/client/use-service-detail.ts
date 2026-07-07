import React from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import {
  SERVICE_DETAIL,
  SERVICE_REVIEWS,
  CONTACT_PROFESSIONAL,
  MY_ADDRESSES,
} from "@/utils/querys";
import { SUMMARIZED_ATTRIBUTE_KEYS } from "@/utils/data";
import { renderAttrValue, type AttrValue } from "@/utils/utils";

/**
 * Lógica del detalle de servicio del cliente: query del servicio + reseñas +
 * direcciones, atributos resumidos/desglosados, y la solicitud de contacto
 * (fecha + dirección) que abre la conversación.
 */
export const useServiceDetail = () => {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();

  const [tab, setTab] = React.useState<"info" | "reviews">("info");
  const [contactOpen, setContactOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setMinutes(0, 0, 0);
    return d;
  });
  const [showPicker, setShowPicker] = React.useState(false);
  const [addressUuid, setAddressUuid] = React.useState("");

  const { data, loading } = useQuery(SERVICE_DETAIL, {
    variables: { uuid: uuid ?? "" },
    skip: !uuid,
    fetchPolicy: "cache-and-network",
  });
  const service = data?.service;
  const pro = service?.professional;

  const { data: reviewsData } = useQuery(SERVICE_REVIEWS, {
    variables: { professionalUuid: pro?.uuid ?? "", take: 30 },
    skip: !pro?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const reviews = reviewsData?.reviews ?? [];

  const { data: addrData } = useQuery(MY_ADDRESSES, {
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const addresses = addrData?.myAddresses ?? [];
  const addressOptions = addresses.map(
    (a: { uuid: string; label?: string; reference?: string }) => ({
      value: a.uuid,
      label: a.label || a.reference || "Dirección",
    }),
  );

  const [contact, { loading: contacting }] = useMutation(CONTACT_PROFESSIONAL);

  React.useEffect(() => {
    if (!addressUuid && addresses.length) {
      const def = addresses.find((a: { isDefault?: boolean }) => a.isDefault);
      setAddressUuid((def ?? addresses[0]).uuid);
    }
  }, [addresses, addressUuid]);

  // ── Atributos: resumen (badges) + desglose ────────────────────────────────
  const allValues: AttrValue[] = service?.attributeValues ?? [];
  const byKey = (k: string) => allValues.find((v) => v.attributeKey === k);
  const experience = byKey("experiencia_anios")?.valueNumber;
  const aDomicilio = byKey("a_domicilio")?.valueBool;
  const garantia = byKey("garantia")?.valueBool;
  const emergencias = byKey("emergencias")?.valueBool ?? pro?.handlesEmergencies;
  const languages: string[] = pro?.languages ?? [];

  const detailValues = allValues.filter(
    (v) =>
      !SUMMARIZED_ATTRIBUTE_KEYS.has(v.attributeKey) &&
      renderAttrValue(v) !== null,
  );

  const enabledDays = (service?.schedules ?? []).filter(
    (s: { enabled: boolean }) => s.enabled,
  );
  const coverages = service?.coverages ?? [];
  const nationwide = coverages.some(
    (c: { allCoverage: boolean }) => c.allCoverage,
  );
  const locationLabel = [pro?.municipality?.name, pro?.city?.name]
    .filter(Boolean)
    .join(", ");

  const openContact = () => {
    if (!user?.uuid) {
      toast.warning("Inicie sesión como cliente para contactar.");
      return;
    }
    const def = addresses.find((a: { isDefault?: boolean }) => a.isDefault);
    setAddressUuid((def ?? addresses[0])?.uuid ?? "");
    const t = new Date();
    t.setDate(t.getDate() + 1);
    t.setMinutes(0, 0, 0);
    setDate(t);
    setContactOpen(true);
  };

  const handleContact = async () => {
    if (!addressUuid) {
      toast.warning("Necesita una dirección guardada.");
      return;
    }
    try {
      const res = await contact({
        variables: {
          clientUuid: user?.uuid,
          serviceUuid: service.uuid,
          scheduledDate: date.toISOString(),
          addressUuid,
        },
      });
      const convoUuid = res.data?.contactProfessional?.uuid;
      if (res.data?.contactProfessional?.status) {
        setContactOpen(false);
        toast.success("Solicitud enviada");
        router.push(
          convoUuid ? `/client/messages/${convoUuid}` : "/client/messages",
        );
      }
    } catch (err: any) {
      toast.error(err.message || "No se pudo contactar al profesional.");
    }
  };

  return {
    router,
    loading,
    service,
    pro,
    reviews,
    tab,
    setTab,
    contactOpen,
    setContactOpen,
    date,
    setDate,
    showPicker,
    setShowPicker,
    addressUuid,
    setAddressUuid,
    addresses,
    addressOptions,
    contacting,
    experience,
    aDomicilio,
    garantia,
    emergencias,
    languages,
    detailValues,
    enabledDays,
    coverages,
    nationwide,
    locationLabel,
    openContact,
    handleContact,
  };
};
