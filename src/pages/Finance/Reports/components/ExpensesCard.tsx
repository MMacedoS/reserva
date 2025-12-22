import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Expenses } from "@/http/types/finance/FinancialReports";
import { TrendingDown } from "lucide-react";

interface ExpensesCardProps {
  data: Expenses | undefined;
  isLoading: boolean;
}

export function ExpensesCard({ data, isLoading }: ExpensesCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="size-5" />
            Despesas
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
            <TrendingDown className="size-5 text-red-600" />
            Despesas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Sem dados disponíveis</p>
        </CardContent>
      </Card>
    );
  }

  const paymentForms = data.by_payment_form
    ? Object.entries(data.by_payment_form)
    : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingDown className="size-5 text-red-600" />
          Despesas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-3xl font-bold text-red-600">
              {data.total || "R$ 0,00"}
            </p>
            <p className="text-sm text-muted-foreground">Total de despesas</p>
          </div>

          <div className="space-y-2 pt-4 border-t">
            {data.withdrawals && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Sangrias</span>
                <div className="text-right">
                  <p className="font-semibold">{data.withdrawals.amount}</p>
                  <p className="text-xs text-muted-foreground">
                    {data.withdrawals.percentage?.toFixed(1)}%
                  </p>
                </div>
              </div>
            )}

            {paymentForms.map(([key, value]) => (
              <div key={key} className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground capitalize">
                  {value.label || key.replace("_", " ")}
                </span>
                <div className="text-right">
                  <p className="font-semibold">{value.amount}</p>
                  <p className="text-xs text-muted-foreground">
                    {value.percentage?.toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
