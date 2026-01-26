import { showAutoDismissAlert } from "@/components/showAutoDismissAlert";
import { environment } from "@/environments/environment";
import { useApi } from "@/hooks/useApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useConfirmReservation() {
  const { fetchWithAuth } = useApi();
  const queryClient = useQueryClient();

  return useMutation<{ status: number; data: any }, Error, string>({
    mutationKey: ["reservations", "confirm"],
    mutationFn: async (reservationId: string) => {
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${environment.apiVersion}/reservations/${reservationId}/confirm`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        },
      );

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(
          body?.data || body?.message || "Erro ao confirmar reserva",
        );
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["accommodations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-checkout-today"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-checkin-today"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-guests"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-daily-revenue"] });
      queryClient.invalidateQueries({ queryKey: ["apartments", 1] });
      queryClient.invalidateQueries({ queryKey: ["reservations", "available"] });
      showAutoDismissAlert({
        message: "Reserva confirmada com sucesso!",
        duration: 2000,
      });
    },
    onError: (error) => {
      showAutoDismissAlert({
        message: "Erro ao confirmar reserva",
        description: error.message,
        duration: 3000,
      });
    },
  });
}
