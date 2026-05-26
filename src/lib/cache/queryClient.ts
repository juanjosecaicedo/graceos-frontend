import {QueryClient} from '@tanstack/react-query';
import { ApiRequestError } from '@/lib/api/baseApi';

export const createQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: (failureCount, error) => {
        if (error instanceof ApiRequestError && error.status === 401) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
    mutations: {
      retry: (failureCount, error) => {
        if (error instanceof ApiRequestError && error.status === 401) return false;
        return failureCount < 3;
      },
    },
  }
});

export const queryClient = createQueryClient();