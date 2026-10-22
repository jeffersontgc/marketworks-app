import React from "react";
import { View, Text } from "@/tw";
import { formatBookingPrice } from "@/utils/utils";
import BookingSectionCard from "./booking-section-card";
import type { ClientBookingDetail } from "./types";

/**
 * Servicio contratado + pago acordado. Apilados (no en dos columnas): la
 * descripción larga no cabía junto al precio en pantallas angostas.
 */
const BookingSummaryCard: React.FC<{ booking: ClientBookingDetail }> = ({ booking }) => {
  const description = booking.service?.description ?? booking.description;

  return (
    <BookingSectionCard label="Servicio">
      <Text className="mt-2 font-sans-bold text-ink">
        {booking.service?.title ?? booking.title}
      </Text>
      {description ? (
        <Text className="mt-1.5 font-sans text-sm leading-relaxed text-ink/65">
          {description}
        </Text>
      ) : null}

      <View className="mt-4 border-t border-ink/10 pt-4">
        <Text className="font-sans-bold text-xs uppercase tracking-wide text-ink/45">Pago</Text>
        <View className="mt-2 flex-row items-end gap-2">
          <Text className="font-display text-2xl text-ink">
            {formatBookingPrice(booking.totalPrice)}
          </Text>
          {booking.service?.priceType ? (
            <Text className="pb-1 font-sans text-sm text-ink/55">
              {booking.service.priceType}
            </Text>
          ) : null}
        </View>
        <Text className="mt-2 font-sans text-xs text-ink/45">
          El precio final se acuerda por chat. Sin comisiones.
        </Text>
      </View>
    </BookingSectionCard>
  );
};

export default BookingSummaryCard;
