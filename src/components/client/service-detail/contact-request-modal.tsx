import React from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Calendar, Clock } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { timeLabel, weekdayLongDate } from "@/utils/utils";
import Button from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import Combobox from "@/components/ui/combobox";
import type { ContactProfessionalApi } from "./use-contact-professional";

const ICON_MUTED = "#1e1b2e80";
const PICKER_FIELD_CLASS =
  "min-h-[50px] flex-row items-center gap-2 rounded-2xl border border-ink/20 bg-white px-4 active:opacity-80";

/** Fecha y hora del trabajo: dos botones que abren el selector nativo de cada parte. */
const ContactDateTimeField: React.FC<{ contact: ContactProfessionalApi }> = ({ contact }) => {
  const isoDate = contact.date.toISOString();
  const dateLabel = weekdayLongDate(isoDate);
  const hourLabel = timeLabel(isoDate);

  return (
    <View>
      <Text className="mb-1.5 font-sans-medium text-sm text-ink">Fecha y hora</Text>
      <View className="flex-row gap-2">
        <Pressable
          onPress={() => contact.setPickerMode("date")}
          accessibilityRole="button"
          accessibilityLabel={`Fecha: ${dateLabel}. Cambiar fecha`}
          className={`${PICKER_FIELD_CLASS} flex-1`}
        >
          <Calendar color={ICON_MUTED} size={18} />
          <Text className="shrink font-sans text-base capitalize text-ink" numberOfLines={1}>
            {dateLabel}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => contact.setPickerMode("time")}
          accessibilityRole="button"
          accessibilityLabel={`Hora: ${hourLabel}. Cambiar hora`}
          className={PICKER_FIELD_CLASS}
        >
          <Clock color={ICON_MUTED} size={18} />
          <Text className="font-sans text-base text-ink">{hourLabel}</Text>
        </Pressable>
      </View>
      {contact.pickerMode && (
        <DateTimePicker
          value={contact.date}
          mode={contact.pickerMode}
          minimumDate={contact.pickerMode === "date" ? new Date() : undefined}
          onChange={contact.handlePickerChange}
        />
      )}
    </View>
  );
};

interface ContactRequestModalProps {
  contact: ContactProfessionalApi;
  onAddAddress: () => void;
}

/** Modal "Solicitar contacto": dirección guardada + fecha y hora, y abre el chat. */
const ContactRequestModal: React.FC<ContactRequestModalProps> = ({ contact, onAddAddress }) => (
  <Modal open={contact.isContactOpen} onClose={contact.closeContact} title="Solicitar contacto">
    <Text className="font-sans text-sm text-ink/65">
      Elija cuándo y dónde necesita el servicio. El precio final lo acuerda por chat.
    </Text>

    {contact.addresses.length === 0 ? (
      <View className="mt-4 rounded-2xl bg-mist p-4">
        <Text className="font-sans text-sm text-ink/70">
          Necesita una dirección guardada para indicar dónde es el trabajo.
        </Text>
        <Button className="mt-3 self-start" onPress={onAddAddress}>
          Agregar dirección
        </Button>
      </View>
    ) : (
      <View className="mt-4 gap-4">
        <Combobox
          label="Dirección"
          options={contact.addressOptions}
          value={contact.addressUuid}
          onChange={(value) => contact.setAddressUuid(value as string)}
          placeholder="Elija una dirección"
        />
        <ContactDateTimeField contact={contact} />
        <Button
          fullWidth
          loading={contact.isContacting}
          loadingText="Conectando…"
          onPress={contact.handleContact}
        >
          Solicitar y abrir chat
        </Button>
      </View>
    )}
  </Modal>
);

export default ContactRequestModal;
