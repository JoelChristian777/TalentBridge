'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#161922',
            color: '#eef0f6',
            border: '1px solid #2a3045',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#fbbf24', secondary: '#0d0f14' } },
          error:   { iconTheme: { primary: '#f87171', secondary: '#0d0f14' } },
        }}
      />
    </QueryClientProvider>
  );
}
