import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { View } from "@/tw";
import ProfileHeader from "@/components/profile/profile-header";
import InfoForm from "@/components/profile/info-form";
import AccountSummary from "@/components/profile/account-summary";

/** Pestaña "Información" del perfil: formulario de datos + contexto de cuenta. */
const ProfileInfo: React.FC = () => {
  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <KeyboardAwareScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 20 }}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        extraScrollHeight={20}
      >
        <ProfileHeader active="info" />
        <View className="gap-5">
          <InfoForm />
          <AccountSummary />
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default ProfileInfo;
