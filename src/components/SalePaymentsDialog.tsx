import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Sale } from "@/http/types/sales/Sale";
import { SalePaymentsManager } from "@/components/SalePaymentsManager";
import { useGetSaleItems } from "@/http/sales/getSaleItems";
import { useGetSale } from "@/http/sales/getSale";
import { formatValueToBRL } from "@/lib/utils";
import { Button } from "./ui/button";

interface SalePaymentsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCloseSale: (saleId: Sale) => void;
  sale: Sale | null;
}

export const SalePaymentsDialog = ({
  isOpen,
  onClose,
  onCloseSale,
  sale,
}: SalePaymentsDialogProps) => {
  const { data: saleItemsData } = useGetSaleItems(sale?.id || "");
  const { data: saleData } = useGetSale(sale?.id || "");

  const currentSale = saleData?.data || sale;
  const items = Array.isArray(saleItemsData?.data.itens)
    ? saleItemsData.data.itens
    : [];

  const totalAmount =
    items.reduce((sum, item) => sum + (item.total || 0), 0) +
    parseFloat(sale?.amount_sale?.toString() || "0");

  if (!sale) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto scrollbar-hide">
        <DialogHeader className="mb-4 text-sm">
          <DialogTitle className="text-lg font-semibold text-start ps-2">
            Gerenciar Venda - {sale.sale_name || `Venda ${sale.name}`}
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm text-start ps-2 text-gray-500">
            Adicione ou remova itens e gerencie os pagamentos desta venda. O
            total será calculado automaticamente.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-6">
          <SalePaymentsManager
            saleId={sale.id || ""}
            saleAmount={currentSale?.current_amount || totalAmount}
            reservationId={sale.reservation?.id || ""}
            readOnly={
              sale.status === "Finalizada" || sale.status === "Cancelada"
            }
          />

          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-lg font-medium">Total da Venda:</span>
              <span className="text-xl font-bold text-green-600">
                {formatValueToBRL(totalAmount)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              {(currentSale?.amount || 0) !== totalAmount && (
                <p className="text-sm text-orange-600 mt-1">
                  Diferença do valor original:{" "}
                  {formatValueToBRL(
                    (totalAmount || 0) - (currentSale?.current_amount || 0)
                  )}
                </p>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => sale.id && onCloseSale?.(sale)}
                className="text-xs mt-2 font-bold text-red-600 border-red-600 hover:bg-red-600 hover:text-white"
              >
                Fechar Venda
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
