import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { Sale, SaleRequest } from "@/http/types/sales/Sale";
import { useGetReservations } from "@/http/reservations/getReservations";
import {
  Select,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SelectContent, SelectLabel } from "@radix-ui/react-select";

const saleSchema = z.object({
  sale_name: z.string().min(1, "Nome do cliente é obrigatório"),
  reservation_id: z.string().optional(),
  amount: z.preprocess((val) => {
    if (typeof val === "string") {
      const s = val.trim();
      if (s === "") return undefined;
      const n = Number(s);
      return Number.isNaN(n) ? undefined : n;
    }
    return val;
  }, z.number().min(0, "Valor deve ser positivo").optional()),
});

type SaleFormData = {
  sale_name: string;
  reservation_id?: string;
  amount?: string;
};

interface SaleFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  editingSale: Sale | null;
  onSubmit: (data: SaleRequest) => Promise<void>;
}

export const SaleFormDialog = ({
  isOpen,
  onClose,
  editingSale,
  onSubmit,
}: SaleFormDialogProps) => {
  const form = useForm<any>({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      sale_name: "",
      reservation_id: "",
      amount: "",
    },
  });

  const { data: reservations } = useGetReservations({
    limit: 100,
    situation: "Hospedada",
  });

  useEffect(() => {
    if (editingSale) {
      form.reset({
        sale_name: editingSale.sale_name || editingSale.name || "",
        reservation_id: editingSale.reservation?.id
          ? String(editingSale.reservation.id)
          : "",
        amount: editingSale.amount != null ? String(editingSale.amount) : "",
      });
      return;
    }

    form.reset({
      sale_name: "",
      amount: "",
      reservation_id: "",
    });
  }, [editingSale, form]);

  const handleSubmit = async (data: SaleFormData) => {
    try {
      const saleRequest: SaleRequest = {
        sale_name: data.sale_name,
        reservation_id: data.reservation_id,
        amount: data.amount ? Number(data.amount) : undefined,
      };

      await onSubmit(saleRequest);
      onClose();
    } catch (error) {
      console.error("Erro ao processar formulário:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            <DialogHeader>
              <DialogTitle>
                {editingSale ? "Editar Venda" : "Nova Venda"}
              </DialogTitle>
              <DialogDescription>
                {editingSale
                  ? `Editando venda: ${
                      editingSale.sale_name ||
                      editingSale.name ||
                      editingSale.id
                    }`
                  : "Preencha os dados básicos da venda. Você poderá adicionar itens depois."}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <FormField
                control={form.control}
                name="sale_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cliente/Mesa *</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome do cliente ou mesa" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="reservation_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reserva (OPCIONAL)</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecione a reserva" />
                        </SelectTrigger>
                        <SelectContent className="bg-white rounded-2xl w-full gap-1 pl-2">
                          <SelectGroup>
                            <SelectLabel>Reservas hospedadas</SelectLabel>
                            <SelectItem value="0">Nenhuma</SelectItem>
                            {reservations?.data.map((r) => (
                              <SelectItem key={r.id} value={String(r.id)}>
                                {r.customer?.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Valor da venda"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? "Salvando..."
                  : editingSale
                  ? "Salvar Alterações"
                  : "Criar Venda"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
