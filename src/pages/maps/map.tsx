import { Sidebar } from "@/components/layout/Sidebar";
import { useGetReservations } from "@/http/reservations/getReservations";
import type { Apartment } from "@/http/types/apartments/Apartment";
import type { Reservation } from "@/http/types/reservations/Reservation";
import { useMemo, useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import CalendarReservation from "./CalendarReservation";
import {
  ChevronLeft,
  ChevronRight,
  LucidePencil,
  LucideCheckCircle,
  LucideLogIn,
  LucideLogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { useConfirmReservation } from "@/http/reservations/confirmReservation";
import { useCheckinReservation } from "@/http/reservations/checkinReservation";
import { useCheckoutReservation } from "@/http/reservations/checkoutReservation";
import { ReservationFormDialog } from "../Reservations/Form/ReservationFormDialog";
import { formatDateWithTime, formatValueToBRL } from "@/lib/utils";
import { getApartmentsNotImpeded } from "@/http/apartments/getApartments";

const getDaysInMonth = (year: number, month: number): Date[] => {
  const days: Date[] = [];
  const lastDay = new Date(year, month + 1, 0).getDate();

  for (let day = 1; day <= lastDay; day++) {
    days.push(new Date(year, month, day));
  }

  return days;
};

const isToday = (date: Date): boolean => {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

const isWeekend = (date: Date): boolean => {
  const dayOfWeek = date.getDay();
  return dayOfWeek === 0 || dayOfWeek === 6;
};

const formatMonthYear = (date: Date): string => {
  return date
    .toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric",
    })
    .replace(/^\w/, (c) => c.toUpperCase());
};

const Map = () => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayRef = useRef<HTMLDivElement>(null);
  const [selectedReservation, setSelectedReservation] =
    useState<Reservation | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const { mutateAsync: confirmReservation } = useConfirmReservation();
  const { mutateAsync: checkinReservation } = useCheckinReservation();
  const { mutateAsync: checkoutReservation } = useCheckoutReservation();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handleReservationClick = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setDetailsOpen(true);
  };

  const handleEdit = () => {
    setDetailsOpen(false);
    setFormOpen(true);
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    setSelectedReservation(null);
  };

  const handleConfirm = async () => {
    if (!selectedReservation) return;
    await confirmReservation(selectedReservation.id);
    setDetailsOpen(false);
    navigate("/reservations/confirmations");
  };

  const handleCheckin = async () => {
    if (!selectedReservation) return;
    await checkinReservation(selectedReservation.id);
    setDetailsOpen(false);
  };

  const handleCheckout = async () => {
    if (!selectedReservation) return;
    await checkoutReservation(selectedReservation.id);
    setDetailsOpen(false);
  };

  const isCheckinAvailable = () => {
    if (!selectedReservation) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkinDate = new Date(selectedReservation.checkin);
    checkinDate.setHours(0, 0, 0, 0);
    return (
      checkinDate.getTime() === today.getTime() &&
      selectedReservation.situation !== "Hospedada"
    );
  };

  const isCheckoutAvailable = () => {
    if (!selectedReservation) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkoutDate = new Date(selectedReservation.checkout);
    checkoutDate.setHours(0, 0, 0, 0);
    return (
      checkoutDate.getTime() === today.getTime() &&
      selectedReservation.situation === "Hospedada"
    );
  };

  const { data: apartmentsData, isLoading: isLoadingApartments } =
    getApartmentsNotImpeded();
  const apartments: Apartment[] = useMemo(
    () => apartmentsData || [],
    [apartmentsData],
  );

  // Buscar reservas do mês atual
  const firstDay = new Date(year, month, 1).toISOString().split("T")[0];
  const lastDay = new Date(year, month + 1, 0).toISOString().split("T")[0];

  const { data: reservationsData, isLoading: isLoadingReservations } =
    useGetReservations({
      page: 1,
      limit: 1000,
      startDate: firstDay,
      endDate: lastDay,
    });

  const reservations: Reservation[] = useMemo(
    () => reservationsData?.data || [],
    [reservationsData],
  );

  const isLoading = isLoadingApartments || isLoadingReservations;

  const daysInMonth = useMemo(() => getDaysInMonth(year, month), [year, month]);

  // Scroll para o dia atual quando o calendário carregar ou mudar de mês
  useEffect(() => {
    if (todayRef.current && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const todayElement = todayRef.current;

      // Calcular posição para centralizar o dia atual
      const scrollPosition =
        todayElement.offsetLeft -
        container.clientWidth / 2 +
        todayElement.clientWidth / 2;

      container.scrollTo({
        left: Math.max(0, scrollPosition),
        behavior: "smooth",
      });
    }
  }, [year, month, isLoading]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  if (isLoading) {
    return (
      <Sidebar>
        <div className="flex items-center justify-center h-96">
          <Spinner />
        </div>
      </Sidebar>
    );
  }

  return (
    <Sidebar>
      <div className="p-4">
        <div className="w-full">
          <div className="bg-white rounded-lg shadow-sm">
            {/* Header com navegação */}
            <div className="flex items-center justify-between p-4 border-b">
              <Button
                variant="outline"
                size="icon"
                onClick={handlePrevMonth}
                aria-label="Mês anterior"
              >
                <ChevronLeft className="size-4" />
              </Button>

              <h2 className="text-lg font-semibold text-gray-700">
                {formatMonthYear(currentDate)}
              </h2>

              <Button
                variant="outline"
                size="icon"
                onClick={handleNextMonth}
                aria-label="Próximo mês"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>

            {/* Calendário */}
            <div className="p-4">
              <div
                ref={scrollContainerRef}
                className="border rounded-lg overflow-auto"
              >
                <div className="min-w-max">
                  {/* Cabeçalho dos dias */}
                  <div className="flex sticky top-0 bg-white border-b-2 border-green-300 z-20">
                    <div className="sticky left-0 min-w-[125px] border-r border-gray-300 bg-gray-100 p-2 z-30">
                      <div className="text-xs font-semibold text-gray-700 text-center">
                        Apt / Mês
                      </div>
                    </div>

                    {daysInMonth.map((day, index) => {
                      const isTodayFlag = isToday(day);
                      const isWeekendFlag = isWeekend(day);

                      return (
                        <div
                          key={index}
                          ref={isTodayFlag ? todayRef : null}
                          className={`min-w-[55px] border-r border-gray-300 text-center p-2 text-xs font-semibold ${
                            isTodayFlag
                              ? "bg-blue-100 text-blue-800"
                              : isWeekendFlag
                                ? "bg-red-50 text-red-700"
                                : "bg-white text-gray-700"
                          }`}
                        >
                          <p className="text-xs font-medium">
                            {day
                              .toLocaleDateString("pt-BR", { weekday: "short" })
                              .toUpperCase()}
                          </p>
                          <p className="text-base font-bold">{day.getDate()}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Linhas dos apartamentos */}
                  <div>
                    {apartments.map((apartment) => {
                      // Filtrar reservas deste apartamento
                      const apartmentReservations = reservations.filter(
                        (res) => res.apartment?.id === apartment.id,
                      );

                      return (
                        <div
                          className="flex border-b border-gray-200 hover:bg-gray-50 transition-colors"
                          key={apartment.id}
                        >
                          <div className="sticky left-0 min-w-[125px] p-3 border-r border-gray-200 bg-gray-50 flex flex-col justify-center z-10">
                            <div className="text-center">
                              <div className="font-bold text-sm text-gray-800">
                                {apartment.name}
                              </div>
                              {apartment.category && (
                                <div className="text-xs text-gray-600 mt-1">
                                  {apartment.category}
                                </div>
                              )}
                            </div>
                          </div>
                          <CalendarReservation
                            daysInMonth={daysInMonth}
                            apartment={apartment.name}
                            reservations={apartmentReservations}
                            onReservationClick={handleReservationClick}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AlertDialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Detalhes da Reserva</AlertDialogTitle>
            <AlertDialogDescription>
              Informações completas sobre a reserva selecionada
            </AlertDialogDescription>
          </AlertDialogHeader>

          {selectedReservation && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-gray-600">Hóspede</p>
                  <p className="text-base">
                    {selectedReservation.customer?.name || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600">
                    Apartamento
                  </p>
                  <p className="text-base">
                    {selectedReservation.apartment?.name || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600">
                    Check-in
                  </p>
                  <p className="text-base">
                    {formatDateWithTime(selectedReservation.checkin)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600">
                    Check-out
                  </p>
                  <p className="text-base">
                    {formatDateWithTime(selectedReservation.checkout)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600">
                    Situação
                  </p>
                  <p className="text-base">{selectedReservation.situation}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600">Valor</p>
                  <p className="text-base">
                    {selectedReservation.amount
                      ? formatValueToBRL(selectedReservation.amount)
                      : "N/A"}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm font-semibold text-gray-600">Tipo</p>
                  <p className="text-base">
                    {selectedReservation.type || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-4 border-t">
                <Button
                  onClick={handleEdit}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <LucidePencil className="w-4 h-4" />
                  Editar
                </Button>

                {selectedReservation.situation === "Reservada" && (
                  <Button
                    onClick={handleConfirm}
                    variant="outline"
                    className="flex items-center gap-2 text-green-600 hover:text-green-700"
                  >
                    <LucideCheckCircle className="w-4 h-4" />
                    Confirmar
                  </Button>
                )}

                {isCheckinAvailable() && (
                  <Button
                    onClick={handleCheckin}
                    variant="outline"
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                  >
                    <LucideLogIn className="w-4 h-4" />
                    Check-in
                  </Button>
                )}

                {isCheckoutAvailable() && (
                  <Button
                    onClick={handleCheckout}
                    variant="outline"
                    className="flex items-center gap-2 text-orange-600 hover:text-orange-700"
                  >
                    <LucideLogOut className="w-4 h-4" />
                    Check-out
                  </Button>
                )}
              </div>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel>Fechar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ReservationFormDialog
        open={formOpen}
        reservation={selectedReservation}
        onSuccess={handleFormSuccess}
        onClose={() => {
          setFormOpen(false);
          setSelectedReservation(null);
        }}
      />
    </Sidebar>
  );
};

export default Map;
