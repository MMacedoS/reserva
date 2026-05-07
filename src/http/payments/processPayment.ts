import { useMutation, useQueryClient } from "@tanstack/react-query";
import { environment } from "@/environments/environment";
import { useApi } from "@/hooks/useApi";
import type { PaymentRequest } from "@/http/types/payments/Payment";
import { getCashboxByUserId } from "../cashbox/getCashboxByUserId";
import { queryKeys } from "@/lib/queryKeys";

export function useProcessPayment() {
  const { fetchWithAuth } = useApi();
  const queryClient = useQueryClient();
  const { mutate: refetchCashbox } = getCashboxByUserId();

  return useMutation({
    mutationFn: async (data: PaymentRequest) => {
      if (!data.cashbox_id) {
        throw new Error("Cashbox ID is required");
      }
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${environment.apiVersion}/payments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erro ao processar pagamento");
      }

      return response.json();
    },
    onSuccess: (_, variables) => {
      // Invalidações específicas
      queryClient.invalidateQueries({ queryKey: queryKeys.payments.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.sales.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.cashbox.detail(variables.cashbox_id) });

      // Invalidações condicionais
      if (variables.sale_id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.payments.bySale(variables.sale_id) });
      }

      if (variables.reservation_id) {
        queryClient.invalidateQueries({ 
          queryKey: queryKeys.reservations.detail(variables.reservation_id) 
        });
        queryClient.invalidateQueries({ queryKey: queryKeys.reservations.all });
      }

      // Invalidar dashboard inteiro (sem duplicação)
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.dashboard.all,
        refetchType: 'all' 
      });

      // Invalidar acomodações e apartamentos
      queryClient.invalidateQueries({ queryKey: queryKeys.accommodations.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.apartments.all });

      refetchCashbox();
    },
  });
}