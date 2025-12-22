import { useApi } from "@/hooks/useApi";
import { environment } from "@/environments/environment";
import { useQuery } from "@tanstack/react-query";
import type {
  FinancialDashboard,
  Revenue,
  Expenses,
  CashFlow,
  PaymentMethods,
  FinancialSummary,
} from "../types/finance/FinancialReports";

interface DateRangeParams {
  start_date: string;
  end_date: string;
  enabled?: boolean;
}

async function processResponse<T>(
  response: Response,
  endpoint: string
): Promise<T> {
  if (!response.ok) {
    const contentType = response.headers.get("content-type");
    let errorMessage = `Erro ${response.status} em ${endpoint}`;

    try {
      if (contentType?.includes("application/json")) {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } else {
        const text = await response.text();
        console.error(
          `Erro em ${endpoint} (não-JSON):`,
          text.substring(0, 200)
        );
        errorMessage = `${errorMessage}. Verifique se a rota existe no backend.`;
      }
    } catch (e) {
      console.error(`Erro ao processar resposta de erro de ${endpoint}:`, e);
    }

    throw new Error(errorMessage);
  }

  const contentType = response.headers.get("content-type");
  if (!contentType?.includes("application/json")) {
    const text = await response.text();
    console.error(`${endpoint} retornou não-JSON:`, text.substring(0, 200));
    throw new Error(
      `API ${endpoint} não retornou JSON. Verifique se a rota está implementada.`
    );
  }

  try {
    const json = await response.json();
    if (json && typeof json === "object" && "data" in json) {
      return json.data as T;
    }

    return json as T;
  } catch (e) {
    console.error(`Erro ao parsear JSON de ${endpoint}:`, e);
    throw new Error(`Resposta inválida de ${endpoint}`);
  }
}

export function useFinancialDashboard({
  start_date,
  end_date,
  enabled = true,
}: DateRangeParams) {
  const { fetchWithAuth } = useApi();

  return useQuery({
    queryKey: ["financial-dashboard", start_date, end_date],
    queryFn: async () => {
      const params = new URLSearchParams({ start_date, end_date });
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${environment.apiVersion}/financial/dashboard?${params}`,
        { method: "GET", credentials: "include" }
      );

      return processResponse<FinancialDashboard>(response, "dashboard");
    },
    enabled: enabled && !!start_date && !!end_date,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export function useFinancialRevenue({
  start_date,
  end_date,
  enabled = true,
}: DateRangeParams) {
  const { fetchWithAuth } = useApi();

  return useQuery({
    queryKey: ["financial-revenue", start_date, end_date],
    queryFn: async () => {
      const params = new URLSearchParams({ start_date, end_date });
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${environment.apiVersion}/financial/revenue?${params}`,
        { method: "GET", credentials: "include" }
      );

      return processResponse<Revenue>(response, "revenue");
    },
    enabled: enabled && !!start_date && !!end_date,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export function useFinancialExpenses({
  start_date,
  end_date,
  enabled = true,
}: DateRangeParams) {
  const { fetchWithAuth } = useApi();

  return useQuery({
    queryKey: ["financial-expenses", start_date, end_date],
    queryFn: async () => {
      const params = new URLSearchParams({ start_date, end_date });
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${environment.apiVersion}/financial/expenses?${params}`,
        { method: "GET", credentials: "include" }
      );

      return processResponse<Expenses>(response, "expenses");
    },
    enabled: enabled && !!start_date && !!end_date,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export function useFinancialCashFlow({
  start_date,
  end_date,
  enabled = true,
}: DateRangeParams) {
  const { fetchWithAuth } = useApi();

  return useQuery({
    queryKey: ["financial-cash-flow", start_date, end_date],
    queryFn: async () => {
      const params = new URLSearchParams({ start_date, end_date });
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${environment.apiVersion}/financial/cash-flow?${params}`,
        { method: "GET", credentials: "include" }
      );

      return processResponse<CashFlow>(response, "cash-flow");
    },
    enabled: enabled && !!start_date && !!end_date,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export function useFinancialPaymentMethods({
  start_date,
  end_date,
  enabled = true,
}: DateRangeParams) {
  const { fetchWithAuth } = useApi();

  return useQuery({
    queryKey: ["financial-payment-methods", start_date, end_date],
    queryFn: async () => {
      const params = new URLSearchParams({ start_date, end_date });
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${environment.apiVersion}/financial/payment-methods?${params}`,
        { method: "GET", credentials: "include" }
      );

      return processResponse<PaymentMethods>(response, "payment-methods");
    },
    enabled: enabled && !!start_date && !!end_date,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export function useFinancialSummary({
  start_date,
  end_date,
  enabled = true,
}: DateRangeParams) {
  const { fetchWithAuth } = useApi();

  return useQuery({
    queryKey: ["financial-summary", start_date, end_date],
    queryFn: async () => {
      const params = new URLSearchParams({ start_date, end_date });
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${environment.apiVersion}/financial/summary?${params}`,
        { method: "GET", credentials: "include" }
      );

      return processResponse<FinancialSummary>(response, "summary");
    },
    enabled: enabled && !!start_date && !!end_date,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}
