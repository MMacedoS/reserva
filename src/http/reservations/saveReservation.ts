import { useMutation, useQueryClient } from "@tanstack/react-query";
import { environment } from "@/environments/environment";
import { useApi } from "@/hooks/useApi";
import { showAutoDismissAlert } from "@/components/showAutoDismissAlert";
import type {
  ReservationRequest,
  Reservation,
} from "@/http/types/reservations/Reservation";

type ApiResponse = { status: number; data: Reservation };

export function useSaveReservation() {
  const { fetchWithAuth } = useApi();
  const queryClient = useQueryClient();

  return useMutation<ApiResponse, Error, ReservationRequest>({
    mutationFn: async (payload: ReservationRequest) => {
      const isUpdate = !!payload.id;
      const { id, ...body } = payload;
      const url = isUpdate
        ? `${environment.apiUrl}/${environment.apiVersion}/reservations/${id}`
        : `${environment.apiUrl}/${environment.apiVersion}/reservations`;

      const response = await fetchWithAuth(url, {
        method: isUpdate ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(
          body?.data.message,
        );
      }

      const json = await response.json();
      return json;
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
        message: "Reserva salva com sucesso!",
        description: "A lista de reservas foi atualizada.",
        duration: 3000,
      });
    },
    onError: (error) => {
      showAutoDismissAlert({
        message: "Erro ao Tentar salvar reserva",
        description: error.message,
        duration: 3000,
      });
    },
  });
}
