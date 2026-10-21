import React from "react";
import { View, Text, Pressable } from "@/tw";
import type { ServiceDetailTab } from "./types";

const TABS: ServiceDetailTab[] = ["info", "reviews"];

interface ServiceDetailTabsProps {
  activeTab: ServiceDetailTab;
  reviewsCount: number;
  onChange: (tab: ServiceDetailTab) => void;
}

/** Selector de pestañas Información / Reseñas del detalle de servicio. */
const ServiceDetailTabs: React.FC<ServiceDetailTabsProps> = ({
  activeTab,
  reviewsCount,
  onChange,
}) => (
  <View className="flex-row rounded-2xl bg-mist p-1" accessibilityRole="tablist">
    {TABS.map((tab) => {
      const isActive = activeTab === tab;
      const label =
        tab === "info" ? "Información" : `Reseñas${reviewsCount ? ` (${reviewsCount})` : ""}`;
      return (
        <Pressable
          key={tab}
          onPress={() => onChange(tab)}
          accessibilityRole="tab"
          accessibilityState={{ selected: isActive }}
          className={`flex-1 items-center rounded-xl py-2.5 ${isActive ? "bg-white" : ""}`}
        >
          <Text
            className={`font-sans-bold text-sm ${isActive ? "text-ink" : "text-ink/50"}`}
          >
            {label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

export default ServiceDetailTabs;
