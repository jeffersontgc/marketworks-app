import React from "react";
import { Clock, MapPinned } from "lucide-react-native";
import { View, Text } from "@/tw";
import { WEEK_DAYS } from "@/utils/data";
import { renderAttrValue, type AttrValue, type ServiceScheduleRow } from "@/utils/utils";
import type { ServiceCoverageItem, ServiceDetail } from "./types";

const CARD_CLASS = "rounded-3xl border border-ink/10 bg-white p-5";

const getWeekDayLabel = (dayOfWeek: string): string =>
  WEEK_DAYS.find((weekDay) => weekDay.value === dayOfWeek)?.label ?? dayOfWeek;

interface ServiceInfoTabProps {
  service: ServiceDetail;
  detailValues: AttrValue[];
  enabledDays: ServiceScheduleRow[];
  coverages: ServiceCoverageItem[];
  isNationwide: boolean;
}

/** Pestaña "Información": sobre el profesional, descripción, especialidad, cobertura y horario. */
const ServiceInfoTab: React.FC<ServiceInfoTabProps> = ({
  service,
  detailValues,
  enabledDays,
  coverages,
  isNationwide,
}) => (
  <View className="gap-4">
    {service.professional.description ? (
      <View className={CARD_CLASS}>
        <Text className="font-sans-bold text-ink">Sobre el profesional</Text>
        <Text className="mt-2 font-sans text-sm leading-relaxed text-ink/70">
          {service.professional.description}
        </Text>
      </View>
    ) : null}

    <View className={CARD_CLASS}>
      <Text className="font-sans-bold text-ink">{service.title}</Text>
      {service.description ? (
        <Text className="mt-2 font-sans text-sm leading-relaxed text-ink/70">
          {service.description}
        </Text>
      ) : null}
    </View>

    {detailValues.length > 0 ? (
      <View className={CARD_CLASS}>
        <Text className="font-sans-bold text-ink">Especialidad y detalles</Text>
        <View className="mt-3 gap-3">
          {detailValues.map((value) => (
            <View key={value.attributeKey}>
              <Text className="font-sans-bold text-xs uppercase tracking-wide text-ink/45">
                {value.attribute?.label ?? value.attributeKey}
              </Text>
              <Text className="mt-1 font-sans-medium text-sm text-ink">
                {renderAttrValue(value)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    ) : null}

    {coverages.length > 0 ? (
      <View className={CARD_CLASS}>
        <View className="flex-row items-center gap-2">
          <MapPinned color="#1e1b2e80" size={16} />
          <Text className="font-sans-bold text-ink">Zonas de cobertura</Text>
        </View>
        <View className="mt-3 flex-row flex-wrap gap-2">
          {isNationwide ? (
            <View className="rounded-full bg-mist px-3 py-1">
              <Text className="font-sans text-sm text-ink/70">Cobertura nacional</Text>
            </View>
          ) : (
            coverages.map((coverage) => (
              <View key={coverage.uuid} className="rounded-full bg-mist px-3 py-1">
                <Text className="font-sans text-sm text-ink/70">
                  {coverage.label || "Zona"}
                </Text>
              </View>
            ))
          )}
        </View>
      </View>
    ) : null}

    {enabledDays.length > 0 ? (
      <View className={CARD_CLASS}>
        <View className="flex-row items-center gap-2">
          <Clock color="#1e1b2e80" size={16} />
          <Text className="font-sans-bold text-ink">Horario de atención</Text>
        </View>
        <View className="mt-3 gap-2">
          {enabledDays.map((day) => (
            <View
              key={day.dayOfWeek}
              className="flex-row items-center justify-between border-b border-ink/5 pb-2"
            >
              <Text className="font-sans text-sm text-ink/70">
                {getWeekDayLabel(day.dayOfWeek)}
              </Text>
              <Text className="font-sans-medium text-sm text-ink">
                {day.startTime} – {day.endTime}
              </Text>
            </View>
          ))}
        </View>
      </View>
    ) : null}
  </View>
);

export default ServiceInfoTab;
