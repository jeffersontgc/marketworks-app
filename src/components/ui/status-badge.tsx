import React from "react";
import clsx from "clsx";
import { View, Text } from "@/tw";
import { BookingStatus } from "@/graphql/enums";

interface Meta {
  label: string;
  pill: string;
  text: string;
  dot: string;
}

/** Etiqueta + colores por estado. Compartido entre cliente y profesional. */
const META: Record<BookingStatus, Meta> = {
  [BookingStatus.Pending]: {
    label: "Solicitada",
    pill: "bg-amber-100",
    text: "text-amber-700",
    dot: "bg-amber-500",
  },
  [BookingStatus.Accepted]: {
    label: "Aceptada",
    pill: "bg-blue-100",
    text: "text-blue-700",
    dot: "bg-blue-500",
  },
  [BookingStatus.OnTheWay]: {
    label: "En camino",
    pill: "bg-violet-100",
    text: "text-violet-700",
    dot: "bg-violet-500",
  },
  [BookingStatus.InProgress]: {
    label: "En progreso",
    pill: "bg-coral/10",
    text: "text-coral",
    dot: "bg-coral",
  },
  [BookingStatus.Completed]: {
    label: "Completada",
    pill: "bg-emerald-100",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  [BookingStatus.Cancelled]: {
    label: "Cancelada",
    pill: "bg-red-100",
    text: "text-red-700",
    dot: "bg-red-500",
  },
};

export const STATUS_LABEL = (s: BookingStatus): string => META[s]?.label ?? s;

interface Props {
  status: BookingStatus;
  size?: "sm" | "md";
  className?: string;
}

/** Badge de estado de reserva (port del `StatusBadge` web). */
const StatusBadge: React.FC<Props> = ({ status, size = "md", className }) => {
  const m = META[status];
  if (!m) return null;
  const sm = size === "sm";
  return (
    <View
      className={clsx(
        "flex-row items-center self-start rounded-full",
        sm ? "gap-1 px-2 py-0.5" : "gap-1.5 px-3 py-1",
        m.pill,
        className,
      )}
    >
      <View
        className={clsx("rounded-full", m.dot, sm ? "h-1.5 w-1.5" : "h-2 w-2")}
      />
      <Text
        className={clsx("font-sans font-bold", sm ? "text-xs" : "text-sm", m.text)}
      >
        {m.label}
      </Text>
    </View>
  );
};

export default StatusBadge;
