import React from "react";
import { ChevronRight } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import type { CompletionStep } from "./profile.types";

interface ProfileCompletionCardProps {
  title: string;
  steps: CompletionStep[];
}

/** Lo que falta para completar el perfil, con progreso. Desaparece al completarlo. */
const ProfileCompletionCard: React.FC<ProfileCompletionCardProps> = ({ title, steps }) => {
  const pendingSteps = steps.filter((step) => !step.isDone);
  if (pendingSteps.length === 0) return null;
  const doneCount = steps.length - pendingSteps.length;
  const progress = doneCount / steps.length;

  return (
    <View className="rounded-[22px] border border-ink/[0.06] bg-white px-4 py-3.5">
      <View className="flex-row items-center justify-between">
        <Text className="font-sans-bold text-[14.5px] text-ink">{title}</Text>
        <Text className="font-sans-bold text-[12.5px] text-coral-dark">
          {`${doneCount} de ${steps.length}`}
        </Text>
      </View>
      <View
        className="mb-3 mt-2.5 h-1.5 overflow-hidden rounded-[3px] bg-cloud"
        accessible
        accessibilityLabel={`${doneCount} de ${steps.length} pasos completos`}
      >
        <View className="h-1.5 rounded-[3px] bg-coral" style={{ width: `${progress * 100}%` }} />
      </View>
      <View className="gap-2">
        {pendingSteps.map((step) => (
          <Pressable
            key={step.key}
            onPress={step.onPress}
            accessibilityRole="button"
            className="min-h-[44px] flex-row items-center gap-2.5 rounded-[14px] bg-coral-soft px-3 py-2.5 active:opacity-80"
          >
            <step.icon color="#f2552f" size={17} />
            <Text className="flex-1 font-sans-bold text-[13.5px] text-ink">{step.label}</Text>
            <ChevronRight color="#f2552f" size={17} />
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export default ProfileCompletionCard;
