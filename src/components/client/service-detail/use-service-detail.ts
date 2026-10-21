import React from "react";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@apollo/client";
import { SERVICE_DETAIL, SERVICE_REVIEWS } from "@/utils/querys";
import {
  getDetailValues,
  getLocationLabel,
  getServiceHighlights,
} from "./service-detail.helpers";
import type { ServiceDetail, ServiceDetailTab, ServiceReview } from "./types";

const REVIEWS_PAGE_SIZE = 30;

/** Datos del detalle de servicio: el servicio, las reseñas del profesional y los derivados para pintarlos. */
export const useServiceDetail = () => {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  const [activeTab, setActiveTab] = React.useState<ServiceDetailTab>("info");

  const { data, loading, error, refetch } = useQuery<{ service: ServiceDetail | null }>(
    SERVICE_DETAIL,
    {
      variables: { uuid: uuid ?? "" },
      skip: !uuid,
      fetchPolicy: "cache-and-network",
    },
  );
  const service = data?.service ?? null;
  const professionalUuid = service?.professional.uuid;

  const { data: reviewsData } = useQuery<{ reviews: ServiceReview[] }>(SERVICE_REVIEWS, {
    variables: { professionalUuid: professionalUuid ?? "", take: REVIEWS_PAGE_SIZE },
    skip: !professionalUuid,
    fetchPolicy: "cache-and-network",
  });

  const derived = React.useMemo(() => {
    if (!service) return null;
    const coverages = service.coverages ?? [];
    return {
      highlights: getServiceHighlights(service),
      detailValues: getDetailValues(service),
      enabledDays: (service.schedules ?? []).filter((schedule) => schedule.enabled),
      coverages,
      isNationwide: coverages.some((coverage) => coverage.allCoverage),
      locationLabel: getLocationLabel(service),
    };
  }, [service]);

  return {
    service,
    derived,
    reviews: reviewsData?.reviews ?? [],
    isLoading: loading,
    error,
    refetch,
    activeTab,
    setActiveTab,
  };
};
