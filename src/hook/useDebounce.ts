import { useEffect, useState } from "react";

/**
 * Devuelve una versión "retrasada" del valor: sólo se actualiza cuando el
 * valor deja de cambiar durante `delay` ms. Útil para inputs de texto donde
 * no querés disparar una consulta por cada tecla.
 */
function useDebounce<T>(value: T, delay?: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay ?? 500);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
