import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ScrollView, View, Text } from "@/tw";
import Loader from "@/components/ui/loader";
import ErrorState from "@/components/ui/error-state";
import { friendlyError } from "@/lib/errors";
import { useRegisterView } from "@/hook/useRegisterView";
import { useGoBack } from "@/hook/useGoBack";
import { useFavorites } from "@/components/client/use-favorites";
import { useServiceDetail } from "@/components/client/service-detail/use-service-detail";
import { useContactProfessional } from "@/components/client/service-detail/use-contact-professional";
import PhotoHero from "@/components/ui/photo-hero";
import FavoriteHeart from "@/components/client/favorite-heart";
import ProfessionalSummaryCard from "@/components/client/service-detail/professional-summary-card";
import ServiceDetailTabs from "@/components/client/service-detail/service-detail-tabs";
import ServiceInfoTab from "@/components/client/service-detail/service-info-tab";
import ServiceReviewsTab from "@/components/client/service-detail/service-reviews-tab";
import ServiceCtaBar from "@/components/client/service-detail/service-cta-bar";
import ContactRequestModal from "@/components/client/service-detail/contact-request-modal";

const EXPLORE_HREF = "/client/explore";

/** Detalle de servicio del cliente: orquesta datos, contacto y las secciones de presentación. */
const ServiceDetailView: React.FC = () => {
  const router = useRouter();
  const { service, derived, reviews, isLoading, error, refetch, activeTab, setActiveTab } =
    useServiceDetail();
  const contact = useContactProfessional(service?.uuid);
  const { isServiceFavorite, toggleService } = useFavorites();

  // Métrica: registra la vista del servicio (una vez, silenciosa).
  useRegisterView({ type: "SERVICE", serviceUuid: service?.uuid });

  const handleBack = useGoBack(EXPLORE_HREF);
  const handleOpenProfessional = () => {
    if (service) router.push(`/client/professional/${service.professional.uuid}`);
  };
  const handleAddAddress = () => {
    contact.closeContact();
    router.push("/client/profile/addresses");
  };

  if (isLoading && !service) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <Loader label="Cargando servicio…" className="flex-1" />
      </SafeAreaView>
    );
  }
  if (error && !service) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <View className="flex-1 justify-center p-6">
          <ErrorState
            message={friendlyError(error, "No se pudo cargar el servicio.")}
            onRetry={() => refetch()}
          />
        </View>
      </SafeAreaView>
    );
  }
  if (!service || !derived) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <View className="flex-1 items-center justify-center p-6">
          <Text className="font-sans-bold text-ink">Servicio no encontrado</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-cloud" style={{ flex: 1 }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-28"
        showsVerticalScrollIndicator={false}
      >
        <PhotoHero
          photo={service.photo}
          onBack={handleBack}
          rightAction={
            <FavoriteHeart
              overlay
              size={20}
              active={isServiceFavorite(service.uuid)}
              onPress={() => toggleService(service.uuid)}
            />
          }
        />

        {/* Contenido (se solapa levemente con el desvanecido del hero) */}
        <View className="-mt-10 gap-4 px-5">
          <ProfessionalSummaryCard
            service={service}
            highlights={derived.highlights}
            locationLabel={derived.locationLabel}
            onOpenProfessional={handleOpenProfessional}
          />
          <ServiceDetailTabs
            activeTab={activeTab}
            reviewsCount={service.professional.reviewsCount ?? 0}
            onChange={setActiveTab}
          />
          {activeTab === "info" ? (
            <ServiceInfoTab
              service={service}
              detailValues={derived.detailValues}
              enabledDays={derived.enabledDays}
              coverages={derived.coverages}
              isNationwide={derived.isNationwide}
            />
          ) : (
            <ServiceReviewsTab reviews={reviews} />
          )}
        </View>
      </ScrollView>

      <ServiceCtaBar service={service} onContact={contact.openContact} />
      <ContactRequestModal contact={contact} onAddAddress={handleAddAddress} />
    </View>
  );
};

export default ServiceDetailView;
