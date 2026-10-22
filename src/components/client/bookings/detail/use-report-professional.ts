import React from "react";
import { useMutation } from "@apollo/client";
import { useToast } from "@/context/toast";
import { friendlyError } from "@/lib/errors";
import { CREATE_USER_REPORT } from "@/utils/querys";

/** Reporte del profesional de una reserva (quien reporta sale del token). */
export const useReportProfessional = (bookingUuid?: string, professionalUuid?: string) => {
  const toast = useToast();
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [reason, setReason] = React.useState<string>("");
  const [description, setDescription] = React.useState<string>("");

  const [createReport, { loading: isSubmitting }] = useMutation(CREATE_USER_REPORT);

  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);

  const submit = async () => {
    if (!bookingUuid || !professionalUuid) return;
    if (!reason) {
      toast.warning("Elija un motivo");
      return;
    }
    try {
      await createReport({
        variables: {
          input: {
            reportedUuid: professionalUuid,
            bookingUuid,
            reason,
            description: description.trim() || null,
          },
        },
      });
      toast.success("Reporte enviado. Lo revisaremos de forma confidencial.");
      setIsOpen(false);
      setReason("");
      setDescription("");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo enviar el reporte."));
    }
  };

  return {
    isOpen,
    open,
    close,
    reason,
    setReason,
    description,
    setDescription,
    isSubmitting,
    submit,
  };
};

export type ReportProfessionalApi = ReturnType<typeof useReportProfessional>;
