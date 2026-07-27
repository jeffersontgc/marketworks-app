import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ScrollView } from "@/tw";
import SectionHeader from "@/components/profile/section-header";
import VerificationManager from "@/components/profile/verification-manager";

/** Sub-pantalla "Verificación" del perfil. */
const ProfileVerification: React.FC = () => {
  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-5">
        <SectionHeader
          title="Verificación"
          subtitle="Solicite el sello de profesional verificado."
        />
        <VerificationManager />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileVerification;
