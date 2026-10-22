import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ScrollView, View, Text } from "@/tw";
import { useAuth } from "@/context/auth";
import { BookingStatus } from "@/graphql/enums";
import {
  CANCELABLE_BOOKING_STATUSES,
  CONTACTABLE_BOOKING_STATUSES,
  PIN_BOOKING_STATUSES,
  REBOOKABLE_BOOKING_STATUSES,
} from "@/utils/data";
import { friendlyError } from "@/lib/errors";
import { useGoBack } from "@/hook/useGoBack";
import { useAddToCalendar } from "@/hook/useAddToCalendar";
import Loader from "@/components/ui/loader";
import ErrorState from "@/components/ui/error-state";
import PhotoHero from "@/components/ui/photo-hero";
import { useClientBookingDetail } from "@/components/client/bookings/detail/use-client-booking-detail";
import { useCancelBooking } from "@/components/client/bookings/detail/use-cancel-booking";
import { useReviewBooking } from "@/components/client/bookings/detail/use-review-booking";
import { useReportProfessional } from "@/components/client/bookings/detail/use-report-professional";
import {
  buildBookingCalendarEvent,
  getCancellationSummary,
  getProfessionalLocation,
  getTimelineStepIndex,
  isUpcoming,
} from "@/components/client/bookings/detail/booking-detail.helpers";
import BookingProfessionalCard from "@/components/client/bookings/detail/booking-professional-card";
import BookingStatusSection from "@/components/client/bookings/detail/booking-status-section";
import BookingPinCard from "@/components/client/bookings/detail/booking-pin-card";
import BookingSummaryCard from "@/components/client/bookings/detail/booking-summary-card";
import BookingScheduleCard from "@/components/client/bookings/detail/booking-schedule-card";
import BookingReviewCard from "@/components/client/bookings/detail/booking-review-card";
import BookingActions from "@/components/client/bookings/detail/booking-actions";
import BookingReportCard from "@/components/client/bookings/detail/booking-report-card";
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

/** Detalle de reserva del cliente: orquesta datos, acciones y secciones. */
const BookingDetail: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const handleBack = useGoBack(BOOKINGS_HREF);
  const { booking, isLoading, error, refetch } = useClientBookingDetail();
  const cancel = useCancelBooking(booking?.uuid);
  const review = useReviewBooking(booking?.uuid);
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
  const isCancelled = status === BookingStatus.Cancelled;
  const pin = PIN_BOOKING_STATUSES.has(status) ? booking.startPin : null;
  const canAddToCalendar = !isCancelled && status !== BookingStatus.Completed && isUpcoming(booking);
  const serviceUuid = booking.service?.uuid;
  const conversationUuid = booking.conversation?.uuid;

  return (
    <View className="flex-1 bg-cloud" style={{ flex: 1 }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-8"
        showsVerticalScrollIndicator={false}
      >
        <PhotoHero photo={booking.service?.photo} onBack={handleBack} />

        {/* Contenido (se solapa levemente con el desvanecido del hero) */}
        <View className="-mt-10 gap-4 px-5">
          <BookingProfessionalCard
            booking={booking}
            location={getProfessionalLocation(booking)}
            canContact={CONTACTABLE_BOOKING_STATUSES.has(status)}
            onOpenProfile={() =>
              router.push(`/client/professional/${booking.professional.uuid}`)
            }
          />
          <BookingStatusSection
            isCancelled={isCancelled}
            currentStep={getTimelineStepIndex(booking)}
            cancellation={getCancellationSummary(booking, user?.uuid)}
          />
          {pin ? <BookingPinCard pin={pin} /> : null}
          <BookingSummaryCard booking={booking} />
          <BookingScheduleCard
            booking={booking}
            canAddToCalendar={canAddToCalendar}
            isAddingToCalendar={isAdding}
            onAddToCalendar={() => addToCalendar(buildBookingCalendarEvent(booking))}
          />
          {booking.review ? <BookingReviewCard review={booking.review} /> : null}

          <BookingActions
            onOpenChat={
              conversationUuid
                ? () => router.push(`/client/messages/${conversationUuid}`)
                : undefined
            }
            onReview={
              status === BookingStatus.Completed && !booking.review ? review.open : undefined
            }
            onRebook={
              REBOOKABLE_BOOKING_STATUSES.has(status) && serviceUuid
                ? () => router.push(`/client/explore/${serviceUuid}`)
                : undefined
            }
            onCancel={CANCELABLE_BOOKING_STATUSES.has(status) ? cancel.open : undefined}
          />

          <BookingReportCard onReport={report.open} />
        </View>
      </ScrollView>

      <CancelBookingModal cancel={cancel} />
      <ReviewBookingModal review={review} />
      <ReportProfessionalModal report={report} />
    </View>
  );
};

export default BookingDetail;
