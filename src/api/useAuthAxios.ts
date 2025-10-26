import { AxiosRequestConfig, Method } from "axios";
import { useAxios } from "./useAxios";




interface UseAuthAxiosProps<T> {
  url: string;
  token: string;
  method?: Method;
  body?: any;
  config?: AxiosRequestConfig;
  manual?: boolean
}

export function useAuthAxios<T>({ url, token, method = "GET", body, config, manual=false }: UseAuthAxiosProps<T>) {
  const authConfig: AxiosRequestConfig = {
    ...config,
    headers: {
      ...(config?.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  };

  return useAxios<T>({ url, method, body, config: authConfig, manual });
}
