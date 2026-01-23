import { showAutoDismissAlert } from "@/components/showAutoDismissAlert";
import { environment } from "@/environments/environment";
import { useApi } from "@/hooks/useApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCheckoutReservation() {
  const { fetchWithAuth } = useApi();
  const queryClient = useQueryClient();

  return useMutation<{ status: number; data: any }, Error, number | string>({
    mutationKey: ["reservations", "checkout"],
    mutationFn: async (reservationId: number | string) => {
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${environment.apiVersion}/reservations/${reservationId}/check-out`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        },
      );

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(
          body?.data || body?.message || "Erro ao realizar check-out",
        );
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accommodations"] });
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-checkin-today"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-guests"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-daily-revenue"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-checkout-today"] });

      showAutoDismissAlert({
        message: "Check-out realizado com sucesso!",
        duration: 2000,
      });
    },
    onError: (error) => {
      showAutoDismissAlert({
        message: "Erro ao realizar check-out",
        description: error.message,
        duration: 3000,
      });
    },
  });
}
