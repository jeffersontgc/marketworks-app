import React from "react";
import { Modal as RNModal, Keyboard, Platform } from "react-native";
import { X } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

/**
 * Diálogo del sistema (port del `Modal` web): scrim + tarjeta + título + cerrar.
 * Cierra por backdrop o botón X. Sube la tarjeta cuando aparece el teclado para
 * que no tape los inputs (ej. PIN).
 */
const Modal: React.FC<Props> = ({ open, onClose, title, children }) => {
  const [kbHeight, setKbHeight] = React.useState<number>(0);

  React.useEffect(() => {
    if (!open) return;
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvt, (e) =>
      setKbHeight(e.endCoordinates.height),
    );
    const hideSub = Keyboard.addListener(hideEvt, () => setKbHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
      // Al cerrar con el teclado abierto no llega "hide": se limpia aquí.
      setKbHeight(0);
    };
  }, [open]);

  return (
    <RNModal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        onPress={onClose}
        style={{ paddingBottom: kbHeight, backgroundColor: "rgba(15,13,26,0.6)" }}
        className="flex-1 justify-end sm:items-center sm:justify-center"
      >
        {/* Detener la propagación: tocar la tarjeta no cierra */}
        <Pressable
          onPress={() => {}}
          className="w-full rounded-t-3xl bg-white p-6 sm:max-w-md sm:rounded-3xl"
        >
          {title ? (
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="font-display text-xl font-bold text-ink">
                {title}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
                onPress={onClose}
                className="h-9 w-9 items-center justify-center rounded-full"
              >
                <X size={20} color="#1e1b2e" />
              </Pressable>
            </View>
          ) : null}
          {children}
        </Pressable>
      </Pressable>
    </RNModal>
  );
};

export default Modal;
