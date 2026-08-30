"use client"

import React from 'react'
import { QueryClient, QueryClientProvider, QueryCache, MutationCache } from '@tanstack/react-query'
import { signOut } from 'next-auth/react'
import { ApiRequestError } from '@/lib/api/baseApi'
import { toast } from 'sonner'
import { useTranslation } from '@/context/i18n-context'

function noRetryOnClientErrors(failureCount: number, error: unknown) {
  if (error instanceof ApiRequestError && (error.status === 401 || error.status === 422)) return false
  return failureCount < 2
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()
  const tRef = React.useRef(t)

  React.useEffect(() => {
    tRef.current = t
  }, [t])

  const [client] = React.useState(() => {
    const handleGlobalErrors = (error: unknown) => {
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
              toast.error(details?.message || error.message || tRef.current('validation.error_title'), {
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

          toast.error(tRef.current('validation.error_title'), {
            description: details?.message || error.message || tRef.current('validation.invalid_data'),
            position: 'top-right',
            duration: 5000,
          })
        }
      }
    }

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
  })

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
