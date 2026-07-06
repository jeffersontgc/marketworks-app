import React from "react";
import { Switch as RNSwitch } from "react-native";
import { View, Text } from "@/tw";

interface Props {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  description?: string;
}

/** Toggle del sistema (port del `Switch` web): coral cuando está activo. */
const Switch: React.FC<Props> = ({ checked, onChange, label, description }) => {
  const toggle = (
    <RNSwitch
      value={checked}
      onValueChange={onChange}
      trackColor={{ false: "#1e1b2e26", true: "#ff6a4c" }}
      thumbColor="#ffffff"
      ios_backgroundColor="#1e1b2e26"
    />
  );

  if (!label) return toggle;

  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-1">
        <Text className="font-sans text-base font-medium text-ink">{label}</Text>
        {description ? (
          <Text className="mt-0.5 font-sans text-sm text-ink/55">{description}</Text>
        ) : null}
      </View>
      {toggle}
    </View>
  );
};

export default Switch;
