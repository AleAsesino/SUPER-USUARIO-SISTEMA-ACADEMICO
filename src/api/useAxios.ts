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

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios({
        url,
        method,
        data: body,
        ...config,
      });
      setData(response.data);
      return response.data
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
