import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CashFlow } from "@/http/types/finance/FinancialReports";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

interface CashFlowCardProps {
  data: CashFlow | undefined;
  isLoading: boolean;
}

export function CashFlowCard({ data, isLoading }: CashFlowCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUpDown className="size-5" />
            Fluxo de Caixa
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

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUpDown className="size-5 text-blue-600" />
            Fluxo de Caixa
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Sem dados disponíveis</p>
        </CardContent>
      </Card>
    );
  }

  const statusColors = {
    positive: "text-green-600",
    negative: "text-red-600",
    neutral: "text-gray-600",
  };

  const statusLabels = {
    positive: "Positivo",
    negative: "Negativo",
    neutral: "Neutro",
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ArrowUpDown className="size-5 text-blue-600" />
          Fluxo de Caixa
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.net_flow && (
            <div>
              <p
                className={`text-3xl font-bold ${
                  statusColors[data.net_flow.status] || "text-gray-600"
                }`}
              >
                {data.net_flow.amount || "R$ 0,00"}
              </p>
              <p className="text-sm text-muted-foreground">
                Fluxo Líquido -{" "}
                {statusLabels[data.net_flow.status] || "Desconhecido"}
              </p>
            </div>
          )}

          <div className="space-y-3 pt-4 border-t">
            {data.inputs && (
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <ArrowUp className="size-4 text-green-600" />
                  <span className="text-sm text-muted-foreground">
                    Entradas
                  </span>
                </div>
                <p className="font-semibold text-green-600">
                  {data.inputs.amount}
                </p>
              </div>
            )}

            {data.outputs && (
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <ArrowDown className="size-4 text-red-600" />
                  <span className="text-sm text-muted-foreground">Saídas</span>
                </div>
                <p className="font-semibold text-red-600">
                  {data.outputs.amount}
                </p>
              </div>
            )}

            {data.withdrawals && (
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <ArrowDown className="size-4 text-orange-600" />
                  <span className="text-sm text-muted-foreground">
                    Sangrias
                  </span>
                </div>
                <p className="font-semibold text-orange-600">
                  {data.withdrawals.amount}
                </p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
