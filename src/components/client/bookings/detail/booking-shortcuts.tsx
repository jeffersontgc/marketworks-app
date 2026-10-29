import React from "react";
import { ActivityIndicator } from "react-native";
import {
  CalendarPlus,
  MessageCircle,
  MessageCircleMore,
  Phone,
  RotateCcw,
  UserRound,
  type LucideIcon,
} from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";

const MAX_SHORTCUTS = 4;
const WHATSAPP_TEXT_COLOR = "#128c4a";

type ShortcutVariant = "default" | "whatsapp";

interface Shortcut {
  key: string;
  label: string;
  icon: LucideIcon;
  variant: ShortcutVariant;
  onPress: () => void;
  isLoading?: boolean;
}

const TILE_CLASS = "bg-white border border-ink/[0.06]";
const TEXT_CLASS: Record<ShortcutVariant, string> = {
  default: "text-ink",
  whatsapp: "text-[#128c4a]",
};
const ICON_COLOR: Record<ShortcutVariant, string> = {
  default: "#1e1b2e",
  whatsapp: WHATSAPP_TEXT_COLOR,
};

interface BookingShortcutsProps {
  /** Cada acción llega solo si aplica al estado de la reserva. */
  onRebook?: () => void;
  onCall?: () => void;
  onWhatsapp?: () => void;
  onChat?: () => void;
  onAddToCalendar?: () => void;
  isAddingToCalendar: boolean;
  onOpenProfile: () => void;
}

/**
 * Grilla de accesos (propuesta B): hasta 4, en orden de importancia para el
 * estado. Calificar y "Volver a contratar" tras cancelar viven en la historia.
 */
const BookingShortcuts: React.FC<BookingShortcutsProps> = ({
  onRebook,
  onCall,
  onWhatsapp,
  onChat,
  onAddToCalendar,
  isAddingToCalendar,
  onOpenProfile,
}) => {
  const candidates: (Shortcut | null)[] = [
    onRebook
      ? { key: "rebook", label: "Repetir", icon: RotateCcw, variant: "default", onPress: onRebook }
      : null,
    onCall ? { key: "call", label: "Llamar", icon: Phone, variant: "default", onPress: onCall } : null,
    onWhatsapp
      ? { key: "whatsapp", label: "WhatsApp", icon: MessageCircleMore, variant: "whatsapp", onPress: onWhatsapp }
      : null,
    onChat ? { key: "chat", label: "Chat", icon: MessageCircle, variant: "default", onPress: onChat } : null,
    onAddToCalendar
      ? {
          key: "calendar",
          label: "Calendario",
          icon: CalendarPlus,
          variant: "default",
          onPress: onAddToCalendar,
          isLoading: isAddingToCalendar,
        }
      : null,
    { key: "profile", label: "Perfil", icon: UserRound, variant: "default", onPress: onOpenProfile },
  ];
  const shortcuts = candidates
    .filter((shortcut): shortcut is Shortcut => shortcut !== null)
    .slice(0, MAX_SHORTCUTS);

  return (
    <View className="flex-row gap-2">
      {shortcuts.map((shortcut) => (
        <Pressable
          key={shortcut.key}
          onPress={shortcut.onPress}
          disabled={shortcut.isLoading}
          accessibilityRole="button"
          accessibilityLabel={shortcut.label}
          className={`min-h-[72px] flex-1 items-center justify-center gap-1.5 rounded-2xl px-1 py-3 active:opacity-80 ${TILE_CLASS}`}
        >
          {shortcut.isLoading ? (
            <ActivityIndicator size="small" color={ICON_COLOR[shortcut.variant]} />
          ) : (
            <shortcut.icon color={ICON_COLOR[shortcut.variant]} size={20} />
          )}
          <Text className={`font-sans-bold text-[11.5px] ${TEXT_CLASS[shortcut.variant]}`} numberOfLines={1}>
            {shortcut.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};

export default BookingShortcuts;
