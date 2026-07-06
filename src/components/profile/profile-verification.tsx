import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView } from "@/tw";
import ProfileHeader from "@/components/profile/profile-header";
import VerificationManager from "@/components/profile/verification-manager";

/** Pestaña "Verificación" del perfil. */
const ProfileVerification: React.FC = () => {
  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-5">
        <ProfileHeader active="verification" />
        <VerificationManager />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileVerification;
