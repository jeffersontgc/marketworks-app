import React from "react";
import { Flag } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";

/** Entrada para reportar al profesional (confidencial). */
const BookingReportCard: React.FC<{ onReport: () => void }> = ({ onReport }) => (
  <View className="flex-row items-center justify-between gap-3 rounded-3xl border border-ink/10 bg-white p-5">
    <View className="flex-1 flex-row items-center gap-3">
      <View className="h-10 w-10 items-center justify-center rounded-2xl bg-destructive/10">
        <Flag color="#dc2626" size={18} />
      </View>
      <View className="flex-1">
        <Text className="font-sans-bold text-sm text-ink">¿Tuvo un problema?</Text>
        <Text className="font-sans text-xs text-ink/55">
          Reporte al profesional y lo revisamos de forma confidencial.
        </Text>
      </View>
    </View>
    <Pressable
      onPress={onReport}
      accessibilityRole="button"
      accessibilityLabel="Reportar al profesional"
      className="min-h-[44px] justify-center rounded-full border border-destructive/30 px-4 active:opacity-80"
    >
      <Text className="font-sans-bold text-sm text-destructive">Reportar</Text>
    </Pressable>
  </View>
);

export default BookingReportCard;
