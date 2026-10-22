import React from "react";
import { View, Text } from "@/tw";
import StarRating from "@/components/ui/star-rating";
import BookingSectionCard from "./booking-section-card";
import type { ClientBookingDetail } from "./types";

type BookingReview = NonNullable<ClientBookingDetail["review"]>;

/** La reseña que dejó el cliente y, si hay, la respuesta del profesional. */
const BookingReviewCard: React.FC<{ review: BookingReview }> = ({ review }) => (
  <BookingSectionCard>
    <Text className="font-sans-bold text-sm text-ink">Su reseña</Text>
    <View className="mt-2">
      <StarRating rating={review.rating} size={16} />
    </View>
    {review.comment ? (
      <Text className="mt-2 font-sans text-sm text-ink/70">{review.comment}</Text>
    ) : null}
    {review.replyText ? (
      <View className="mt-3 rounded-2xl bg-mist p-3">
        <Text className="font-sans-bold text-xs text-ink/60">Respuesta del profesional</Text>
        <Text className="mt-1 font-sans text-sm text-ink/75">{review.replyText}</Text>
      </View>
    ) : null}
  </BookingSectionCard>
);

export default BookingReviewCard;
