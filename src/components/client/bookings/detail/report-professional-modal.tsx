import React from "react";
import { REPORT_REASONS } from "@/utils/data";
import Modal from "@/components/ui/modal";
import Button from "@/components/ui/button";
import Combobox from "@/components/ui/combobox";
import TextField from "@/components/ui/text-field";
import type { ReportProfessionalApi } from "./use-report-professional";

const MAX_DESCRIPTION_LENGTH = 1000;

/** Reporte confidencial del profesional: motivo + detalles opcionales. */
const ReportProfessionalModal: React.FC<{ report: ReportProfessionalApi }> = ({ report }) => (
  <Modal open={report.isOpen} onClose={report.close} title="Reportar al profesional">
    <Combobox
      label="Motivo"
      options={REPORT_REASONS}
      value={report.reason}
      onChange={(value) => report.setReason(value as string)}
      placeholder="Elija un motivo"
    />
    <TextField
      className="mt-4"
      label="Detalles (opcional)"
      multiline
      textAlignVertical="top"
      maxLength={MAX_DESCRIPTION_LENGTH}
      placeholder="Cuéntenos qué pasó"
      value={report.description}
      onChangeText={report.setDescription}
    />
    <Button
      className="mt-4"
      fullWidth
      loading={report.isSubmitting}
      loadingText="Enviando…"
      onPress={report.submit}
    >
      Enviar reporte
    </Button>
  </Modal>
);

export default ReportProfessionalModal;
