import React from "react";
import { TextInputProps } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import clsx from "clsx";
import { View, Text, TextInput, Pressable } from "@/tw";

interface Props extends Omit<TextInputProps, "style"> {
  label: string;
  error?: string;
  helper?: string;
  /** Muestra toggle de visibilidad y alterna secureTextEntry. */
  isPassword?: boolean;
  className?: string;
}

const PLACEHOLDER = "#1e1b2e59"; // ink @ ~35% — legible pero suave

/**
 * Campo de formulario del sistema (port del `TextField` web): label + input +
 * error/helper, con toggle de contraseña. Altura ~52px, tipografía Plus Jakarta
 * en su peso real y estado de foco (borde ink). En RN usar con `react-hook-form`
 * vía `Controller`.
 */
const TextField: React.FC<Props> = ({
  label,
  error,
  helper,
  isPassword,
  className,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [show, setShow] = React.useState(false);
  const [focused, setFocused] = React.useState(false);

  return (
    <View className={className}>
      <Text className="mb-2 font-sans-medium text-sm text-ink">{label}</Text>
      <View className="relative justify-center">
        <TextInput
          placeholderTextColor={PLACEHOLDER}
          secureTextEntry={isPassword ? !show : false}
          textAlignVertical="center"
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
          className={clsx(
            "min-h-[54px] rounded-2xl border-2 bg-white px-5 py-3.5 font-sans text-base leading-5 text-ink",
            isPassword && "pr-14",
            error
              ? "border-destructive"
              : focused
                ? "border-ink"
                : "border-ink/10",
          )}
        />
        {isPassword && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={show ? "Ocultar contraseña" : "Mostrar contraseña"}
            onPress={() => setShow((s) => !s)}
            className="absolute right-2 h-11 w-11 items-center justify-center rounded-full active:bg-cloud"
          >
            {show ? (
              <EyeOff size={20} color="#1e1b2e80" />
            ) : (
              <Eye size={20} color="#1e1b2e80" />
            )}
          </Pressable>
        )}
      </View>
      {error ? (
        <Text className="mt-1.5 font-sans text-sm text-destructive">{error}</Text>
      ) : helper ? (
        <Text className="mt-1.5 font-sans text-sm text-ink/55">{helper}</Text>
      ) : null}
    </View>
  );
};

export default TextField;
