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
import { formatDateWithTime, formatValueToBRL } from "@/lib/utils";
import { Sidebar } from "@/components/layout/Sidebar";
import type { ColumnDef } from "@tanstack/react-table";
import type { Transaction } from "@/http/types/finance/transaction/Transaction";
import { DataTable } from "@/components/ui/DataTable";
import { getProducts } from "@/http/products/getProducts";
import type { Product } from "@/http/types/products/Product";

const columns: ColumnDef<Transaction>[] = [
  {
    accessorKey: "product_name",
    header: "Descrição",
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue("product_name")}</div>
    ),
  },
  {
    accessorKey: "amount",
    header: "Valor",
    cell: ({ row }) => {
      const amount = row.getValue("amount") as number;
      return (
        <div className="text-sm text-gray-600">{formatValueToBRL(amount)}</div>
      );
    },
  },
  {
    accessorKey: "quantity",
    header: "Quantidade",
    cell: ({ row }) => {
      const quantity = row.getValue("quantity") as number;
      return <div className="text-sm text-gray-600">{quantity}</div>;
    },
  },
  {
    accessorKey: "date_consumed",
    header: "Data Consumo",
    cell: ({ row }) => {
      const date = row.getValue("date_consumed") as string;
      return (
        <div className="text-sm text-gray-600">
          {date ? formatDateWithTime(date) : "N/A"}
        </div>
      );
    },
  },
  {
    accessorKey: "total_value",
    header: "Valor Total",
    cell: ({ row }) => {
      const totalValue = row.getValue("total_value") as number;
      return (
        <div className="text-sm text-gray-600">
          {formatValueToBRL(totalValue)}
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

  const { data: productsData } = getProducts({
    page: 1,
    limit: 1000,
    status: "1",
  });

  const products = productsData?.data.products || [];

  const handleProductSelect = (productId: string) => {
    const product = products.find((p: Product) => p.id === productId);
    return product;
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
                  data={[]}
                  filterPlaceholder="Filtrar por nome..."
                  pagination={{
                    current_page: 1,
                    last_page: 1,
                    total: 0,
                    onPageChange: () => {},
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </PermissionGuard>
    </Sidebar>
  );
}
