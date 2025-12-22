import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Revenue } from "@/http/types/finance/FinancialReports";
import { TrendingUp } from "lucide-react";

interface RevenueCardProps {
  data: Revenue | undefined;
  isLoading: boolean;
}

export function RevenueCard({ data, isLoading }: RevenueCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-5" />
            Receitas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-2">
            <div className="h-8 bg-gray-200 rounded w-32"></div>
            <div className="h-4 bg-gray-200 rounded w-24"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data || !data.breakdown) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-5 text-green-600" />
            Receitas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {!data ? "Sem dados disponíveis" : "Estrutura de dados incompleta"}
          </p>
          {data && (
            <pre className="text-xs mt-2 p-2 bg-gray-100 rounded overflow-auto max-h-40">
              {JSON.stringify(data, null, 2)}
            </pre>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="size-5 text-green-600" />
          Receitas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-3xl font-bold text-green-600">
              {data.total || "R$ 0,00"}
            </p>
            <p className="text-sm text-muted-foreground">Total de receitas</p>
          </div>

          {data.breakdown && (
            <div className="space-y-2 pt-4 border-t">
              {data.breakdown.reservations && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Reservas
                  </span>
                  <div className="text-right">
                    <p className="font-semibold">
                      {data.breakdown.reservations.amount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {data.breakdown.reservations.percentage?.toFixed(1)}%
                    </p>
                  </div>
                </div>
              )}

              {data.breakdown.sales && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Vendas</span>
                  <div className="text-right">
                    <p className="font-semibold">
                      {data.breakdown.sales.amount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {data.breakdown.sales.percentage?.toFixed(1)}%
                    </p>
                  </div>
                </div>
              )}

              {data.breakdown.diaries && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Diárias</span>
                  <div className="text-right">
                    <p className="font-semibold">
                      {data.breakdown.diaries.amount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {data.breakdown.diaries.percentage?.toFixed(1)}%
                    </p>
                  </div>
                </div>
              )}

              {data.breakdown.consumptions && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Consumos
                  </span>
                  <div className="text-right">
                    <p className="font-semibold">
                      {data.breakdown.consumptions.amount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {data.breakdown.consumptions.percentage?.toFixed(1)}%
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
