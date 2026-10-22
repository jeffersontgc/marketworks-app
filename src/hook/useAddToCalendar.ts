import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import * as Calendar from "expo-calendar";
import { useToast } from "@/context/toast";
import React from "react";

export interface CalendarEventInput {
  title: string;
  startDate: Date;
  endDate: Date;
  notes?: string;
}

const IS_IOS = Platform.OS === "ios";

/**
 * Calendario donde guardar. iOS: el predeterminado (alcanza con acceso de
 * solo escritura). Android no tiene uno "del sistema": se elige el principal
 * que admita cambios, o el primero editable.
 */
const findWritableCalendar =
  async (): Promise<Calendar.ExpoCalendar | null> => {
    if (IS_IOS) return Calendar.getDefaultCalendarSync();
    const calendars = await Calendar.getCalendars();
    return (
      calendars.find(
        (calendar) => calendar.isPrimary && calendar.allowsModifications,
      ) ??
      calendars.find((calendar) => calendar.allowsModifications) ??
      null
    );
  };

/**
 * Agrega un evento al calendario del teléfono con el formulario nativo (el
 * usuario confirma o edita antes de guardar). Requiere dev build / APK:
 * `expo-calendar` es un módulo nativo y no está en Expo Go.
 */
export const useAddToCalendar = () => {
  const toast = useToast();
  const [isAdding, setIsAdding] = React.useState<boolean>(false);
  const isMountedRef = React.useRef(true);

  useEffect(
    () => () => {
      isMountedRef.current = false;
    },
    [],
  );

  const addToCalendar = useCallback(
    async (event: CalendarEventInput) => {
      setIsAdding(true);
      try {
        const permission = await Calendar.requestCalendarPermissions(IS_IOS);
        if (!permission.granted) {
          toast.warning(
            "Permita el acceso al calendario para guardar la cita.",
          );
          return;
        }
        const calendar = await findWritableCalendar();
        if (!calendar) {
          toast.warning("No encontramos un calendario donde guardar la cita.");
          return;
        }
        const result = await calendar.addEventWithForm(event);
        // Android siempre responde "done" (no informa si guardó o canceló).
        if (result.action === "saved")
          toast.success("Cita guardada en su calendario");
      } catch {
        toast.error("No se pudo abrir el calendario de su teléfono.");
      } finally {
        if (isMountedRef.current) setIsAdding(false);
      }
    },
    [toast],
  );

  return { addToCalendar, isAdding };
};
