import { Sidebar } from "@/components/layout/Sidebar";
import { getApartments } from "@/http/apartments/getApartments";
import { useGetReservations } from "@/http/reservations/getReservations";
import type { Apartment } from "@/http/types/apartments/Apartment";
import type { Reservation } from "@/http/types/reservations/Reservation";
import { useMemo, useState, useRef, useEffect } from "react";
import CalendarReservation from "./CalendarReservation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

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

const MapTest = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayRef = useRef<HTMLDivElement>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const { data: apartmentsData, isLoading: isLoadingApartments } =
    getApartments(1, 100);
  const apartments: Apartment[] = useMemo(
    () => apartmentsData?.data || [],
    [apartmentsData]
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
    [reservationsData]
  );

  console.log(
    "Detailed Reservations:",
    reservations.map((r) => ({
      id: r.id,
      apartment_id: r.apartment?.id,
      customer: r.customer?.name,
      checkin: r.checkin,
      checkout: r.checkout,
    }))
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
                    <div className="min-w-[125px] border-r border-gray-300 bg-gray-100 p-2">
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
                        (res) => res.apartment?.id === apartment.id
                      );

                      console.log(
                        `Apartamento ${apartment.name} (ID: ${apartment.id}):`,
                        {
                          totalReservations: apartmentReservations.length,
                          reservations: apartmentReservations,
                          allReservationApartmentIds: reservations.map(
                            (r) => r.apartment?.id
                          ),
                        }
                      );

                      return (
                        <div
                          className="flex border-b border-gray-200 hover:bg-gray-50 transition-colors"
                          key={apartment.id}
                        >
                          <div className="min-w-[125px] p-3 border-r border-gray-200 bg-gray-50 flex flex-col justify-center">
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
    </Sidebar>
  );
};

export default MapTest;
