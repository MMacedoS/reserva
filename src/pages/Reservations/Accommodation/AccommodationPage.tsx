import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAccommodations } from "@/http/reservations/accommodations/getAccommodations";
import { useCheckinReservation } from "@/http/reservations/checkinReservation";
import { useCheckoutReservation } from "@/http/reservations/checkoutReservation";
import { Loader2 } from "lucide-react";
import { useState, useMemo } from "react";
import { AccommodationCard } from "./Components/AccommodationCard";
import { ConsumptionDialog } from "./Components/ConsumptionDialog";
import { PaymentsDialog } from "./Components/PaymentsDialog";
import { PerDiemsDialog } from "./Components/PerDiemsDialog";
import { ReservationFormDialog } from "@/pages/Reservations/Form/ReservationFormDialog";
import type { Reservation } from "@/http/types/reservations/Reservation";
import CheckoutDialog from "./Components/CheckoutDialog";
import CheckinDialog from "./Components/CheckinDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AccommodationPage = () => {
  const { data: accommodations, isLoading } = useAccommodations();

  const { mutateAsync: doCheckin, isPending: doingCheckin } =
    useCheckinReservation();

  const { mutateAsync: doCheckout, isPending: doingCheckout } =
    useCheckoutReservation();

  const [orderBy, setOrderBy] = useState<string>("apartment");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [quickReservationApt, setQuickReservationApt] = useState<any | null>(
    null,
  );

  const [selected, setSelected] = useState<{
    id: number | string;
    aptName: string;
    customerName: string;
    dt_checkin?: string;
  } | null>(null);

  const [confirmCheckoutOpen, setConfirmCheckoutOpen] = useState(false);

  const [selectedCheckout, setSelectedCheckout] = useState<{
    id: number | string;
    aptName: string;
  } | null>(null);

  const [consumptionOpen, setConsumptionOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [perDiemOpen, setPerDiemOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingReservation, setEditingReservation] = useState<any | null>(
    null,
  );
  const [activeReservation, setActiveReservation] = useState<Reservation>();

  const isToday = (dateStr?: string | null) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    const pad = (n: number) => String(n).padStart(2, "0");
    const today = new Date();
    const toKey = (x: Date) =>
      `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
    return toKey(d) === toKey(today);
  };

  const openConfirm = (payload: {
    id: number | string;
    aptName: string;
    customerName: string;
    dt_checkin?: string;
  }) => {
    setSelected(payload);
    setConfirmOpen(true);
  };

  const confirmCheckin = async () => {
    if (!selected) return;
    await doCheckin(selected.id);
    setConfirmOpen(false);
    setSelected(null);
  };

  const openCheckoutConfirm = (payload: {
    id: number | string;
    aptName: string;
  }) => {
    setSelectedCheckout(payload);
    setConfirmCheckoutOpen(true);
  };

  const confirmCheckout = async () => {
    if (!selectedCheckout) return;
    await doCheckout(selectedCheckout.id);
    setConfirmCheckoutOpen(false);
    setSelectedCheckout(null);
  };

  const sortedAccommodations = useMemo(() => {
    if (!accommodations) return [];
    const sorted = [...accommodations];

    switch (orderBy) {
      case "apartment":
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case "status":
        return sorted.sort((a, b) => {
          const statusA = a.reservation?.situation || a.situation || "";
          const statusB = b.reservation?.situation || b.situation || "";
          return statusA.localeCompare(statusB);
        });
      case "customer":
        return sorted.sort((a, b) => {
          const customerA =
            a.reservation?.customer?.name ||
            a.reservation?.customer_name ||
            "zzz";
          const customerB =
            b.reservation?.customer?.name ||
            b.reservation?.customer_name ||
            "zzz";
          return customerA.localeCompare(customerB);
        });
      case "checkin":
        return sorted.sort((a, b) => {
          const checkinA = a.reservation?.checkin || "9999";
          const checkinB = b.reservation?.checkin || "9999";
          return checkinA.localeCompare(checkinB);
        });
      case "checkout":
        return sorted.sort((a, b) => {
          const checkoutA = a.reservation?.checkout || "9999";
          const checkoutB = b.reservation?.checkout || "9999";
          return checkoutA.localeCompare(checkoutB);
        });
      default:
        return sorted;
    }
  }, [accommodations, orderBy]);

  const handleQuickReservation = (apt: any) => {
    setQuickReservationApt(apt);
    setEditingReservation(null);
    setEditOpen(true);
  };

  return (
    <Sidebar>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle className="mt-1">Acomodações</CardTitle>
            <div className="flex gap-2">
              <Select value={orderBy} onValueChange={setOrderBy}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apartment">Apartamento</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                  <SelectItem value="customer">Hóspede</SelectItem>
                  <SelectItem value="checkin">Check-in</SelectItem>
                  <SelectItem value="checkout">Check-out</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="h-full">
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin size-6 text-gray-500" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {sortedAccommodations.map((apt: any) => {
                const reservation = apt.reservation;
                const hasReservation = !!reservation;
                const status = reservation?.situation || apt.situation;
                const todayReservation =
                  hasReservation && isToday(reservation?.checkin);
                const canCheckin =
                  todayReservation &&
                  ["Reservada", "Confirmada"].includes(status);
                return (
                  <AccommodationCard
                    key={apt.id}
                    apt={apt}
                    doingCheckin={doingCheckin}
                    canCheckin={canCheckin}
                    todayReservation={todayReservation}
                    onCheckin={() =>
                      openConfirm({
                        id: reservation.id,
                        aptName: apt.name,
                        customerName:
                          reservation?.customer?.name ||
                          reservation?.customer_name,
                        dt_checkin: reservation.checkin,
                      })
                    }
                    onAddConsumption={() => {
                      setActiveReservation(reservation);
                      setConsumptionOpen(true);
                    }}
                    onAddPayment={() => {
                      setActiveReservation(reservation);
                      setPaymentOpen(true);
                    }}
                    onEdit={() => {
                      setEditingReservation({ ...reservation });
                      setEditOpen(true);
                    }}
                    onAddPerDiem={() => {
                      setActiveReservation(reservation);
                      setPerDiemOpen(true);
                    }}
                    onCheckout={() =>
                      openCheckoutConfirm({
                        id: reservation.id,
                        aptName: apt.name,
                      })
                    }
                    onQuickReservation={() => handleQuickReservation(apt)}
                  />
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <CheckinDialog
        confirmCheckin={confirmCheckin}
        doingCheckin={doingCheckin}
        confirmOpen={confirmOpen}
        setConfirmOpen={setConfirmOpen}
        selected={selected}
      />

      <CheckoutDialog
        confirmCheckout={confirmCheckout}
        doingCheckout={doingCheckout}
        confirmCheckoutOpen={confirmCheckoutOpen}
        setConfirmCheckoutOpen={setConfirmCheckoutOpen}
        selectedCheckout={selectedCheckout}
      />

      {activeReservation && (
        <>
          <ConsumptionDialog
            open={consumptionOpen}
            onClose={() => setConsumptionOpen(false)}
            reservation={activeReservation}
          />
          <PaymentsDialog
            open={paymentOpen}
            onClose={() => setPaymentOpen(false)}
            reservation={activeReservation}
          />
          <PerDiemsDialog
            open={perDiemOpen}
            onClose={() => setPerDiemOpen(false)}
            reservation={activeReservation}
          />
        </>
      )}

      <ReservationFormDialog
        open={editOpen}
        onClose={() => {
          setEditOpen(false);
          setQuickReservationApt(null);
        }}
        reservation={editingReservation}
        apartmentId={quickReservationApt?.id}
        onSuccess={async (reservationId) => {
          if (quickReservationApt) {
            // Dispara o checkin automaticamente após criar a reserva
            await doCheckin(reservationId);
            setQuickReservationApt(null);
          }
        }}
      />
    </Sidebar>
  );
};

export default AccommodationPage;
