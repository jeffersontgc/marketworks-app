import React from "react";
import { useRouter } from "expo-router";
import { View } from "@/tw";
import CategoryAccess from "@/components/client/explore/category-access";
import ExploreBanner from "@/components/client/explore/explore-banner";
import TopRatedPros from "@/components/client/explore/top-rated-pros";
import PopularServices from "@/components/client/explore/popular-services";
import NearbyExplorer from "@/components/client/explore/nearby/nearby-explorer";

/**
 * Explorar (propuesta B): mapa "cerca de usted" a pantalla completa con su
 * hoja inferior; al final de la hoja, banner, categorías, mejor calificados y
 * servicios populares. La búsqueda avanzada vive en `/client/explore/search`.
 */
const ExploreView: React.FC = () => {
  const router = useRouter();

  const goSearch = (params?: { work?: string }) => {
    const suffix = params?.work ? `?work=${encodeURIComponent(params.work)}` : "";
    router.push(`/client/explore/search${suffix}`);
  };

  const goPro = (uuid: string) => router.push(`/client/professional/${uuid}`);
  const goService = (uuid: string) => router.push(`/client/explore/${uuid}`);

  return (
    <NearbyExplorer
      onOpenProfessional={goPro}
      onOpenWork={(work) => goSearch({ work })}
      onOpenSearch={() => goSearch()}
      sheetFooter={
        <View className="gap-5 px-[18px] pb-6 pt-5">
          <ExploreBanner />
          <CategoryAccess onSelect={(work) => goSearch({ work })} />
          <TopRatedPros onPress={goPro} />
          <PopularServices onPress={goService} />
        </View>
      }
    />
  );
};

export default ExploreView;
