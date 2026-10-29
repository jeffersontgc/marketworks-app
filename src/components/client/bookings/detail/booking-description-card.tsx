import React from "react";
import { Text } from "@/tw";
import BookingSectionCard from "./booking-section-card";

/** Qué incluye el servicio contratado (la descripción no cabe en el recibo). */
const BookingDescriptionCard: React.FC<{ description: string }> = ({ description }) => (
  <BookingSectionCard label="Servicio">
    <Text className="mt-1.5 font-sans text-[13.5px] leading-relaxed text-ink/60">{description}</Text>
  </BookingSectionCard>
);

export default BookingDescriptionCard;
