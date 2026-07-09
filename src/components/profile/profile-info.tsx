import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import SectionHeader from "@/components/profile/section-header";
import InfoForm from "@/components/profile/info-form";

/** Sub-pantalla "Mi perfil": datos personales del profesional. */
const ProfileInfo: React.FC = () => {
  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <StatusBar style="dark" />
      <KeyboardAwareScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 20 }}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        extraScrollHeight={20}
      >
        <SectionHeader
          title="Mi perfil"
          subtitle="Actualice sus datos personales."
        />
        <InfoForm />
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default ProfileInfo;
