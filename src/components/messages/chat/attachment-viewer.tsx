import React from "react";
import { Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { X } from "lucide-react-native";
import { View, Pressable } from "@/tw";
import { Image } from "@/tw/image";

interface Props {
  imageUrl: string | null;
  onClose: () => void;
}

/** Imagen del chat a pantalla completa (tocar o la X para cerrar). */
const AttachmentViewer: React.FC<Props> = ({ imageUrl, onClose }) => (
  <Modal
    visible={!!imageUrl}
    transparent
    animationType="fade"
    onRequestClose={onClose}
    statusBarTranslucent
  >
    <SafeAreaView style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.92)" }}>
      <View className="flex-row justify-end p-3">
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar imagen"
          className="h-11 w-11 items-center justify-center rounded-full bg-white/15 active:opacity-80"
        >
          <X color="#ffffff" size={22} />
        </Pressable>
      </View>
      <Pressable onPress={onClose} className="flex-1" accessibilityLabel="Cerrar imagen">
        {imageUrl ? (
          <Image
            source={imageUrl}
            style={{ width: "100%", height: "100%" }}
            contentFit="contain"
            accessibilityLabel="Imagen del chat"
          />
        ) : null}
      </Pressable>
    </SafeAreaView>
  </Modal>
);

export default AttachmentViewer;
