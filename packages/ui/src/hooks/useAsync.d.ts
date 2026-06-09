export interface AsyncState<T> {
    data: T | null;
    loading: boolean;
    error: Error | null;
    /** Reexecuta a função assíncrona mantendo os dados anteriores até resolver. */
    reload: () => void;
}
/**
 * Executa uma função assíncrona e expõe { data, loading, error, reload }.
 * Cancela atualizações de estado se o componente desmontar ou as deps mudarem,
 * evitando race conditions e warnings de "set state on unmounted".
 */
export declare function useAsync<T>(fn: () => Promise<T>, deps?: unknown[]): AsyncState<T>;
