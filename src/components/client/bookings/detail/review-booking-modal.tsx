import React from "react";
import { View, Text } from "@/tw";
import Modal from "@/components/ui/modal";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import StarRating from "@/components/ui/star-rating";
import type { ReviewBookingApi } from "./use-review-booking";

const MAX_COMMENT_LENGTH = 1000;
const RATING_STAR_SIZE = 36;

/** Calificación del profesional al terminar el trabajo. */
const ReviewBookingModal: React.FC<{ review: ReviewBookingApi }> = ({ review }) => (
  <Modal open={review.isOpen} onClose={review.close} title="Calificar al profesional">
    <Text className="font-sans text-sm text-ink/70">¿Cómo fue su experiencia?</Text>
    <View className="mt-3">
      <StarRating rating={review.rating} size={RATING_STAR_SIZE} onChange={review.setRating} />
    </View>
    <TextField
      className="mt-4"
      label="Comentario (opcional)"
      multiline
      textAlignVertical="top"
      maxLength={MAX_COMMENT_LENGTH}
      placeholder="Cuente cómo le fue"
      value={review.comment}
      onChangeText={review.setComment}
    />
    <Button
      className="mt-4"
      fullWidth
      loading={review.isSubmitting}
      loadingText="Enviando…"
      onPress={review.submit}
    >
      Enviar reseña
    </Button>
  </Modal>
);

export default ReviewBookingModal;
