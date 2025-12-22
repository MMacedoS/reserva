import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useFinancialDashboard,
  useFinancialRevenue,
  useFinancialExpenses,
  useFinancialCashFlow,
  useFinancialPaymentMethods,
  useFinancialSummary,
} from "@/http/finance/financialReportsRequests";
import { RevenueCard } from "./components/RevenueCard";
import { ExpensesCard } from "./components/ExpensesCard";
import { CashFlowCard } from "./components/CashFlowCard";
import { PaymentMethodsCard } from "./components/PaymentMethodsCard";
import { SummaryCard } from "./components/SummaryCard";
import { Calendar, FileText, RefreshCw } from "lucide-react";
import { addDays } from "date-fns";

export default function FinancialReportsPage() {
  const hoje = new Date();
  const dataInicialPadrao = addDays(hoje, -30).toISOString().split("T")[0];
  const dataFinalPadrao = hoje.toISOString().split("T")[0];

  const [startDate, setStartDate] = useState(dataInicialPadrao);
  const [endDate, setEndDate] = useState(dataFinalPadrao);
  const [activeTab, setActiveTab] = useState("dashboard");

  const {
    data: dashboardData,
    isLoading: loadingDashboard,
    refetch: refetchDashboard,
    error: errorDashboard,
  } = useFinancialDashboard({
    start_date: startDate,
    end_date: endDate,
    enabled: true,
  });

  const {
    data: revenueData,
    isLoading: loadingRevenue,
    refetch: refetchRevenue,
    error: errorRevenue,
  } = useFinancialRevenue({
    start_date: startDate,
    end_date: endDate,
    enabled: true,
  });

  const {
    data: expensesData,
    isLoading: loadingExpenses,
    refetch: refetchExpenses,
    error: errorExpenses,
  } = useFinancialExpenses({
    start_date: startDate,
    end_date: endDate,
    enabled: true,
  });

  const {
    data: cashFlowData,
    isLoading: loadingCashFlow,
    refetch: refetchCashFlow,
    error: errorCashFlow,
  } = useFinancialCashFlow({
    start_date: startDate,
    end_date: endDate,
    enabled: true,
  });

  const {
    data: paymentMethodsData,
    isLoading: loadingPaymentMethods,
    refetch: refetchPaymentMethods,
    error: errorPaymentMethods,
  } = useFinancialPaymentMethods({
    start_date: startDate,
    end_date: endDate,
    enabled: true,
  });

  const {
    data: summaryData,
    isLoading: loadingSummary,
    refetch: refetchSummary,
    error: errorSummary,
  } = useFinancialSummary({
    start_date: startDate,
    end_date: endDate,
    enabled: true,
  });

  const handleRefresh = () => {
    switch (activeTab) {
      case "dashboard":
        refetchDashboard();
        break;
      case "revenue":
        refetchRevenue();
        break;
      case "expenses":
        refetchExpenses();
        break;
      case "cash-flow":
        refetchCashFlow();
        break;
      case "payment-methods":
        refetchPaymentMethods();
        break;
      case "summary":
        refetchSummary();
        break;
    }
  };

  const resetDates = () => {
    setStartDate(dataInicialPadrao);
    setEndDate(dataFinalPadrao);
  };

  return (
    <Sidebar>
      <div className="space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="size-6" />
              Relatórios Financeiros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm flex items-center gap-2">
                    <Calendar className="size-4" />
                    Data Inicial
                  </Label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm flex items-center gap-2">
                    <Calendar className="size-4" />
                    Data Final
                  </Label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={resetDates}>
                  Limpar
                </Button>
                <Button
                  onClick={handleRefresh}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="size-4" />
                  Atualizar
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Período selecionado: {startDate} até {endDate}
            </p>

            {(errorDashboard ||
              errorRevenue ||
              errorExpenses ||
              errorCashFlow ||
              errorPaymentMethods ||
              errorSummary) && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                <p className="font-semibold">Erro ao carregar dados:</p>
                {errorDashboard && (
                  <p>Dashboard: {(errorDashboard as Error).message}</p>
                )}
                {errorRevenue && (
                  <p>Receitas: {(errorRevenue as Error).message}</p>
                )}
                {errorExpenses && (
                  <p>Despesas: {(errorExpenses as Error).message}</p>
                )}
                {errorCashFlow && (
                  <p>Fluxo de Caixa: {(errorCashFlow as Error).message}</p>
                )}
                {errorPaymentMethods && (
                  <p>
                    Formas de Pagamento:{" "}
                    {(errorPaymentMethods as Error).message}
                  </p>
                )}
                {errorSummary && (
                  <p>Resumo: {(errorSummary as Error).message}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-6">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="revenue">Receitas</TabsTrigger>
            <TabsTrigger value="expenses">Despesas</TabsTrigger>
            <TabsTrigger value="cash-flow">Fluxo de Caixa</TabsTrigger>
            <TabsTrigger value="payment-methods">Pagamentos</TabsTrigger>
            <TabsTrigger value="summary">Resumo</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-4">
            {!loadingDashboard && !dashboardData && (
              <Card className="bg-yellow-50 border-yellow-200">
                <CardHeader>
                  <CardTitle className="text-yellow-800">
                    Nenhum dado retornado
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-yellow-700">
                    O sistema não retornou dados para o período selecionado.
                    Verifique:
                  </p>
                  <ul className="list-disc list-inside text-sm text-yellow-700 mt-2">
                    <li>
                      Se há dados no período {startDate} até {endDate}
                    </li>
                    <li>Se o backend está rodando corretamente</li>
                    <li>Se as permissões estão configuradas</li>
                    <li>Console do navegador para mais detalhes</li>
                  </ul>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <RevenueCard
                data={dashboardData?.revenue}
                isLoading={loadingDashboard}
              />
              <ExpensesCard
                data={dashboardData?.expenses}
                isLoading={loadingDashboard}
              />
              <Card>
                <CardHeader>
                  <CardTitle>Saldo do Período</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingDashboard ? (
                    <div className="animate-pulse">
                      <div className="h-8 bg-gray-200 rounded w-32"></div>
                    </div>
                  ) : (
                    <div>
                      <p className="text-3xl font-bold text-blue-600">
                        {dashboardData?.balance}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Receitas - Despesas
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            <PaymentMethodsCard
              data={dashboardData?.payment_methods}
              isLoading={loadingDashboard}
            />
          </TabsContent>

          <TabsContent value="revenue" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <RevenueCard data={revenueData} isLoading={loadingRevenue} />
            </div>
          </TabsContent>

          <TabsContent value="expenses" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ExpensesCard data={expensesData} isLoading={loadingExpenses} />
            </div>
          </TabsContent>

          <TabsContent value="cash-flow" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <CashFlowCard data={cashFlowData} isLoading={loadingCashFlow} />
            </div>
          </TabsContent>

          <TabsContent value="payment-methods" className="space-y-4">
            <PaymentMethodsCard
              data={paymentMethodsData}
              isLoading={loadingPaymentMethods}
            />
          </TabsContent>

          <TabsContent value="summary" className="space-y-4">
            <SummaryCard data={summaryData} isLoading={loadingSummary} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <RevenueCard
                data={summaryData?.revenue}
                isLoading={loadingSummary}
              />
              <ExpensesCard
                data={summaryData?.expenses}
                isLoading={loadingSummary}
              />
              <CashFlowCard
                data={summaryData?.cash_flow}
                isLoading={loadingSummary}
              />
            </div>

            <PaymentMethodsCard
              data={summaryData?.payment_methods}
              isLoading={loadingSummary}
            />
          </TabsContent>
        </Tabs>
      </div>
    </Sidebar>
  );
}
