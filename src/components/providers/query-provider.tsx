"use client"

import React from 'react'
import {
  QueryClient,
  QueryClientProvider,
  QueryCache,
  MutationCache,
  isServer,
} from '@tanstack/react-query'
import { signOut } from 'next-auth/react'
import { ApiRequestError } from '@/lib/api/baseApi'
import { toast } from 'sonner'
import { useTranslation } from '@/context/i18n-context'

function noRetryOnClientErrors(failureCount: number, error: unknown) {
  if (error instanceof ApiRequestError && (error.status === 401 || error.status === 422)) return false
  return failureCount < 2
}

type GlobalErrorHandler = (error: unknown) => void

let activeErrorHandler: GlobalErrorHandler | null = null

function handleGlobalErrors(error: unknown) {
  if (activeErrorHandler) {
    activeErrorHandler(error)
    return
  }

  if (error instanceof ApiRequestError && error.status === 401) {
    signOut({ redirect: true, callbackUrl: '/login' })
  }
}

function makeQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: handleGlobalErrors }),
    mutationCache: new MutationCache({ onError: handleGlobalErrors }),
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
        retry: noRetryOnClientErrors,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchOnMount: true,
      },
      mutations: {
        retry: (failureCount, error) => {
          if (error instanceof ApiRequestError && (error.status === 401 || error.status === 422)) return false
          return failureCount < 2
        },
      },
    },
  })
}

let browserQueryClient: QueryClient | undefined = undefined

function getQueryClient() {
  if (isServer) {
    return makeQueryClient()
  }
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient()
  }
  return browserQueryClient
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()

  React.useEffect(() => {
    activeErrorHandler = (error: unknown) => {
      if (error instanceof ApiRequestError) {
        if (error.status === 401) {
          signOut({ redirect: true, callbackUrl: '/login' })
          return
        }

        if (error.status === 422) {
          const details = error.details as { message?: string; errors?: Record<string, string[]> } | undefined
          const validationErrors = details?.errors

          if (validationErrors && typeof validationErrors === 'object') {
            const messages = Object.values(validationErrors)
              .flat()
              .filter((msg): msg is string => typeof msg === 'string' && msg.length > 0)

            if (messages.length > 0) {
              toast.error(details?.message || error.message || t('validation.error_title'), {
                description: (
                  <ul className="mt-1.5 list-disc pl-4 space-y-0.5 text-xs font-medium">
                    {messages.map((msg, index) => (
                      <li key={index}>{msg}</li>
                    ))}
                  </ul>
                ),
                position: 'top-right',
                duration: 5000,
              })
              return
            }
          }

          toast.error(t('validation.error_title'), {
            description: details?.message || error.message || t('validation.invalid_data'),
            position: 'top-right',
            duration: 5000,
          })
        }
      }
    }

    return () => {
      activeErrorHandler = null
    }
  }, [t])

  const client = getQueryClient()

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

