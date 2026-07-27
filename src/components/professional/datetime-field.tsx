import React from "react";
import { Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Calendar } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { weekdayLongDate, timeLabel } from "@/utils/utils";

interface Props {
  label: string;
  value: Date | null;
  onChange: (d: Date) => void;
  minimumDate?: Date;
}

/**
 * Campo de fecha + hora. En iOS usa un solo picker `datetime`; en Android encadena
 * date → time (Android no soporta datetime en un solo picker).
 */
const DateTimeField: React.FC<Props> = ({ label, value, onChange, minimumDate }) => {
  const [mode, setMode] = React.useState<null | "date" | "time" | "datetime">(null);
  const [temp, setTemp] = React.useState<Date | null>(null);

  const open = () => {
    setTemp(value ?? new Date());
    setMode(Platform.OS === "ios" ? "datetime" : "date");
  };

  const handleChange = (_: unknown, d?: Date) => {
    if (!d) {
      setMode(null);
      return;
    }
    if (mode === "datetime") {
      setMode(null);
      onChange(d);
      return;
    }
    const base = new Date(temp ?? new Date());
    if (mode === "date") {
      base.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
      setTemp(base);
      setMode("time"); // Android: ahora la hora
    } else {
      base.setHours(d.getHours(), d.getMinutes(), 0, 0);
      setMode(null);
      onChange(base);
    }
  };

  return (
    <View>
      <Text className="mb-2 font-sans-medium text-sm text-ink">{label}</Text>
      <Pressable
        onPress={open}
        className="min-h-[50px] flex-row items-center gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4"
      >
        <Calendar color="#1e1b2e80" size={18} />
        <Text
          className={`font-sans text-base ${value ? "text-ink" : "text-ink/45"}`}
        >
          {value
            ? `${weekdayLongDate(value.toISOString())}, ${timeLabel(value.toISOString())}`
            : "Seleccione fecha y hora"}
        </Text>
      </Pressable>
      {mode ? (
        <DateTimePicker
          value={temp ?? new Date()}
          mode={mode}
          minimumDate={mode === "time" ? undefined : minimumDate}
          onChange={handleChange}
        />
      ) : null}
    </View>
  );
};

export default DateTimeField;
