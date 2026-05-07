import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter} from "react-router-dom";
import { AppRoutes } from "./routers/Routes";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minutos - equilíbrio para sistema de reservas
      gcTime: 1000 * 60 * 5, // 5 minutos - limpa memória de dados não usados
      refetchOnWindowFocus: true, // Mantém para garantir dados frescos
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
    </QueryClientProvider>
  )
}