import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PermissionGuard } from "@/components/PermissionGuard";
import { addDays } from "date-fns";
import { formatValueToBRL } from "@/lib/utils";
import { Sidebar } from "@/components/layout/Sidebar";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/DataTable";
import { getProducts } from "@/http/products/getProducts";
import type { Product } from "@/http/types/products/Product";
import { useConsumptionsReport } from "@/http/reports/getConsumptionsReport";
import type { Consumption } from "@/http/types/reports/Consumption";

const columns: ColumnDef<Consumption>[] = [
  {
    accessorKey: "name",
    header: "Produto",
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue("name")}</div>
    ),
  },
  {
    accessorKey: "total_quantity",
    header: "Quantidade Total",
    cell: ({ row }) => {
      const quantity = row.getValue("total_quantity") as string;
      return <div className="text-sm text-gray-600">{quantity}</div>;
    },
  },
  {
    accessorKey: "total_amount",
    header: "Valor Total",
    cell: ({ row }) => {
      const amount = row.getValue("total_amount") as string;
      return (
        <div className="text-sm text-gray-600">
          {formatValueToBRL(Number(amount))}
        </div>
      );
    },
  },
];

export function ConsumptionsReportPage() {
  const hoje = new Date();

  const dataInicialPadrao = addDays(hoje, -7).toISOString().split("T")[0];

  const dataFinalPadrao = hoje.toISOString().split("T")[0];

  const [startDate, setStartDate] = useState(dataInicialPadrao);

  const [endDate, setEndDate] = useState(dataFinalPadrao);

  const [selectedProductName, setSelectedProductName] = useState<string>("");

  const { data: productsData } = getProducts({
    page: 1,
    limit: 1000,
    status: "1",
  });

  const products = productsData?.data.products || [];

  const { data: consumptionsData } = useConsumptionsReport({
    startDate,
    endDate,
    name: selectedProductName,
    enabled: true,
  });

  const consumptions = consumptionsData?.consumptions || [];

  const handleProductSelect = (productId: string) => {
    if (productId === "all") {
      setSelectedProductName("");
      return;
    }
    const product = products.find((p: Product) => p.id === productId);
    if (product?.name) {
      setSelectedProductName(product.name);
    }
  };

  return (
    <Sidebar>
      <PermissionGuard requiredPermission={["financial.reports"]}>
        <div className="container space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Relatório de Consumos</h1>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Filtros</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="startDate">Data Inicial</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">Data Final</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="type">Tipo</Label>
                  {products && (
                    <Select
                      defaultValue="all"
                      onValueChange={handleProductSelect}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione um produto" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos os produtos</SelectItem>
                        {products.map((product) => (
                          <SelectItem
                            key={product.id}
                            value={product.id || "all"}
                          >
                            {product.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="w-full">
            <CardHeader>
              <CardTitle className="mt-1">Consumos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full">
                <DataTable
                  columns={columns}
                  data={consumptions}
                  filterPlaceholder="Filtrar por produto..."
                  filterColumn="name"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </PermissionGuard>
    </Sidebar>
  );
}
