import React from "react";
import { AlertCircle, Check, CheckCheck, Clock, FileText } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { timeLabel } from "@/utils/utils";
import { isImageFile } from "./chat.helpers";
import type { ChatThreadMessage } from "./chat.types";

const CORAL = "#ff6a4c";
const MUTED = "#1e1b2e66";
const IMAGE_SIZE = 200;

interface Props {
  message: ChatThreadMessage;
  isMine: boolean;
  onOpenImage: (url: string) => void;
  onOpenFile: (url: string) => void;
  onRetry: (tempId: string) => void;
  onDiscard: (tempId: string) => void;
}

/** Estado de entrega de un mensaje propio: enviando · enviado · leído · falló. */
const DeliveryStatus: React.FC<{ message: ChatThreadMessage }> = ({ message }) => {
  if (message.localStatus === "sending") return <Clock color={MUTED} size={12} />;
  if (message.localStatus === "failed") return <AlertCircle color="#dc2626" size={12} />;
  return message.isRead ? (
    <CheckCheck color={CORAL} size={13} accessibilityLabel="Leído" />
  ) : (
    <Check color={MUTED} size={13} accessibilityLabel="Enviado" />
  );
};

/** Mensaje de texto y/o adjuntos (imágenes ampliables, PDF que se abre). */
const MessageBubble: React.FC<Props> = ({
  message,
  isMine,
  onOpenImage,
  onOpenFile,
  onRetry,
  onDiscard,
}) => {
  const hasFailed = message.localStatus === "failed";

  return (
    <View className={`max-w-[80%] ${isMine ? "self-end" : "self-start"}`}>
      <View
        className={`gap-2 rounded-2xl px-3.5 py-2.5 ${
          isMine ? "rounded-br-md bg-coral" : "rounded-bl-md border border-ink/10 bg-white"
        } ${hasFailed ? "opacity-70" : ""}`}
      >
        {message.files?.map((file) =>
          isImageFile(file.fileType) ? (
            <Pressable
              key={file.uuid}
              onPress={() => onOpenImage(file.fileUrl)}
              accessibilityRole="imagebutton"
              accessibilityLabel="Ver imagen"
              className="active:opacity-90"
            >
              <Image
                source={file.fileUrl}
                style={{ width: IMAGE_SIZE, height: IMAGE_SIZE, borderRadius: 12 }}
              />
            </Pressable>
          ) : (
            <Pressable
              key={file.uuid}
              onPress={() => onOpenFile(file.fileUrl)}
              accessibilityRole="button"
              accessibilityLabel="Abrir documento"
              className={`flex-row items-center gap-2 rounded-xl px-3 py-2 active:opacity-80 ${
                isMine ? "bg-white/20" : "bg-mist"
              }`}
            >
              <FileText color={isMine ? "#ffffff" : "#1e1b2e"} size={18} />
              <Text className={`font-sans-medium text-sm ${isMine ? "text-white" : "text-ink"}`}>
                Documento PDF
              </Text>
            </Pressable>
          ),
        )}
        {message.messageText ? (
          <Text className={`font-sans text-base ${isMine ? "text-white" : "text-ink"}`}>
            {message.messageText}
          </Text>
        ) : null}
      </View>

      <View className={`mt-0.5 flex-row items-center gap-1 ${isMine ? "self-end" : "self-start"}`}>
        <Text className="font-sans text-[11px] text-ink/40">{timeLabel(message.createdAt)}</Text>
        {isMine ? <DeliveryStatus message={message} /> : null}
      </View>

      {hasFailed && message.tempId ? (
        <View className="mt-1 flex-row gap-3 self-end">
          <Pressable
            onPress={() => onRetry(message.tempId as string)}
            accessibilityRole="button"
            accessibilityLabel="Reintentar envío"
            hitSlop={8}
          >
            <Text className="font-sans-bold text-xs text-destructive">No se envió · Reintentar</Text>
          </Pressable>
          <Pressable
            onPress={() => onDiscard(message.tempId as string)}
            accessibilityRole="button"
            accessibilityLabel="Descartar mensaje"
            hitSlop={8}
          >
            <Text className="font-sans text-xs text-ink/50">Descartar</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
};

export default React.memo(MessageBubble);
