import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FinancialSummary } from "@/http/types/finance/FinancialReports";
import { FileText, TrendingUp, TrendingDown } from "lucide-react";

interface SummaryCardProps {
  data: FinancialSummary | undefined;
  isLoading: boolean;
}

export function SummaryCard({ data, isLoading }: SummaryCardProps) {
  if (isLoading) {
    return (
      <Card className="col-span-1 lg:col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-5" />
            Resumo Financeiro
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-2">
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data || !data.summary) {
    return (
      <Card className="col-span-1 lg:col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-5 text-indigo-600" />
            Resumo Financeiro do Período
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Sem dados disponíveis</p>
        </CardContent>
      </Card>
    );
  }

  const statusColors = {
    profit: "bg-green-100 text-green-800 border-green-200",
    loss: "bg-red-100 text-red-800 border-red-200",
    break_even: "bg-gray-100 text-gray-800 border-gray-200",
  };

  const statusLabels = {
    profit: "Lucro",
    loss: "Prejuízo",
    break_even: "Equilíbrio",
  };

  const statusIcons = {
    profit: <TrendingUp className="size-5" />,
    loss: <TrendingDown className="size-5" />,
    break_even: <FileText className="size-5" />,
  };

  return (
    <Card className="col-span-1 lg:col-span-3">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="size-5 text-indigo-600" />
          Resumo Financeiro do Período
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total de Receitas</p>
            <p className="text-2xl font-bold text-green-600">
              {data.summary.total_revenue || "R$ 0,00"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total de Despesas</p>
            <p className="text-2xl font-bold text-red-600">
              {data.summary.total_expenses || "R$ 0,00"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Saldo</p>
            <p className="text-2xl font-bold">
              {data.summary.balance || "R$ 0,00"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Margem de Lucro</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold">
                {data.summary.profit_margin?.toFixed(1) || "0.0"}%
              </p>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1 ${
                  statusColors[data.summary.status] || statusColors.break_even
                }`}
              >
                {statusIcons[data.summary.status] || statusIcons.break_even}
                {statusLabels[data.summary.status] || "Desconhecido"}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
