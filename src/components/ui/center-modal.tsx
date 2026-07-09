import React from "react";
import { Modal as RNModal, ScrollView } from "react-native";
import { X } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

/**
 * Diálogo **centrado** con cuerpo scrollable. A diferencia del `Modal`
 * (bottom-sheet), este queda al centro y su contenido scrollea dentro de la
 * tarjeta (máx. 80% de alto) sin mover la pantalla de atrás. Cierra por backdrop
 * o X.
 */
const CenterModal: React.FC<Props> = ({ open, onClose, title, children }) => (
  <RNModal
    visible={open}
    transparent
    animationType="fade"
    onRequestClose={onClose}
    statusBarTranslucent
  >
    <View
      className="flex-1 items-center justify-center px-6"
      style={{ backgroundColor: "rgba(15,13,26,0.75)" }}
    >
      {/* Backdrop: cierra al tocar afuera */}
      <Pressable
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        onPress={onClose}
      />
      <View
        style={{ maxHeight: "80%" }}
        className="w-full max-w-md overflow-hidden rounded-3xl bg-white"
      >
        {title ? (
          <View className="flex-row items-center justify-between border-b border-ink/10 px-5 py-4">
            <Text className="flex-1 font-display text-xl text-ink" numberOfLines={1}>
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full active:bg-cloud"
            >
              <X size={20} color="#1e1b2e" />
            </Pressable>
          </View>
        ) : null}
        {/* flexShrink permite que el ScrollView scrollee dentro del máx. alto */}
        <ScrollView
          style={{ flexShrink: 1 }}
          contentContainerStyle={{ padding: 20 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
    </View>
  </RNModal>
);

export default CenterModal;
