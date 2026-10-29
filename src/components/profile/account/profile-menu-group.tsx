import React from "react";
import { ChevronRight } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import type { ProfileGroup, ProfileTone } from "./profile.types";

const BADGE_CLASS: Record<ProfileTone, { box: string; text: string; icon: string }> = {
  neutral: { box: "bg-cloud", text: "text-ink/60", icon: "#1e1b2e9e" },
  pro: { box: "bg-ink", text: "text-white", icon: "#ff6a4c" },
  ok: { box: "bg-ok-soft", text: "text-ok", icon: "#12805c" },
  warn: { box: "bg-[#fef3c7]", text: "text-[#b45309]", icon: "#b45309" },
  danger: { box: "bg-destructive/10", text: "text-destructive", icon: "#dc2626" },
};

/**
 * Grupo de opciones: rótulo + tarjeta blanca con filas (ícono con fondo coral
 * suave, título y una línea con información real).
 */
const ProfileMenuGroup: React.FC<{ group: ProfileGroup }> = ({ group }) => (
  <View>
    <Text className="mb-2 ml-1 mt-5 font-sans-bold text-[11.5px] uppercase tracking-wider text-ink/45">
      {group.title}
    </Text>
    <View className="overflow-hidden rounded-[22px] border border-ink/[0.06] bg-white">
      {group.rows.map((row, index) => {
        const badgeStyle = row.badge ? BADGE_CLASS[row.badge.tone] : null;
        return (
          <Pressable
            key={row.key}
            onPress={row.onPress}
            accessibilityRole="button"
            accessibilityLabel={[row.title, row.detail, row.badge?.label].filter(Boolean).join(", ")}
            className={`min-h-[60px] flex-row items-center gap-3 px-3.5 py-3 active:bg-cloud ${
              index === 0 ? "" : "border-t border-ink/[0.06]"
            }`}
          >
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-coral-soft">
              <row.icon color="#f2552f" size={19} />
            </View>
            <View className="min-w-0 flex-1">
              <Text className="font-sans-medium text-[15px] text-ink">{row.title}</Text>
              {row.detail ? (
                <Text className="mt-px font-sans text-[12.5px] text-ink/60" numberOfLines={1}>
                  {row.detail}
                </Text>
              ) : null}
            </View>
            {row.badge && badgeStyle ? (
              <View className={`flex-row items-center gap-1 rounded-full px-2 py-[3px] ${badgeStyle.box}`}>
                {row.badge.icon ? <row.badge.icon color={badgeStyle.icon} size={11} /> : null}
                <Text className={`font-sans-bold text-[11px] ${badgeStyle.text}`}>{row.badge.label}</Text>
              </View>
            ) : (
              <ChevronRight color="#1e1b2e7a" size={18} />
            )}
          </Pressable>
        );
      })}
    </View>
  </View>
);

export default ProfileMenuGroup;
