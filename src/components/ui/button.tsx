import React from "react";
import { ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import clsx from "clsx";
import { Pressable, Text } from "@/tw";

type Variant = "primary" | "secondary" | "accent" | "destructive";
type Size = "md" | "lg";

interface Props {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
  loadingText?: string;
  /** Navega a esta ruta al presionar (equivalente al `href` de la web). */
  href?: string;
  onPress?: () => void;
  disabled?: boolean;
  className?: string;
}

const VARIANT_BG: Record<Variant, string> = {
  primary: "bg-ink",
  secondary: "bg-white border border-ink/20",
  accent: "bg-coral",
  destructive: "bg-destructive",
};
const VARIANT_TEXT: Record<Variant, string> = {
  primary: "text-white",
  secondary: "text-ink",
  accent: "text-white",
  destructive: "text-white",
};
const SIZE: Record<Size, string> = {
  md: "min-h-[44px] px-6 py-3",
  lg: "min-h-[52px] px-8 py-4",
};

/**
 * Botón del sistema (port del `Button` web). Renderiza navegación si recibe
 * `href`, si no ejecuta `onPress`. Variantes primary (ink) / secondary
 * (outline) / accent (coral) / destructive (rojo, para confirmar acciones
 * irreversibles). Misma API que la web.
 */
const Button: React.FC<Props> = ({
  children,
  variant = "primary",
  size = "md",
  fullWidth,
  loading,
  loadingText,
  href,
  onPress,
  disabled,
  className,
}) => {
  const router = useRouter();
  const isDisabled = disabled || loading;

  const handlePress = () => {
    if (isDisabled) return;
    if (href) router.push(href as never);
    else onPress?.();
  };

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={handlePress}
      className={clsx(
        "flex-row items-center justify-center gap-2 rounded-2xl active:opacity-90",
        VARIANT_BG[variant],
        SIZE[size],
        fullWidth && "w-full",
        isDisabled && "opacity-50",
        className,
      )}
    >
      {loading && (
        <ActivityIndicator
          size="small"
          color={variant === "secondary" ? "#1e1b2e" : "#ffffff"}
        />
      )}
      {(() => {
        const textClass = clsx("font-sans-bold text-base", VARIANT_TEXT[variant]);
        if (loading && loadingText) {
          return <Text className={textClass}>{loadingText}</Text>;
        }
        if (typeof children === "string" || typeof children === "number") {
          return <Text className={textClass}>{children}</Text>;
        }
        if (Array.isArray(children)) {
          const isOnlyPrimitives = children.every(
            (c) =>
              typeof c === "string" ||
              typeof c === "number" ||
              c == null ||
              typeof c === "boolean",
          );
          if (isOnlyPrimitives) {
            return <Text className={textClass}>{children}</Text>;
          }
          return children.map((c, i) => {
            if (typeof c === "string" || typeof c === "number") {
              return (
                <Text key={i} className={textClass}>
                  {c}
                </Text>
              );
            }
            return c;
          });
        }
        return children;
      })()}
    </Pressable>
  );
};

export default Button;
