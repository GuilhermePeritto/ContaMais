import { ApiError } from "@contamais/shared";
import { useState } from "react";

/**
 * Encapsula o ciclo submit → loading → erro de um formulário assíncrono.
 * Converte ApiError/Error em mensagem amigável.
 */
export function useSubmit<Args extends unknown[]>(
  action: (...args: Args) => Promise<void>,
  fallbackMessage = "Algo deu errado. Tente novamente.",
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(...args: Args) {
    setError(null);
    setLoading(true);
    try {
      await action(...args);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : fallbackMessage);
    } finally {
      setLoading(false);
    }
  }

  return { submit, loading, error, setError };
}
