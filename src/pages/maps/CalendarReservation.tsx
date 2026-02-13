import { Badge } from "@/components/ui/badge";
import type { Reservation } from "@/http/types/reservations/Reservation";

type Props = {
  daysInMonth: Date[];
  apartment: string;
  reservations: Reservation[];
  onReservationClick?: (reservation: Reservation) => void;
};

// Helpers
const parseDate = (dateString: string): Date => {
  return new Date(dateString);
};

const isSameDay = (date1: Date, date2: Date): boolean => {
  return date1.toDateString() === date2.toDateString();
};

const getSituationColor = (situation?: string): string => {
  const colors: Record<string, string> = {
    Confirmada: "bg-blue-500 border-blue-700",
    Hospedada: "bg-green-600 border-green-800",
    Finalizada: "bg-gray-500 border-gray-700",
    Reservada: "bg-yellow-500 border-yellow-700",
    Cancelada: "bg-red-500 border-red-700",
  };
  return colors[situation || ""] || "bg-purple-500 border-purple-700";
};

export default function CalendarReservation({
  daysInMonth,
  reservations,
  onReservationClick,
}: Props) {
  const DAY_WIDTH = 55;
  const BADGE_HEIGHT = 24;
  const BADGE_SPACING = 4;

  return (
    <div className="relative min-h-[80px]">
      {/* Grade de dias */}
      <div className="flex">
        {daysInMonth.map((day, index) => {
          const isToday = isSameDay(day, new Date());
          const dayOfWeek = day.getDay();
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

          return (
            <div
              key={index}
              style={{ minWidth: `${DAY_WIDTH}px` }}
              className={`relative h-16 border-r border-gray-200 text-center text-xs flex items-center justify-center ${
                isToday ? "bg-blue-50" : isWeekend ? "bg-red-50" : "bg-white"
              }`}
            />
          );
        })}
      </div>

      {/* Renderizar reservas */}
      {reservations.map((reservation, index) => {
        const checkin = parseDate(reservation.checkin);
        const checkout = parseDate(reservation.checkout);
        const monthStart = daysInMonth[0];
        const monthEnd = daysInMonth[daysInMonth.length - 1];

        // Verificar se a reserva tem alguma sobreposição com o mês atual
        // Se checkout é antes do início do mês OU checkin é depois do fim do mês, não renderizar
        if (checkout < monthStart || checkin > monthEnd) {
          return null;
        }

        // Encontrar índices de início e fim dentro do mês
        let startIndex = daysInMonth.findIndex((d) => isSameDay(d, checkin));
        let endIndex = daysInMonth.findIndex((d) => isSameDay(d, checkout));

        // Se checkin é antes do mês, começar do dia 1
        if (checkin < monthStart) {
          startIndex = 0;
        }

        // Se checkout é depois do mês, terminar no último dia
        if (checkout > monthEnd) {
          endIndex = daysInMonth.length - 1;
        }

        // Se ainda não encontrou índices válidos, não renderizar
        if (startIndex === -1 || endIndex === -1) {
          return null;
        }

        // Calcular sobreposição para empilhar reservas
        const overlappingReservations = reservations.filter((res, i) => {
          if (i >= index) return false;
          const resCheckin = parseDate(res.checkin);
          const resCheckout = parseDate(res.checkout);
          return resCheckin <= checkout && resCheckout >= checkin;
        });

        const stackIndex = overlappingReservations.length;

        // Calcular posição e largura
        const left = startIndex * DAY_WIDTH + 20; // +2 para evitar borda
        const width = (endIndex - startIndex + 1) * DAY_WIDTH -40;
        const top = 8 + stackIndex * (BADGE_HEIGHT + BADGE_SPACING);

        const customerName = reservation.customer?.name || "Sem nome";
        const colorClass = getSituationColor(reservation.situation);

        return (
          <Badge
            key={reservation.id || index}
            className={`absolute text-[11px] border-2 flex items-center justify-center text-white shadow-md rounded-md z-10 hover:z-20 transition-all cursor-pointer truncate px-2 ${colorClass}`}
            style={{
              left: `${left}px`,
              width: `${width}px`,
              height: `${BADGE_HEIGHT}px`,
              top: `${top}px`,
            }}
            title={`${customerName} - ${
              reservation.situation || "N/A"
            }\nCheck-in: ${checkin.toLocaleDateString(
              "pt-BR",
            )}\nCheck-out: ${checkout.toLocaleDateString("pt-BR")}`}
            onClick={() => onReservationClick?.(reservation)}
          >
            <span className="truncate">{customerName}</span>
          </Badge>
        );
      })}
    </div>
  );
}
