import React from "react";
import { Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ScrollView, View, Text } from "@/tw";
import { useAuth } from "@/context/auth";
import { BookingStatus } from "@/graphql/enums";
import {
  ACTIVE_BOOKING_STATUSES,
  CANCELABLE_BOOKING_STATUSES,
  CONTACTABLE_BOOKING_STATUSES,
} from "@/utils/data";
import { whatsappLink } from "@/utils/utils";
import { friendlyError } from "@/lib/errors";
import { useGoBack } from "@/hook/useGoBack";
import { useAddToCalendar } from "@/hook/useAddToCalendar";
import Loader from "@/components/ui/loader";
import ErrorState from "@/components/ui/error-state";
import { useClientBookingDetail } from "@/components/client/bookings/detail/use-client-booking-detail";
import { useCancelBooking } from "@/components/client/bookings/detail/use-cancel-booking";
import { useReviewBooking } from "@/components/client/bookings/detail/use-review-booking";
import { useAutoOpenReview } from "@/components/client/bookings/detail/use-auto-open-review";
import { useReportProfessional } from "@/components/client/bookings/detail/use-report-professional";
import {
  buildBookingCalendarEvent,
  getCancellationSummary,
  getHistorySteps,
  isUpcoming,
} from "@/components/client/bookings/detail/booking-detail.helpers";
import BookingTopBar from "@/components/client/bookings/detail/booking-top-bar";
import BookingReceiptCard from "@/components/client/bookings/detail/booking-receipt-card";
import BookingShortcuts from "@/components/client/bookings/detail/booking-shortcuts";
import BookingHistory from "@/components/client/bookings/detail/booking-history";
import BookingDescriptionCard from "@/components/client/bookings/detail/booking-description-card";
import BookingReviewCard from "@/components/client/bookings/detail/booking-review-card";
import BookingFooterLinks from "@/components/client/bookings/detail/booking-footer-links";
import BookingChatBar from "@/components/client/bookings/detail/booking-chat-bar";
import CancelBookingModal from "@/components/client/bookings/detail/cancel-booking-modal";
import ReviewBookingModal from "@/components/client/bookings/detail/review-booking-modal";
import ReportProfessionalModal from "@/components/client/bookings/detail/report-professional-modal";

const BOOKINGS_HREF = "/client/bookings";

/** Pantalla centrada (carga, error, no encontrada) bajo la barra de estado. */
const CenteredScreen: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
    <View className="flex-1 justify-center p-6">{children}</View>
  </SafeAreaView>
);

/**
 * Detalle de reserva del cliente: recibo + accesos (propuesta B) e historia
 * con la acción del paso actual (propuesta C). Ver `design/detalle-reserva-propuestas.html`.
 */
const BookingDetail: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const handleBack = useGoBack(BOOKINGS_HREF);
  const { booking, isLoading, error, refetch } = useClientBookingDetail();
  const cancel = useCancelBooking(booking?.uuid);
  const review = useReviewBooking(booking?.uuid);
  useAutoOpenReview(booking ?? null, review.open);
  const report = useReportProfessional(booking?.uuid, booking?.professional.uuid);
  const { addToCalendar, isAdding } = useAddToCalendar();

  if (isLoading && !booking) {
    return (
      <CenteredScreen>
        <Loader label="Cargando reserva…" />
      </CenteredScreen>
    );
  }
  if (error && !booking) {
    return (
      <CenteredScreen>
        <ErrorState
          message={friendlyError(error, "No se pudo cargar la reserva.")}
          onRetry={() => refetch()}
        />
      </CenteredScreen>
    );
  }
  if (!booking) {
    return (
      <CenteredScreen>
        <Text className="text-center font-sans-bold text-ink">Reserva no encontrada</Text>
      </CenteredScreen>
    );
  }

  const status = booking.status;
  const isCompleted = status === BookingStatus.Completed;
  const isCancelled = status === BookingStatus.Cancelled;
  const phone = CONTACTABLE_BOOKING_STATUSES.has(status) ? booking.professional.phone : null;
  const conversationUuid = booking.conversation?.uuid;
  const serviceUuid = booking.service?.uuid;
  const description = booking.service?.description ?? booking.description;
  // Mientras está activa, el chat va en la barra fija; después, en la grilla.
  const hasChatBar = ACTIVE_BOOKING_STATUSES.has(status) && !!conversationUuid;
  const canAddToCalendar = !isCancelled && !isCompleted && isUpcoming(booking);

  const openProfile = () => router.push(`/client/professional/${booking.professional.uuid}`);
  const openChat = conversationUuid
    ? () => router.push(`/client/messages/${conversationUuid}`)
    : undefined;
  const rebook = serviceUuid ? () => router.push(`/client/explore/${serviceUuid}`) : undefined;

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <BookingTopBar onBack={handleBack} />
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-3 px-4 pb-6"
        showsVerticalScrollIndicator={false}
      >
        <BookingReceiptCard booking={booking} onOpenProfile={openProfile} />
        <BookingShortcuts
          onRebook={isCompleted ? rebook : undefined}
          onCall={phone ? () => void Linking.openURL(`tel:${phone}`) : undefined}
          onWhatsapp={phone ? () => void Linking.openURL(whatsappLink(phone)) : undefined}
          onChat={hasChatBar ? undefined : openChat}
          onAddToCalendar={
            canAddToCalendar ? () => addToCalendar(buildBookingCalendarEvent(booking)) : undefined
          }
          isAddingToCalendar={isAdding}
          onOpenProfile={openProfile}
        />
        <BookingHistory
          booking={booking}
          steps={getHistorySteps(booking)}
          cancellation={getCancellationSummary(booking, user?.uuid)}
          onRate={isCompleted && !booking.review ? review.open : undefined}
          onRebook={isCancelled ? rebook : undefined}
        />
        {description ? <BookingDescriptionCard description={description} /> : null}
        {booking.review ? <BookingReviewCard review={booking.review} /> : null}
        <BookingFooterLinks
          onCancel={CANCELABLE_BOOKING_STATUSES.has(status) ? cancel.open : undefined}
          onReport={report.open}
        />
      </ScrollView>
      {hasChatBar && openChat ? <BookingChatBar onOpenChat={openChat} /> : null}

      <CancelBookingModal cancel={cancel} />
      <ReviewBookingModal review={review} />
      <ReportProfessionalModal report={report} />
    </SafeAreaView>
  );
};

export default BookingDetail;
