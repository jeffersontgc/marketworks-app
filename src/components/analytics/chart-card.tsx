import { View } from "@/tw";
import { Text } from "react-native";

const ChartCard: React.FC<{
  title: string;
  subtitle: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => (
  <View className="rounded-3xl border border-ink/10 bg-white p-6">
    <Text className="font-sans text-lg font-bold text-ink">{title}</Text>
    <Text className="mt-0.5 font-sans text-sm text-ink/55">{subtitle}</Text>
    <View className="mt-6">{children}</View>
  </View>
);

export default ChartCard;
