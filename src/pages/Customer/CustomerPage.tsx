import { getCustomers } from "@/http/customers/getCustomers";
import { MenuButtons } from "@/shared/components/MenuButtons";
import { DataTable } from "@/components/ui/DataTable";
import { LucideFolderPen, LucideTrash2, LucidePlusCircle } from "lucide-react";
import { useState } from "react";
import { FormData } from "./Form/FormData";
import { AlertDialogDestroy } from "@/components/ui/alertDialogDestroy";
import { Sidebar } from "@/components/layout/Sidebar";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CustomerPage() {
  const [page, setPage] = useState(1);
  const [openDialog, setOpenDialog] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const { data, refetch } = getCustomers({ page });

  const handleDelete = async () => {
    if (!selectedCustomer) return;
    setOpenConfirmDialog(false);
    setSelectedCustomer(null);
    refetch();
  };

  const columns = [
    {
      accessorKey: "name",
      header: "Nome",
    },
    {
      accessorKey: "phone",
      header: "Telefone",
      cell: ({ row }: any) => {
        const phone = row.original.phone;
        if (!phone) return "";
        const digits = phone.replace(/\D/g, "");
        if (digits.length === 10) {
          return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(
            6
          )}`;
        } else if (digits.length === 11) {
          return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(
            7
          )}`;
        }
        return phone;
      },
    },
    {
      id: "actions",
      header: "Ações",
      enableHiding: false,
      cell: ({ row }: any) => {
        const customer = row.original;
        return (
          <MenuButtons
            actions={[
              {
                label: <LucideFolderPen className="size-6" />,
                onClick: () => {
                  setSelectedCustomer(customer);
                  setOpenDialog(true);
                },
              },
              {
                label: <LucideTrash2 className="size-6" />,
                onClick: () => {
                  setSelectedCustomer(customer);
                  setOpenConfirmDialog(true);
                },
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <Sidebar>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="mt-1">Clientes</CardTitle>
          <CardAction
            onClick={() => {
              setSelectedCustomer(null);
              setOpenDialog(true);
            }}
          >
            <LucidePlusCircle />
          </CardAction>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={data?.data ?? []}
            filterColumn="name"
            filterPlaceholder="Filtrar por nome..."
            pagination={
              data && data.pagination
                ? {
                    current_page: data.pagination.current_page ?? page,
                    last_page: data.pagination.last_page ?? 1,
                    total: data.pagination.total ?? 0,
                    onPageChange: setPage,
                  }
                : undefined
            }
          />
        </CardContent>
      </Card>
      <FormData
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setSelectedCustomer(null);
        }}
        customer={selectedCustomer}
      />
      <AlertDialogDestroy
        open={openConfirmDialog}
        onCloseDestroy={() => setOpenConfirmDialog(false)}
        onConfirm={handleDelete}
        item={selectedCustomer}
        type="cliente"
      />
    </Sidebar>
  );
}
