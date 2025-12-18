import { useQuery } from "@tanstack/react-query";
import { environment } from "@/environments/environment";
import { useApi } from "@/hooks/useApi";
import type { Consumption } from "@/http/types/reports/Consumption";

interface ConsumptionsReportParams {
  startDate: string;
  endDate: string;
  name?: string;
  enabled?: boolean;
}

interface ConsumptionsReportResponse {
  consumptions: Consumption[];
}

export function useConsumptionsReport({
  startDate,
  endDate,
  name,
  enabled = true,
}: ConsumptionsReportParams) {
  const { fetchWithAuth } = useApi();

  const queryParams = new URLSearchParams();
  if (startDate) queryParams.append("start_date", startDate);
  if (endDate) queryParams.append("end_date", endDate);
  if (name) queryParams.append("name", name);

  return useQuery<ConsumptionsReportResponse>({
    queryKey: ["consumptions-report", startDate, endDate, name],
    queryFn: async () => {
      const response = await fetchWithAuth(
        `${environment.apiUrl}/${
          environment.apiVersion
        }/consumptions-all?${queryParams.toString()}`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Erro ao buscar relatório de consumos");
      }

      const json = await response.json();
      return json.data;
    },
    enabled: enabled && !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}
