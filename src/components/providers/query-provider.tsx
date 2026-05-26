"use client"

import React from 'react'
import { QueryClient, QueryClientProvider, QueryCache, MutationCache } from '@tanstack/react-query'
import { signOut } from 'next-auth/react'
import { ApiRequestError } from '@/lib/api/baseApi'

function handle401(error: unknown) {
  if (error instanceof ApiRequestError && error.status === 401) {
    signOut({ redirect: true, callbackUrl: '/login' })
  }
}

function noRetryOn401(failureCount: number, error: unknown) {
  if (error instanceof ApiRequestError && error.status === 401) return false
  return failureCount < 2
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(() => new QueryClient({
    queryCache: new QueryCache({ onError: handle401 }),
    mutationCache: new MutationCache({ onError: handle401 }),
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
        retry: noRetryOn401,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        refetchOnMount: true,
      },
      mutations: {
        retry: (failureCount, error) => {
          if (error instanceof ApiRequestError && error.status === 401) return false
          return failureCount < 3
        },
      },
    },
  }))
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
