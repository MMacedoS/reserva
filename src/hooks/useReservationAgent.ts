import { useState, useMemo } from "react";
import { ReservationAgent } from "@/services/ai-agent/ReservationAgent";
import { useSaveReservation } from "@/http/reservations/saveReservation";
import { saveCustomer } from "@/http/customers/saveCustomer";
import { useAddConsumptions } from "@/http/reservations/consumption/addSaleItem";
import { getApartments } from "@/http/apartments/getApartments";
import { getCustomers } from "@/http/customers/getCustomers";
import { getProducts } from "@/http/products/getProducts";
import { useGetReservations } from "@/http/reservations/getReservations";
import { useCheckinReservation } from "@/http/reservations/checkinReservation";
import { useCheckoutReservation } from "@/http/reservations/checkoutReservation";
import { useConfirmReservation } from "@/http/reservations/confirmReservation";
import { useProcessPayment } from "@/http/payments/processPayment";
import { useCashbox } from "@/hooks/useCashbox";
import type { AgentHooks } from "@/services/ai-agent/types/AgentTypes";

export function useReservationAgent() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveReservationMutation = useSaveReservation();
  const saveCustomerMutation = saveCustomer();
  const addConsumptionMutation = useAddConsumptions();
  const checkinReservationMutation = useCheckinReservation();
  const checkoutReservationMutation = useCheckoutReservation();
  const confirmReservationMutation = useConfirmReservation();
  const processPaymentMutation = useProcessPayment();
  const apartmentsQuery = getApartments(1, 100);
  const customersQuery = getCustomers({ page: 1, limit: 100 });
  const productsQuery = getProducts({ page: 1, limit: 100, status: "1" });
  const reservationsQuery = useGetReservations({ limit: 100 });
  const cashboxData = useCashbox();

  const hooks: AgentHooks = {
    saveReservation: saveReservationMutation,
    saveCustomer: saveCustomerMutation,
    addConsumption: addConsumptionMutation,
    checkinReservation: checkinReservationMutation,
    checkoutReservation: checkoutReservationMutation,
    confirmReservation: confirmReservationMutation,
    processPayment: processPaymentMutation,
    apartments: apartmentsQuery,
    customers: customersQuery,
    products: productsQuery,
    reservations: reservationsQuery,
    cashbox: {
      cashbox: cashboxData.cashbox,
      isCashboxOpen: cashboxData.isCashboxOpen,
    },
  };

  const agent = useMemo(
    () => new ReservationAgent(hooks),
    [
      apartmentsQuery.data,
      customersQuery.data,
      productsQuery.data,
      reservationsQuery.data,
      cashboxData.cashbox,
    ]
  );

  const processCommand = async (command: string): Promise<string> => {
    setLoading(true);
    setError(null);

    try {
      const response = await agent.processCommand(command);
      return response;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      return `❌ Erro: ${errorMessage}`;
    } finally {
      setLoading(false);
    }
  };

  return {
    processCommand,
    loading,
    error,
  };
}
