import React from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useMutation } from "@apollo/client";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { uploadFile } from "@/lib/upload";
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
  MY_SERVICES,
  MY_COVERAGES_FOR_SERVICE,
  CREATE_SERVICE,
  UPDATE_SERVICE,
} from "@/utils/querys";
import type { AttrValues } from "@/components/professional/service-attributes-form";

interface Service {
  uuid: string;
  title: string;
  description: string;
  photo?: string | null;
  priceType: string;
  basePrice?: number | null;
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

  const { data: svcData } = useQuery(MY_SERVICES, {
    variables: { professionalUuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const editing: Service | undefined = (svcData?.services?.data ?? []).find(
    (s: Service) => s.uuid === uuid,
  );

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

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [photo, setPhoto] = React.useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const [priceType, setPriceType] = React.useState(SERVICE_PRICE_TYPES[0].value);
  const [basePrice, setBasePrice] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [schedules, setSchedules] = React.useState<DaySchedule[]>(DEFAULT_SCHEDULE);
  const [coverageUuids, setCoverageUuids] = React.useState<string[]>([]);
  const [workUuid, setWorkUuid] = React.useState("");
  const [attrValues, setAttrValues] = React.useState<AttrValues>({});
  const [saving, setSaving] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);

  // Hidrata el formulario cuando llega el servicio a editar.
  React.useEffect(() => {
    if (!isEdit || !editing || hydrated) return;
    setTitle(editing.title);
    setDescription(editing.description);
    setPhoto(editing.photo ?? null);
    setPriceType(editing.priceType);
    setBasePrice(editing.basePrice != null ? String(editing.basePrice) : "");
    setIsActive(editing.isActive);
    setSchedules(buildScheduleFromService(editing.schedules));
    setCoverageUuids((editing.coverages ?? []).map((c) => c.uuid));
    setWorkUuid(editing.work?.uuid ?? "");
    const av: AttrValues = {};
    (editing.attributeValues ?? []).forEach((r) => {
      av[r.attributeKey] = {
        optionValues: r.optionValues ?? undefined,
        valueText: r.valueText ?? undefined,
        valueNumber: r.valueNumber ?? undefined,
        valueBool: r.valueBool ?? undefined,
      };
    });
    setAttrValues(av);
    setHydrated(true);
  }, [isEdit, editing, hydrated]);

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
      const url = await uploadFile({
        uri: asset.uri,
        name: asset.fileName ?? `banner-${Date.now()}.jpg`,
        type: asset.mimeType ?? "image/jpeg",
      });
      setPhoto(url);
    } catch (err: any) {
      toast.error(err.message || "No se pudo subir el banner.");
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
    } catch (err: any) {
      toast.error(err.message || "No se pudo guardar el servicio.");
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
