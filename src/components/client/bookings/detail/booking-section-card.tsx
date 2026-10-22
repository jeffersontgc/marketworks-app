import React from "react";
import clsx from "clsx";
import { View, Text } from "@/tw";

interface Props {
  /** Rótulo en mayúsculas sobre el contenido (opcional). */
  label?: string;
  className?: string;
  children: React.ReactNode;
}

/** Tarjeta blanca estándar de las secciones del detalle de reserva. */
const BookingSectionCard: React.FC<Props> = ({ label, className, children }) => (
  <View className={clsx("rounded-3xl border border-ink/10 bg-white p-5", className)}>
    {label ? (
      <Text className="font-sans-bold text-xs uppercase tracking-wide text-ink/45">
        {label}
      </Text>
    ) : null}
    {children}
  </View>
);

export default BookingSectionCard;
