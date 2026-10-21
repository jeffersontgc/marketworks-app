import React from "react";
import { Star } from "lucide-react-native";
import { View, Text } from "@/tw";
import { Image } from "@/tw/image";
import { dayMonthYear, getInitials } from "@/utils/utils";
import type { ServiceReview } from "./types";

const STAR_POSITIONS = [1, 2, 3, 4, 5];
const CORAL = "#ff6a4c";

const Stars: React.FC<{ rating: number }> = ({ rating }) => (
  <View
    className="flex-row gap-0.5"
    accessible
    accessibilityLabel={`${rating} de 5 estrellas`}
  >
    {STAR_POSITIONS.map((position) => (
      <Star
        key={position}
        color={CORAL}
        fill={position <= rating ? CORAL : "transparent"}
        size={13}
      />
    ))}
  </View>
);

const ReviewCard: React.FC<{ review: ServiceReview }> = ({ review }) => (
  <View className="rounded-3xl border border-ink/10 bg-white p-5">
    <View className="flex-row items-center gap-3">
      <View className="h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-mist">
        {review.client.pictureProfile ? (
          <Image source={review.client.pictureProfile} style={{ width: 40, height: 40 }} />
        ) : (
          <Text className="font-sans-bold text-xs text-ink/50">
            {getInitials(review.client.firstname, review.client.lastname) || "?"}
          </Text>
        )}
      </View>
      <View className="flex-1">
        <Text className="font-sans-bold text-ink" numberOfLines={1}>
          {review.client.firstname} {review.client.lastname}
        </Text>
        <View className="mt-0.5 flex-row items-center gap-2">
          <Stars rating={review.rating} />
          <Text className="font-sans text-xs text-ink/45">
            {dayMonthYear(review.createdAt)}
          </Text>
        </View>
      </View>
    </View>
    {review.booking?.service?.title ? (
      <Text className="mt-2 font-sans text-xs text-ink/45">
        Servicio: {review.booking.service.title}
      </Text>
    ) : null}
    {review.comment ? (
      <Text className="mt-2 font-sans text-sm leading-relaxed text-ink/75">
        {review.comment}
      </Text>
    ) : null}
    {review.replyText ? (
      <View className="mt-3 rounded-2xl bg-mist p-3">
        <Text className="font-sans-bold text-xs text-ink/60">Respuesta del profesional</Text>
        <Text className="mt-1 font-sans text-sm text-ink/75">{review.replyText}</Text>
      </View>
    ) : null}
  </View>
);

/** Pestaña "Reseñas": reseñas recibidas por el profesional. */
const ServiceReviewsTab: React.FC<{ reviews: ServiceReview[] }> = ({ reviews }) => {
  if (reviews.length === 0) {
    return (
      <View className="rounded-3xl border border-dashed border-ink/15 bg-white p-8">
        <Text className="text-center font-sans-bold text-ink">Aún no hay reseñas</Text>
        <Text className="mt-1 text-center font-sans text-sm text-ink/60">
          Este profesional todavía no recibió reseñas.
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-3">
      {reviews.map((review) => (
        <ReviewCard key={review.uuid} review={review} />
      ))}
    </View>
  );
};

export default ServiceReviewsTab;
