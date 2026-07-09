import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ScrollView } from "@/tw";
import SectionHeader from "@/components/profile/section-header";
import DocumentsManager from "@/components/profile/documents-manager";

/** Sub-pantalla "Documentos" del perfil. */
const ProfileDocuments: React.FC = () => {
  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-5">
        <SectionHeader
          title="Documentos"
          subtitle="Suba los documentos para su verificación."
        />
        <DocumentsManager />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileDocuments;
