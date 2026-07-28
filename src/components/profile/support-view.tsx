import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useQuery, useMutation } from "@apollo/client";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  LifeBuoy,
  MessageSquare,
  Star,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable, TextInput } from "@/tw";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { UserRole } from "@/graphql/enums";
import {
  SUPPORT_FAQS,
  CREATE_SUPPORT_TICKET,
  MY_SUPPORT_TICKETS,
  RATE_SUPPORT_TICKET,
} from "@/utils/querys";
import { SUPPORT_CATEGORIES, SUPPORT_STATUS } from "@/utils/data";
import { shortDate } from "@/utils/utils";
import Button from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import Modal from "@/components/ui/modal";
import TextField from "@/components/ui/text-field";
import Combobox from "@/components/ui/combobox";

interface Faq {
  uuid: string;
  question: string;
  answer: string;
}

interface Ticket {
  uuid: string;
  title: string;
  category: string;
  status: string;
  rating?: number | null;
  createdAt: string;
  conversation?: { uuid: string } | null;
}

/** Soporte al cliente (compartida cliente/profesional): FAQs + contacto + mis solicitudes. */
const SupportView: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();
  const isPro = user?.role?.value === UserRole.Professional;
  const basePath = isPro ? "/professional" : "/client";

  const { data: faqData, loading: faqLoading } = useQuery(SUPPORT_FAQS, {
    variables: { audience: isPro ? "PROFESSIONAL" : "CLIENT" },
    fetchPolicy: "cache-and-network",
  });
  const faqs: Faq[] = faqData?.supportFaqs ?? [];

  const {
    data: ticketData,
    refetch: refetchTickets,
  } = useQuery(MY_SUPPORT_TICKETS, {
    variables: { page: 1, take: 10 },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const tickets: Ticket[] = ticketData?.mySupportTickets?.data ?? [];

  // Al volver (p. ej. desde el chat) refresca el estado de los tickets.
  useFocusEffect(
    React.useCallback(() => {
      if (user?.uuid) refetchTickets();
    }, [user?.uuid, refetchTickets]),
  );

  const [createTicket] = useMutation(CREATE_SUPPORT_TICKET);
  const [rateTicket] = useMutation(RATE_SUPPORT_TICKET);

  const [openFaq, setOpenFaq] = React.useState<string | null>(null);
  const [contactOpen, setContactOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState("OTHER");
  const [reason, setReason] = React.useState("");
  const [sending, setSending] = React.useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.warning("Escriba un título para su solicitud.");
      return;
    }
    if (!reason.trim()) {
      toast.warning("Cuéntenos el motivo de su contacto.");
      return;
    }
    setSending(true);
    try {
      await createTicket({
        variables: {
          input: { title: title.trim(), reason: reason.trim(), category },
        },
      });
      setContactOpen(false);
      setTitle("");
      setReason("");
      setCategory("OTHER");
      await refetchTickets();
      toast.success("Solicitud enviada. Le responderemos pronto.");
    } catch {
      toast.error("No se pudo enviar la solicitud. Intente de nuevo.");
    } finally {
      setSending(false);
    }
  };

  const handleRate = async (ticketUuid: string, rating: number) => {
    try {
      await rateTicket({ variables: { input: { ticketUuid, rating } } });
      await refetchTickets();
      toast.success("¡Gracias por calificar la atención!");
    } catch {
      toast.error("No se pudo enviar la calificación.");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-4">
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
        >
          <ArrowLeft color="#1e1b2e" size={18} />
          <Text className="font-sans text-sm font-bold text-ink">Volver</Text>
        </Pressable>

        <View>
          <Text className="font-display text-3xl text-ink">Soporte</Text>
          <Text className="mt-1 font-sans text-base text-ink/70">
            Respuestas rápidas y ayuda de nuestro equipo.
          </Text>
        </View>

        {/* Contactar a soporte (acción primaria) */}
        <Pressable
          onPress={() => setContactOpen(true)}
          className="flex-row items-center gap-3 rounded-3xl bg-ink p-4 active:opacity-90"
        >
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-coral">
            <LifeBuoy color="#1e1b2e" size={24} />
          </View>
          <View className="flex-1">
            <Text className="font-display text-lg text-white">
              Contactar a soporte
            </Text>
            <Text className="mt-0.5 font-sans text-xs text-white/65">
              Cuéntenos su problema y le respondemos por chat.
            </Text>
          </View>
        </Pressable>

        {/* Preguntas frecuentes */}
        <View>
          <Text className="mb-2 font-display text-lg text-ink">
            Preguntas frecuentes
          </Text>
          {faqLoading && faqs.length === 0 ? (
            <Loader label="Cargando…" className="min-h-[120px]" />
          ) : (
            <View className="overflow-hidden rounded-3xl bg-white">
              {faqs.map((f, i) => {
                const open = openFaq === f.uuid;
                return (
                  <View
                    key={f.uuid}
                    className={i === faqs.length - 1 ? "" : "border-b border-ink/5"}
                  >
                    <Pressable
                      onPress={() => setOpenFaq(open ? null : f.uuid)}
                      className="flex-row items-center gap-3 px-4 py-3.5 active:bg-mist"
                    >
                      <Text className="flex-1 font-sans-medium text-base text-ink">
                        {f.question}
                      </Text>
                      {open ? (
                        <ChevronUp color="#1e1b2e73" size={18} />
                      ) : (
                        <ChevronDown color="#1e1b2e73" size={18} />
                      )}
                    </Pressable>
                    {open ? (
                      <Text className="px-4 pb-4 font-sans text-sm leading-relaxed text-ink/70">
                        {f.answer}
                      </Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Mis solicitudes */}
        {tickets.length > 0 ? (
          <View>
            <Text className="mb-2 font-display text-lg text-ink">
              Mis solicitudes
            </Text>
            <View className="gap-3">
              {tickets.map((t) => {
                const st = SUPPORT_STATUS[t.status] ?? SUPPORT_STATUS.OPEN;
                return (
                  <View
                    key={t.uuid}
                    className="rounded-3xl border border-ink/10 bg-white p-4"
                  >
                    <View className="flex-row items-center justify-between gap-2">
                      <Text
                        className="flex-1 font-sans font-bold text-ink"
                        numberOfLines={1}
                      >
                        {t.title}
                      </Text>
                      <View className={`rounded-full px-2.5 py-1 ${st.className}`}>
                        <Text className="font-sans-bold text-[11px]">
                          {st.label}
                        </Text>
                      </View>
                    </View>
                    <Text className="mt-1 font-sans text-xs text-ink/50">
                      {SUPPORT_CATEGORIES.find((c) => c.value === t.category)
                        ?.label ?? "Otro"}{" "}
                      · {shortDate(t.createdAt)}
                    </Text>

                    {t.conversation?.uuid ? (
                      <Pressable
                        onPress={() =>
                          router.push(`${basePath}/messages/${t.conversation!.uuid}`)
                        }
                        className="mt-3 flex-row items-center gap-1.5 self-start rounded-full border border-ink/15 px-3.5 py-2 active:bg-mist"
                      >
                        <MessageSquare color="#1e1b2e" size={14} />
                        <Text className="font-sans text-xs font-bold text-ink">
                          Abrir chat
                        </Text>
                      </Pressable>
                    ) : null}

                    {/* Calificar atención (solo resueltos, una vez) */}
                    {t.status === "RESOLVED" && t.rating == null ? (
                      <View className="mt-3 border-t border-ink/10 pt-3">
                        <Text className="font-sans text-xs text-ink/60">
                          ¿Cómo fue la atención?
                        </Text>
                        <View className="mt-1.5 flex-row gap-1.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Pressable
                              key={n}
                              onPress={() => handleRate(t.uuid, n)}
                              hitSlop={6}
                              className="active:opacity-70"
                            >
                              <Star color="#ff6a4c" size={24} />
                            </Pressable>
                          ))}
                        </View>
                      </View>
                    ) : null}
                    {t.rating != null ? (
                      <View className="mt-3 flex-row items-center gap-1 border-t border-ink/10 pt-3">
                        <Text className="font-sans text-xs text-ink/60">
                          Su calificación:
                        </Text>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            color="#ff6a4c"
                            fill={n <= (t.rating ?? 0) ? "#ff6a4c" : "transparent"}
                            size={14}
                          />
                        ))}
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Modal: contactar a soporte */}
      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title="Contactar a soporte"
      >
        <Text className="font-sans text-sm text-ink/65">
          Cuéntenos qué pasó y nuestro equipo le responderá por chat.
        </Text>
        <View className="mt-4 gap-4">
          <TextField
            label="Título"
            value={title}
            onChangeText={setTitle}
            placeholder="Ej. No puedo subir mi documento"
          />
          <Combobox
            label="Categoría"
            options={SUPPORT_CATEGORIES}
            value={category}
            onChange={(v) => setCategory(v as string)}
            placeholder="Elija una categoría"
          />
          <View>
            <Text className="mb-1.5 font-sans text-sm font-medium text-ink">
              Motivo
            </Text>
            <TextInput
              multiline
              placeholder="Describa su problema con el mayor detalle posible…"
              placeholderTextColor="#1e1b2e66"
              value={reason}
              onChangeText={setReason}
              className="min-h-[110px] rounded-2xl border border-ink/15 bg-white px-4 py-3 font-sans text-base text-ink"
              style={{ textAlignVertical: "top" }}
            />
          </View>
          <Button
            fullWidth
            loading={sending}
            loadingText="Enviando…"
            onPress={handleSubmit}
          >
            Enviar solicitud
          </Button>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default SupportView;
