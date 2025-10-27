// ...existing code...
import { useState, useEffect, useCallback } from "react";
import axios, { AxiosRequestConfig, Method } from "axios";

interface UseAxiosProps<T> {
  url: string;
  method?: Method;
  body?: any;
  config?: AxiosRequestConfig;
  manual?: boolean; // <-- nuevo
}

export function useAxios<T>({
  url,
  method = "GET",
  body,
  config,
  manual = false, // por defecto false, se ejecuta automático
}: UseAxiosProps<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Resuelve base desde .env (Vite): si la URL es absoluta, la usamos tal cual.
  const resolveUrl = (u: string) => {
    const base = (import.meta as any).env?.VITE_API_URL ?? "";
    // si ya es absoluta (http(s) o protocolo relativo //) devolver tal cual
    if (/^(https?:)?\/\//i.test(u)) return u;
    // unir base + ruta, cuidando barras
    if (!base) return u;
    return `${base.replace(/\/$/, "")}/${u.replace(/^\//, "")}`;
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios({
        url: resolveUrl(url),
        method,
        data: body,
        ...config,
      });
      setData(response.data);
      return response.data;
    } catch (err: any) {
      setError(err.message || "Error al realizar la petición");
    } finally {
      setLoading(false);
    }
  }, [url, method, JSON.stringify(body), JSON.stringify(config)]);

  useEffect(() => {
    if (!manual) {
      fetchData();
    }
  }, [fetchData, manual]);

  return { data, loading, error, fetchData }; // <-- exponemos fetchData para manual
}
// ...existing code...