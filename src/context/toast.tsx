import React from "react";
import { Animated, Easing } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  type LucideIcon,
} from "lucide-react-native";
import { View, Text } from "@/tw";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastState {
  type: ToastType;
  message: string;
}

const CONFIG: Record<ToastType, { icon: LucideIcon; color: string }> = {
  success: { icon: CheckCircle2, color: "#16a34a" },
  error: { icon: XCircle, color: "#dc2626" },
  warning: { icon: AlertTriangle, color: "#f59e0b" },
  info: { icon: Info, color: "#1e1b2e" },
};

interface ToastApi {
  show: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = React.createContext({} as ToastApi);

/** Notificaciones (toasts) estandarizadas de la app. */
export const useToast = (): ToastApi => React.useContext(ToastContext);

const DURATION = 2600;

/**
 * Provider de toasts: uno a la vez, arriba centrado, no invasivo. Montar alto en
 * el árbol (bajo SafeAreaProvider). Uso: `const toast = useToast();
 * toast.success("Guardado")`.
 */
const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = React.useState<ToastState | null>(null);
  // Instancia estable del valor animado: estado con inicializador diferido
  // (leer un ref durante el render rompe las reglas de React).
  const [anim] = React.useState<Animated.Value>(() => new Animated.Value(0));
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Limpieza: que un toast pendiente no dispare tras desmontar el provider.
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const hide = React.useCallback(() => {
    Animated.timing(anim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setToast(null);
    });
  }, [anim]);

  const show = React.useCallback(
    (message: string, type: ToastType = "info") => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ message, type });
      Animated.timing(anim, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
      timer.current = setTimeout(hide, DURATION);
    },
    [anim, hide],
  );

  const api = React.useMemo<ToastApi>(
    () => ({
      show,
      success: (m) => show(m, "success"),
      error: (m) => show(m, "error"),
      warning: (m) => show(m, "warning"),
      info: (m) => show(m, "info"),
    }),
    [show],
  );

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-16, 0],
  });
  const Icon = toast ? CONFIG[toast.type].icon : Info;

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Animated.View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          top: insets.top + 8,
          left: 0,
          right: 0,
          alignItems: "center",
          opacity: anim,
          transform: [{ translateY }],
        }}
      >
        {toast ? (
          <View
            pointerEvents="none"
            className="mx-4 max-w-[92%] flex-row items-center gap-2.5 rounded-2xl bg-white px-4 py-3"
            style={{
              shadowColor: "#1e1b2e",
              shadowOpacity: 0.14,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              elevation: 6,
            }}
          >
            <Icon color={CONFIG[toast.type].color} size={20} />
            <Text
              className="flex-1 font-sans-medium text-sm text-ink"
              numberOfLines={2}
            >
              {toast.message}
            </Text>
          </View>
        ) : null}
      </Animated.View>
    </ToastContext.Provider>
  );
};

export default ToastProvider;
