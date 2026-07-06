import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView } from "@/tw";
import ProfileHeader from "@/components/profile/profile-header";
import DocumentsManager from "@/components/profile/documents-manager";

/** Pestaña "Documentos" del perfil. */
const ProfileDocuments: React.FC = () => {
  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-5">
        <ProfileHeader active="documents" />
        <DocumentsManager />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileDocuments;
