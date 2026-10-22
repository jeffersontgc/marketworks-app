import React from "react";
import { Keyboard } from "react-native";
import { DollarSign, Keyboard as KeyboardIcon, Paperclip, Send, Smile } from "lucide-react-native";
import { View, Text, Pressable, TextInput } from "@/tw";
import EmojiPanel from "./emoji-panel";

const INK = "#1e1b2e";
const CORAL = "#ff6a4c";
const PLACEHOLDER = "#1e1b2e66";

/** Pedido de contraoferta: el monto sugerido y un id para reabrir aunque sea el mismo monto. */
export interface OfferDraftRequest {
  amount: number;
  requestId: number;
}

interface Props {
  canMakeOffer: boolean;
  isUploading: boolean;
  /** Al cambiar, abre el modo oferta con ese monto prellenado (contraofertar). */
  offerDraftRequest: OfferDraftRequest | null;
  onSendText: (text: string) => void;
  onSendOffer: (amount: number) => void;
  onAttach: () => void;
  onTyping: () => void;
}

const parseAmount = (text: string): number => Number(text.replace(/[^\d.]/g, ""));

/** Barra de escritura: texto + emojis, adjuntos y propuesta de precio. */
const ChatComposer: React.FC<Props> = ({
  canMakeOffer,
  isUploading,
  offerDraftRequest,
  onSendText,
  onSendOffer,
  onAttach,
  onTyping,
}) => {
  const [text, setText] = React.useState<string>("");
  const [isOfferMode, setIsOfferMode] = React.useState<boolean>(false);
  const [offerValue, setOfferValue] = React.useState<string>("");
  const [isEmojiOpen, setIsEmojiOpen] = React.useState<boolean>(false);
  const [handledDraftId, setHandledDraftId] = React.useState<number | null>(null);

  // Contraoferta pedida desde una tarjeta: abrir el modo oferta prellenado
  // (ajuste durante el render, una vez por pedido).
  if (offerDraftRequest && offerDraftRequest.requestId !== handledDraftId) {
    setHandledDraftId(offerDraftRequest.requestId);
    setIsOfferMode(true);
    setIsEmojiOpen(false);
    setOfferValue(String(offerDraftRequest.amount));
  }

  const handleChangeText = (value: string) => {
    setText(value);
    if (value) onTyping();
  };

  const handleSendText = () => {
    if (!text.trim()) return;
    onSendText(text);
    setText("");
  };

  const closeOfferMode = () => {
    setIsOfferMode(false);
    setOfferValue("");
  };

  const handleSendOffer = () => {
    const amount = parseAmount(offerValue);
    if (!(amount > 0)) return;
    onSendOffer(amount);
    closeOfferMode();
  };

  const toggleEmojiPanel = () => {
    if (!isEmojiOpen) Keyboard.dismiss();
    setIsEmojiOpen((previous) => !previous);
  };

  if (isOfferMode && canMakeOffer) {
    const amount = parseAmount(offerValue);
    return (
      <View className="gap-2 border-t border-ink/10 bg-white px-3 py-2">
        <Text className="font-sans text-xs text-ink/60">
          Proponga un precio. Si la otra parte lo acepta, queda como acuerdo de la reserva.
        </Text>
        <View className="flex-row items-center gap-2">
          <View className="flex-1 flex-row items-center gap-1 rounded-2xl border border-coral/40 bg-coral/5 px-4">
            <Text className="font-display text-base text-coral">C$</Text>
            <TextInput
              value={offerValue}
              onChangeText={setOfferValue}
              keyboardType="numeric"
              autoFocus
              placeholder="Monto"
              placeholderTextColor={PLACEHOLDER}
              accessibilityLabel="Monto de la propuesta en córdobas"
              className="min-h-[44px] flex-1 font-sans text-base text-ink"
            />
          </View>
          <Pressable
            onPress={closeOfferMode}
            accessibilityRole="button"
            accessibilityLabel="Cancelar propuesta"
            className="min-h-[44px] justify-center px-2"
          >
            <Text className="font-sans text-sm text-ink/60">Cancelar</Text>
          </Pressable>
          <Pressable
            onPress={handleSendOffer}
            disabled={!(amount > 0)}
            accessibilityRole="button"
            accessibilityLabel="Enviar propuesta"
            className={`h-11 items-center justify-center rounded-full px-4 ${
              amount > 0 ? "bg-coral" : "bg-coral/40"
            }`}
          >
            <Text className="font-sans-bold text-sm text-white">Proponer</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const canSend = !!text.trim();

  return (
    <View>
      <View className="flex-row items-end gap-2 border-t border-ink/10 bg-white px-3 py-2">
        <Pressable
          onPress={onAttach}
          disabled={isUploading}
          accessibilityRole="button"
          accessibilityLabel="Adjuntar foto o PDF"
          className="h-11 w-11 items-center justify-center rounded-full bg-mist active:opacity-80"
        >
          <Paperclip color={INK} size={18} />
        </Pressable>
        {canMakeOffer ? (
          <Pressable
            onPress={() => {
              setIsEmojiOpen(false);
              setIsOfferMode(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Proponer un precio"
            className="h-11 w-11 items-center justify-center rounded-full bg-mist active:opacity-80"
          >
            <DollarSign color={CORAL} size={18} />
          </Pressable>
        ) : null}
        <View className="min-h-[44px] flex-1 flex-row items-end rounded-2xl border border-ink/15 bg-cloud">
          <TextInput
            value={text}
            onChangeText={handleChangeText}
            onFocus={() => setIsEmojiOpen(false)}
            placeholder={isUploading ? "Subiendo archivo…" : "Escriba un mensaje…"}
            placeholderTextColor={PLACEHOLDER}
            multiline
            editable={!isUploading}
            accessibilityLabel="Mensaje"
            className="max-h-[120px] min-h-[44px] flex-1 px-4 py-2.5 font-sans text-base text-ink"
          />
          <Pressable
            onPress={toggleEmojiPanel}
            accessibilityRole="button"
            accessibilityLabel={isEmojiOpen ? "Mostrar teclado" : "Mostrar emojis"}
            className="h-11 w-11 items-center justify-center"
          >
            {isEmojiOpen ? (
              <KeyboardIcon color={INK} size={20} />
            ) : (
              <Smile color={INK} size={20} />
            )}
          </Pressable>
        </View>
        <Pressable
          onPress={handleSendText}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel="Enviar mensaje"
          className={`h-11 w-11 items-center justify-center rounded-full ${
            canSend ? "bg-ink" : "bg-ink/30"
          }`}
        >
          <Send color="#ffffff" size={18} />
        </Pressable>
      </View>
      {isEmojiOpen ? (
        <EmojiPanel onSelect={(emoji) => handleChangeText(`${text}${emoji}`)} />
      ) : null}
    </View>
  );
};

export default ChatComposer;
