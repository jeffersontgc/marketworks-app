import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView } from "@/tw";
import ProfileHeader from "@/components/profile/profile-header";
import CoverageManager from "@/components/profile/coverage-manager";

/** Pestaña "Cobertura" del perfil. */
const ProfileCoverage: React.FC = () => {
  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-5">
        <ProfileHeader active="coverage" />
        <CoverageManager />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileCoverage;
