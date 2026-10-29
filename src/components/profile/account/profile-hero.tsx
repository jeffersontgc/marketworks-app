import React from "react";
import { Camera, Check, Pencil, Star } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { getInitials } from "@/utils/utils";
import type { ProfileChip, ProfileScreenData, ProfileStat, ProfileTone } from "./profile.types";

const AVATAR_SIZE = 64;

const CHIP_CLASS: Record<ProfileTone, { box: string; text: string; icon: string }> = {
  neutral: { box: "bg-white/10", text: "text-white/85", icon: "#ffffffd9" },
  pro: { box: "bg-coral", text: "text-white", icon: "#ffffff" },
  ok: { box: "bg-ok/25", text: "text-[#8ee3c0]", icon: "#8ee3c0" },
  warn: { box: "bg-[#f59e0b]/20", text: "text-[#fcd38d]", icon: "#fcd38d" },
  danger: { box: "bg-destructive/25", text: "text-[#fca5a5]", icon: "#fca5a5" },
};

const HeroChip: React.FC<{ chip: ProfileChip }> = ({ chip }) => {
  const style = CHIP_CLASS[chip.tone];
  return (
    <View className={`flex-row items-center gap-1 rounded-full px-[9px] py-1 ${style.box}`}>
      <chip.icon color={style.icon} size={12} />
      <Text className={`font-sans-bold text-[11.5px] ${style.text}`}>{chip.label}</Text>
    </View>
  );
};

const HeroStat: React.FC<{ stat: ProfileStat; isFirst: boolean }> = ({ stat, isFirst }) => (
  <View
    className={`flex-1 items-center px-1 py-3 ${isFirst ? "" : "border-l border-white/10"}`}
    accessible
    accessibilityLabel={`${stat.value} ${stat.label}`}
  >
    <View className="flex-row items-center gap-1">
      {stat.isRating ? <Star color="#f5a524" fill="#f5a524" size={15} /> : null}
      <Text className="font-display text-xl text-white">{stat.value}</Text>
    </View>
    <Text className="mt-0.5 text-center font-sans-medium text-[11px] text-white/65">{stat.label}</Text>
  </View>
);

type ProfileHeroProps = Pick<ProfileScreenData, "identity" | "chips" | "stats" | "onEditProfile">;

/**
 * Tarjeta oscura con brillo coral (la misma de "Su próxima reserva"): quién es,
 * su estado y tres números, con acceso a editar sus datos.
 */
const ProfileHero: React.FC<ProfileHeroProps> = ({ identity, chips, stats, onEditProfile }) => {
  const fullName = `${identity.firstname ?? ""} ${identity.lastname ?? ""}`.trim();
  return (
    <View className="overflow-hidden rounded-3xl bg-ink p-[18px]">
      <View className="absolute -right-20 -top-[90px] h-[220px] w-[220px] rounded-full bg-coral/20" />
      <View className="absolute -right-10 -top-[50px] h-[140px] w-[140px] rounded-full bg-coral/25" />

      <View className="flex-row items-center gap-3.5">
        <Pressable
          onPress={onEditProfile}
          accessibilityRole="button"
          accessibilityLabel="Cambiar foto de perfil"
          style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
        >
          <View
            className="items-center justify-center overflow-hidden rounded-full border-[3px] border-white/15 bg-ink-2"
            style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
          >
            {identity.pictureProfile ? (
              <Image source={identity.pictureProfile} style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }} />
            ) : (
              <Text className="font-display text-[22px] text-white">
                {getInitials(identity.firstname, identity.lastname)}
              </Text>
            )}
          </View>
          <View className="absolute -bottom-1 -right-1 h-[26px] w-[26px] items-center justify-center rounded-full border-2 border-ink bg-coral">
            <Camera color="#ffffff" size={13} />
          </View>
        </Pressable>

        <View className="min-w-0 flex-1">
          <View className="flex-row items-center gap-1.5">
            <Text className="shrink font-display text-xl text-white" numberOfLines={1}>
              {fullName}
            </Text>
            {identity.isVerified ? (
              <View
                className="h-4 w-4 items-center justify-center rounded-full bg-coral"
                accessible
                accessibilityLabel="Verificado"
              >
                <Check color="#ffffff" size={10} strokeWidth={3} />
              </View>
            ) : null}
          </View>
          <Text className="mt-0.5 font-sans text-[13px] text-white/70" numberOfLines={1}>
            {identity.contactLine}
          </Text>
          {chips.length > 0 ? (
            <View className="mt-2 flex-row flex-wrap gap-1.5">
              {chips.map((chip) => (
                <HeroChip key={chip.key} chip={chip} />
              ))}
            </View>
          ) : null}
        </View>
      </View>

      <View className="mt-4 flex-row rounded-2xl bg-white/10">
        {stats.map((stat, index) => (
          <HeroStat key={stat.key} stat={stat} isFirst={index === 0} />
        ))}
      </View>

      <Pressable
        onPress={onEditProfile}
        accessibilityRole="button"
        className="mt-3 min-h-[44px] flex-row items-center justify-center gap-1.5 rounded-[14px] bg-white/10 active:opacity-80"
      >
        <Pencil color="#ff6a4c" size={16} />
        <Text className="font-sans-bold text-sm text-white">Editar mis datos</Text>
      </Pressable>
    </View>
  );
};

export default ProfileHero;
