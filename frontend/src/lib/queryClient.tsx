import { useState, type ReactNode } from 'react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';

function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    new QueryClient({
      defaultOptions: {
        queries: {
          refetchOnWindowFocus: false,
        },
      },
    })
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

export { QueryProvider };
