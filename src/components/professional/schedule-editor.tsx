import React from "react";
import { View, Text } from "@/tw";
import Switch from "@/components/ui/switch";
import Combobox from "@/components/ui/combobox";
import { WEEK_DAYS, TIME_OPTIONS, type DaySchedule } from "@/utils/data";

interface Props {
  value: DaySchedule[];
  onChange: (next: DaySchedule[]) => void;
}

/** Editor de horario por día (port del `ScheduleEditor` web). */
const ScheduleEditor: React.FC<Props> = ({ value, onChange }) => {
  const update = (dayOfWeek: string, patch: Partial<DaySchedule>) => {
    onChange(value.map((d) => (d.dayOfWeek === dayOfWeek ? { ...d, ...patch } : d)));
  };
  const byDay = (key: string) =>
    value.find((d) => d.dayOfWeek === key) ?? {
      dayOfWeek: key,
      enabled: false,
      startTime: "08:00",
      endTime: "17:00",
    };

  return (
    <View className="rounded-2xl border border-ink/10">
      {WEEK_DAYS.map((day, i) => {
        const d = byDay(day.value);
        return (
          <View
            key={day.value}
            className={`gap-3 p-3 ${i > 0 ? "border-t border-ink/10" : ""}`}
          >
            <View className="flex-row items-center gap-3">
              <Switch
                checked={d.enabled}
                onChange={(checked) => update(day.value, { enabled: checked })}
              />
              <Text
                className={`font-sans text-sm font-medium ${
                  d.enabled ? "text-ink" : "text-ink/45"
                }`}
              >
                {day.label}
              </Text>
            </View>

            {d.enabled ? (
              <View className="flex-row items-center gap-2">
                <View className="flex-1">
                  <Combobox
                    hideLabel
                    label={`Inicio ${day.label}`}
                    options={TIME_OPTIONS}
                    value={d.startTime}
                    onChange={(v) => update(day.value, { startTime: v as string })}
                  />
                </View>
                <Text className="font-sans text-sm text-ink/45">a</Text>
                <View className="flex-1">
                  <Combobox
                    hideLabel
                    label={`Fin ${day.label}`}
                    options={TIME_OPTIONS}
                    value={d.endTime}
                    onChange={(v) => update(day.value, { endTime: v as string })}
                  />
                </View>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
};

export default ScheduleEditor;
