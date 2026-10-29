import React from "react";
import { useGoBack } from "@/hook/useGoBack";
import ProfileScreen from "@/components/profile/account/profile-screen";
import { useClientProfileData } from "@/components/profile/account/use-client-profile-data";

/** Perfil del cliente: el perfil compartido con los datos del cliente. */
const ClientProfile: React.FC = () => {
  const data = useClientProfileData();
  const handleBack = useGoBack("/client/dashboard");
  return <ProfileScreen data={data} onBack={handleBack} />;
};

export default ClientProfile;
