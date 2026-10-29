import { Stack } from "expo-router";

export default function ProMessagesStack() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/*
        Un solo hilo en la pila: al abrir un chat desde otra pestaña se quita el
        anterior, para que "volver" regrese a la pantalla de origen y no a otro chat.
      */}
      <Stack.Screen name="[uuid]" dangerouslySingular />
    </Stack>
  );
}
