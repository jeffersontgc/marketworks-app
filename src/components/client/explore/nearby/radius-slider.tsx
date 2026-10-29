import React from "react";
import { PanResponder, type GestureResponderEvent, type LayoutChangeEvent } from "react-native";
import { Radar } from "lucide-react-native";
import { View, Text } from "@/tw";

interface RadiusSliderProps {
  valueKm: number;
  minKm: number;
  maxKm: number;
  /** Al soltar (no en cada píxel): cada cambio dispara una consulta. */
  onChangeEnd: (valueKm: number) => void;
}

const THUMB_SIZE = 22;
const THUMB_SHADOW = {
  elevation: 3,
  shadowColor: "#000000",
  shadowOpacity: 0.2,
  shadowRadius: 2,
  shadowOffset: { width: 0, height: 1 },
};

const clampKm = (value: number, minKm: number, maxKm: number) =>
  Math.min(maxKm, Math.max(minKm, Math.round(value)));

/** "Dentro de [——●——] 6 km": radio de búsqueda en km enteros. */
const RadiusSlider: React.FC<RadiusSliderProps> = ({ valueKm, minKm, maxKm, onChangeEnd }) => {
  const [draftKm, setDraftKm] = React.useState<number>(valueKm);
  const [trackWidth, setTrackWidth] = React.useState<number>(0);

  // Posición del dedo sobre la pista → km (cada evento trae su propia x).
  const panResponder = React.useMemo(() => {
    const kmFromEvent = (event: GestureResponderEvent): number => {
      if (trackWidth <= 0) return valueKm;
      const ratio = Math.min(1, Math.max(0, event.nativeEvent.locationX / trackWidth));
      return clampKm(minKm + ratio * (maxKm - minKm), minKm, maxKm);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // Que la lista de la hoja no le robe el gesto horizontal.
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (event) => setDraftKm(kmFromEvent(event)),
      onPanResponderMove: (event) => setDraftKm(kmFromEvent(event)),
      onPanResponderRelease: (event) => {
        const finalKm = kmFromEvent(event);
        setDraftKm(finalKm);
        onChangeEnd(finalKm);
      },
    });
  }, [trackWidth, valueKm, minKm, maxKm, onChangeEnd]);

  const commitStep = (deltaKm: number) => {
    const nextKm = clampKm(draftKm + deltaKm, minKm, maxKm);
    setDraftKm(nextKm);
    onChangeEnd(nextKm);
  };

  const progress = (draftKm - minKm) / (maxKm - minKm);

  return (
    <View className="flex-row items-center gap-2.5 px-[18px] pb-2.5">
      <Radar color="#ff6a4c" size={18} />
      <Text className="font-sans-medium text-[13px] text-ink">Dentro de</Text>
      <View
        className="min-h-[32px] flex-1 justify-center"
        onLayout={(event: LayoutChangeEvent) => setTrackWidth(event.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Radio de búsqueda"
        accessibilityValue={{ min: minKm, max: maxKm, now: draftKm, text: `${draftKm} kilómetros` }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          commitStep(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        {...panResponder.panHandlers}
      >
        <View className="h-1 rounded-full bg-ink/10" pointerEvents="none">
          <View className="h-1 rounded-full bg-coral" style={{ width: progress * trackWidth }} />
        </View>
        <View
          pointerEvents="none"
          className="absolute rounded-full border-2 border-white bg-coral"
          style={[
            THUMB_SHADOW,
            { width: THUMB_SIZE, height: THUMB_SIZE, left: progress * trackWidth - THUMB_SIZE / 2 },
          ]}
        />
      </View>
      <Text
        className="min-w-[52px] text-right font-sans-medium text-[13px] text-ink"
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {`${draftKm} km`}
      </Text>
    </View>
  );
};

export default RadiusSlider;
