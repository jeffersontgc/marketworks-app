import { Stack } from "expo-router";

export default function MessagesStack() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/*
        Un solo hilo en la pila: al abrir un chat desde otra pestaña (ej. contactar
        desde un servicio) se quita el chat anterior. Si no, "volver" llevaba al
        chat del primer profesional en vez de al servicio de origen.
      */}
      <Stack.Screen name="[uuid]" dangerouslySingular />
    </Stack>
  );
}
