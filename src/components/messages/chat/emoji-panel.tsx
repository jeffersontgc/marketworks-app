import React from "react";
import { View, Text, Pressable } from "@/tw";
import { CHAT_EMOJI_GROUPS } from "@/utils/data";

/** Panel de emojis del chat (agrupado); tocar uno lo inserta en el mensaje. */
const EmojiPanel: React.FC<{ onSelect: (emoji: string) => void }> = ({ onSelect }) => (
  <View className="gap-3 border-t border-ink/10 bg-white px-3 py-3">
    {CHAT_EMOJI_GROUPS.map((group) => (
      <View key={group.label} className="gap-1.5">
        <Text className="font-sans-bold text-[11px] uppercase tracking-wide text-ink/45">
          {group.label}
        </Text>
        <View className="flex-row flex-wrap">
          {group.emojis.map((emoji) => (
            <Pressable
              key={emoji}
              onPress={() => onSelect(emoji)}
              accessibilityRole="button"
              accessibilityLabel={`Insertar ${emoji}`}
              className="h-11 w-11 items-center justify-center rounded-xl active:bg-mist"
            >
              <Text className="text-2xl">{emoji}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    ))}
  </View>
);

export default EmojiPanel;
