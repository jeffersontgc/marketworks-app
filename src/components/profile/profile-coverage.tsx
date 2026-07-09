import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ScrollView } from "@/tw";
import SectionHeader from "@/components/profile/section-header";
import CoverageManager from "@/components/profile/coverage-manager";

/** Sub-pantalla "Cobertura" del perfil. */
const ProfileCoverage: React.FC = () => {
  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-5">
        <SectionHeader
          title="Cobertura"
          subtitle="Defina las zonas donde ofrece sus servicios."
        />
        <CoverageManager />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileCoverage;
