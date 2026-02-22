import { useQuery } from "@tanstack/react-query";
import { environment } from "@/environments/environment";
import { useApi } from "@/hooks/useApi";

export type ReservationsByApartmentReportParams = {
  checkIn: string;
  checkOut: string;
  apartmentUuid?: string;
  enabled?: boolean;
};

export type ReservationsByApartmentItem = {
  apartment: {
    id: string;
    name: string;
  };
  total_reservations: number;
  total_reservation_value: number;
  reservations: Array<{
    id: string;
    code: number;
    check_in: string;
    check_out: string;
    situation: string;
    type: string;
    amount: number;
    reservation_value: number;
  }>;
};

export type ReservationsByApartmentReport = {
  filters: {
    check_in: string;
    check_out: string;
    apartment_uuid: string | null;
  };
  report: ReservationsByApartmentItem[];
};

export function useReservationsByApartmentReport({
  checkIn,
  checkOut,
  apartmentUuid,
  enabled = true,
}: ReservationsByApartmentReportParams) {
  const { fetchWithAuth } = useApi();

  const queryParams = new URLSearchParams();
  if (checkIn) queryParams.append("check_in", checkIn);
  if (checkOut) queryParams.append("check_out", checkOut);
  if (apartmentUuid) queryParams.append("apartment_uuid", apartmentUuid);

  return useQuery<ReservationsByApartmentReport>({
    queryKey: [
      "reservations-reports-by-apartment",
      checkIn,
      checkOut,
      apartmentUuid,
    ],
    queryFn: async () => {
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${environment.apiVersion}/reports/reservations-by-apartment?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Erro ao buscar relatório de reservas por apartamento");
      }

      const json = await response.json();
      return json.data as ReservationsByApartmentReport;
    },
    enabled: enabled && !!checkIn && !!checkOut,
    staleTime: 1000 * 60,
    refetchOnWindowFocus: false,
  });
}
