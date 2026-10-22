import React from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useMutation } from "@apollo/client";
import * as ImagePicker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { uploadFile } from "@/lib/upload";
import { friendlyError } from "@/lib/errors";
import {
  SERVICE_PRICE_TYPES,
  NEGOTIABLE_PRICE,
  WEEK_DAYS,
  DEFAULT_SCHEDULE,
  type DaySchedule,
} from "@/utils/data";
import { buildScheduleFromService } from "@/utils/utils";
import {
  WORKS,
  SERVICE_FOR_EDIT,
  MY_COVERAGES_FOR_SERVICE,
  CREATE_SERVICE,
  UPDATE_SERVICE,
} from "@/utils/querys";
import type { AttrValues } from "@/components/professional/service-attributes-form";
import { buildAttrValues } from "./use-service-form.helpers";

interface Service {
  uuid: string;
  title: string;
  description: string;
  photo?: string | null;
  priceType: string;
  basePrice?: number | null;
  promoEnabled?: boolean | null;
  promoPrice?: number | null;
  promoStartAt?: string | null;
  promoEndAt?: string | null;
  isActive: boolean;
  schedules?: {
    dayOfWeek: string;
    enabled: boolean;
    startTime?: string | null;
    endTime?: string | null;
  }[] | null;
  coverages?: { uuid: string }[] | null;
  work?: { uuid: string; name: string } | null;
  attributeValues?: {
    attributeKey: string;
    optionValues?: string[] | null;
    valueText?: string | null;
    valueNumber?: number | null;
    valueBool?: boolean | null;
  }[] | null;
}

/** Lógica del formulario de servicio: hidratación, atributos, horario y guardado. */
export const useServiceForm = () => {
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();
  const { uuid } = useLocalSearchParams<{ uuid?: string }>();
  const isEdit = !!uuid;

  const { data: svcData } = useQuery(SERVICE_FOR_EDIT, {
    variables: { uuid: uuid ?? "" },
    skip: !uuid,
    fetchPolicy: "cache-and-network",
  });
  const editing: Service | undefined = svcData?.service ?? undefined;

  const { data: worksData } = useQuery(WORKS, { fetchPolicy: "cache-first" });
  const workOptions = (worksData?.works?.data ?? []).map(
    (w: { uuid: string; name: string }) => ({ value: w.uuid, label: w.name }),
  );
  const { data: coverageData } = useQuery(MY_COVERAGES_FOR_SERVICE, {
    fetchPolicy: "cache-and-network",
  });
  const coverageOptions = (coverageData?.myCoverages ?? []).map(
    (c: { uuid: string; label?: string; allCoverage: boolean }) => ({
      value: c.uuid,
      label: c.allCoverage ? "Cobertura nacional" : c.label || "Zona",
    }),
  );

  const [createService] = useMutation(CREATE_SERVICE);
  const [updateService] = useMutation(UPDATE_SERVICE);

  const [title, setTitle] = React.useState<string>("");
  const [description, setDescription] = React.useState<string>("");
  const [photo, setPhoto] = React.useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = React.useState<boolean>(false);
  const [priceType, setPriceType] = React.useState<string>(SERVICE_PRICE_TYPES[0].value);
  const [basePrice, setBasePrice] = React.useState<string>("");
  const [promoEnabled, setPromoEnabled] = React.useState<boolean>(false);
  const [promoPrice, setPromoPrice] = React.useState<string>("");
  const [promoStart, setPromoStart] = React.useState<Date | null>(null);
  const [promoEnd, setPromoEnd] = React.useState<Date | null>(null);
  const [isActive, setIsActive] = React.useState<boolean>(true);
  const [schedules, setSchedules] = React.useState<DaySchedule[]>(DEFAULT_SCHEDULE);
  const [coverageUuids, setCoverageUuids] = React.useState<string[]>([]);
  const [workUuid, setWorkUuid] = React.useState<string>("");
  const [attrValues, setAttrValues] = React.useState<AttrValues>({});
  const [saving, setSaving] = React.useState<boolean>(false);
  const [hydratedServiceUuid, setHydratedServiceUuid] = React.useState<string | null>(null);

  // Hidrata el formulario UNA vez cuando llega el servicio a editar (la query
  // es asíncrona). Ajuste durante el render (patrón de React) en vez de un
  // efecto: comparar por uuid evita repetirlo en cada refetch.
  if (isEdit && editing && editing.uuid !== hydratedServiceUuid) {
    setHydratedServiceUuid(editing.uuid);
    setTitle(editing.title);
    setDescription(editing.description);
    setPhoto(editing.photo ?? null);
    setPriceType(editing.priceType);
    setBasePrice(editing.basePrice != null ? String(editing.basePrice) : "");
    setPromoEnabled(!!editing.promoEnabled);
    setPromoPrice(editing.promoPrice != null ? String(editing.promoPrice) : "");
    setPromoStart(editing.promoStartAt ? new Date(editing.promoStartAt) : null);
    setPromoEnd(editing.promoEndAt ? new Date(editing.promoEndAt) : null);
    setIsActive(editing.isActive);
    setSchedules(buildScheduleFromService(editing.schedules));
    setCoverageUuids((editing.coverages ?? []).map((coverage) => coverage.uuid));
    setWorkUuid(editing.work?.uuid ?? "");
    setAttrValues(buildAttrValues(editing.attributeValues));
  }

  const needsPrice = priceType !== NEGOTIABLE_PRICE;

  const handleWorkChange = (uuid2: string) => {
    setWorkUuid(uuid2);
    setAttrValues({});
  };

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      toast.warning("Necesitamos acceso a sus fotos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsEditing: true,
      aspect: [16, 9],
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    setUploadingPhoto(true);
    try {
      // Estándar: 16:9 (ya recortado por el picker) → 1280px de ancho, JPG q80.
      // Garantiza dimensiones/peso uniformes y que se vea bien en todas las vistas.
      const out = await manipulateAsync(
        asset.uri,
        [{ resize: { width: 1280 } }],
        { compress: 0.8, format: SaveFormat.JPEG },
      );
      const url = await uploadFile({
        uri: out.uri,
        name: `banner-${Date.now()}.jpg`,
        type: "image/jpeg",
      });
      setPhoto(url);
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo subir el banner."));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const removePhoto = () => setPhoto(null);

  const buildAttributesPayload = () =>
    Object.entries(attrValues)
      .map(([key, v]) => ({
        key,
        optionValues:
          v.optionValues && v.optionValues.length ? v.optionValues : undefined,
        valueText: v.valueText?.trim() ? v.valueText.trim() : undefined,
        valueNumber: v.valueNumber ?? undefined,
        valueBool: v.valueBool ?? undefined,
      }))
      .filter(
        (p) =>
          (p.optionValues && p.optionValues.length) ||
          p.valueText != null ||
          p.valueNumber != null ||
          p.valueBool != null,
      );

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      toast.warning("Complete el título y la descripción.");
      return;
    }
    const priceValue = needsPrice ? parseFloat(basePrice) : null;
    if (needsPrice && (!basePrice || Number.isNaN(priceValue))) {
      toast.warning("Ingrese un precio base válido.");
      return;
    }
    const invalidDay = schedules.find((d) => d.enabled && d.startTime >= d.endTime);
    if (invalidDay) {
      const label = WEEK_DAYS.find((w) => w.value === invalidDay.dayOfWeek)?.label;
      toast.warning(`En ${label}, la hora de fin debe ser mayor.`);
      return;
    }
    // Promoción: validación (precio < base, fin > inicio, campos requeridos).
    const promoValue = parseFloat(promoPrice);
    if (promoEnabled) {
      if (!needsPrice || priceValue == null) {
        toast.warning("La promoción necesita un servicio con precio base.");
        return;
      }
      if (!promoPrice || Number.isNaN(promoValue) || promoValue <= 0) {
        toast.warning("Ingrese un precio promocional válido.");
        return;
      }
      if (promoValue >= priceValue) {
        toast.warning("El precio promocional debe ser menor al original.");
        return;
      }
      if (!promoStart || !promoEnd) {
        toast.warning("Indique inicio y fin de la promoción.");
        return;
      }
      if (promoEnd.getTime() <= promoStart.getTime()) {
        toast.warning("El fin de la promoción debe ser posterior al inicio.");
        return;
      }
    }
    const promoPayload = {
      promoEnabled,
      promoPrice: promoEnabled ? promoValue : null,
      promoStartAt: promoEnabled && promoStart ? promoStart.toISOString() : null,
      promoEndAt: promoEnabled && promoEnd ? promoEnd.toISOString() : null,
    };

    const schedulePayload = schedules.map((d) => ({
      dayOfWeek: d.dayOfWeek,
      enabled: d.enabled,
      startTime: d.enabled ? d.startTime : null,
      endTime: d.enabled ? d.endTime : null,
    }));
    const attributes = buildAttributesPayload();

    setSaving(true);
    try {
      if (isEdit && editing) {
        await updateService({
          variables: {
            input: {
              uuid: editing.uuid,
              title: title.trim(),
              description: description.trim(),
              photo: photo ?? null,
              priceType,
              basePrice: priceValue,
              ...promoPayload,
              isActive,
              schedules: schedulePayload,
              coverageUuids,
              workUuid: workUuid || null,
              attributes,
            },
          },
        });
      } else {
        await createService({
          variables: {
            input: {
              title: title.trim(),
              description: description.trim(),
              photo: photo ?? null,
              priceType,
              basePrice: priceValue,
              ...promoPayload,
              currency: "NIO",
              professionalUuid: user?.uuid,
              schedules: schedulePayload,
              coverageUuids,
              workUuid: workUuid || null,
              attributes,
            },
          },
        });
      }
      toast.success(isEdit ? "Servicio actualizado" : "Servicio publicado");
      router.back();
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo guardar el servicio."));
    } finally {
      setSaving(false);
    }
  };

  return {
    isEdit,
    title,
    setTitle,
    description,
    setDescription,
    photo,
    uploadingPhoto,
    pickPhoto,
    removePhoto,
    priceType,
    setPriceType,
    basePrice,
    setBasePrice,
    promoEnabled,
    setPromoEnabled,
    promoPrice,
    setPromoPrice,
    promoStart,
    setPromoStart,
    promoEnd,
    setPromoEnd,
    isActive,
    setIsActive,
    schedules,
    setSchedules,
    coverageUuids,
    setCoverageUuids,
    workUuid,
    handleWorkChange,
    attrValues,
    setAttrValues,
    saving,
    needsPrice,
    workOptions,
    coverageOptions,
    handleSubmit,
  };
};
