import React from "react";
import { MessageSquare, RotateCcw, Star } from "lucide-react-native";
import { View, Text } from "@/tw";
import Button from "@/components/ui/button";

interface Props {
  onOpenChat?: () => void;
  onReview?: () => void;
  onRebook?: () => void;
  onCancel?: () => void;
}

/**
 * Acciones disponibles según el estado (el padre pasa solo las que aplican).
 * Una sola CTA primaria: abrir el chat; calificar usa `accent`.
 */
const BookingActions: React.FC<Props> = ({ onOpenChat, onReview, onRebook, onCancel }) => {
  if (!onOpenChat && !onReview && !onRebook && !onCancel) return null;

  return (
    <View className="gap-3">
      {onOpenChat ? (
        <Button onPress={onOpenChat}>
          <MessageSquare color="#ffffff" size={18} />
          <Text className="font-sans-bold text-base text-white">Abrir chat</Text>
        </Button>
      ) : null}
      {onReview ? (
        <Button variant="accent" onPress={onReview}>
          <Star color="#ffffff" size={18} />
          <Text className="font-sans-bold text-base text-white">Calificar</Text>
        </Button>
      ) : null}
      {onRebook ? (
        <Button variant="secondary" onPress={onRebook}>
          <RotateCcw color="#1e1b2e" size={18} />
          <Text className="font-sans-bold text-base text-ink">Volver a contratar</Text>
        </Button>
      ) : null}
      {onCancel ? (
        <Button variant="secondary" onPress={onCancel}>
          <Text className="font-sans-bold text-base text-destructive">Cancelar reserva</Text>
        </Button>
      ) : null}
    </View>
  );
};

export default BookingActions;
