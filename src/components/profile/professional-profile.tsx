import React from "react";
import { useGoBack } from "@/hook/useGoBack";
import ProfileScreen from "@/components/profile/account/profile-screen";
import { useProfessionalProfileData } from "@/components/profile/account/use-professional-profile-data";

/** Perfil del profesional: el perfil compartido con los datos de su negocio. */
const ProfessionalProfile: React.FC = () => {
  const data = useProfessionalProfileData();
  const handleBack = useGoBack("/professional/dashboard");
  return <ProfileScreen data={data} onBack={handleBack} />;
};

export default ProfessionalProfile;
