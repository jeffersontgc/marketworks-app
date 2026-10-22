import React from "react";
import { View, Text } from "@/tw";
import { CANCELLATION_REASONS } from "@/utils/data";
import type { BookingCancellationReason } from "@/graphql/enums";
import Modal from "@/components/ui/modal";
import Button from "@/components/ui/button";
import Combobox from "@/components/ui/combobox";
import TextField from "@/components/ui/text-field";
import type { CancelBookingApi } from "./use-cancel-booking";

const MAX_NOTE_LENGTH = 500;

/** Confirmación de cancelación: motivo (obligatorio) + nota opcional para el profesional. */
const CancelBookingModal: React.FC<{ cancel: CancelBookingApi }> = ({ cancel }) => (
  <Modal open={cancel.isOpen} onClose={cancel.close} title="Cancelar reserva">
    <Text className="font-sans text-sm text-ink/70">
      El profesional verá el motivo. Esta acción no se puede deshacer.
    </Text>
    <View className="mt-4 gap-4">
      <Combobox
        label="Motivo"
        options={CANCELLATION_REASONS}
        value={cancel.reason}
        onChange={(value) => cancel.setReason(value as BookingCancellationReason)}
        placeholder="Elija un motivo"
      />
      <TextField
        label="Comentario para el profesional (opcional)"
        multiline
        textAlignVertical="top"
        maxLength={MAX_NOTE_LENGTH}
        placeholder="Ej.: me surgió un viaje esa semana"
        value={cancel.note}
        onChangeText={cancel.setNote}
      />
    </View>
    <View className="mt-5 gap-3">
      <Button fullWidth onPress={cancel.close}>
        Mantener reserva
      </Button>
      <Button
        variant="destructive"
        fullWidth
        loading={cancel.isCancelling}
        loadingText="Cancelando…"
        onPress={cancel.confirm}
      >
        Sí, cancelar
      </Button>
    </View>
  </Modal>
);

export default CancelBookingModal;
