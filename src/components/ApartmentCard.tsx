import type { Apartment } from "@/http/types/apartments/Apartment";
import type { Reservation } from "@/http/types/reservations/Reservation";

interface ApartmentRowProps {
  apartment: Apartment;
  reservations: Reservation[];
  onCreateReservation: (apartmentId: string, selectedDate?: string) => void;
  onReservationClick: (reservation: Reservation) => void;
  dateRange: { start: Date; end: Date };
  daysInMonth: Date[];
}

export const ApartmentRow = ({
  apartment,
  reservations,
  onCreateReservation,
  onReservationClick,
  dateRange,
  daysInMonth,
}: ApartmentRowProps) => {
  // Filtrar reservas para este apartamento no período atual
  const apartmentReservations = reservations.filter(
    (reservation) =>
      reservation.apartment?.id === apartment.id &&
      new Date(reservation.checkout) >= dateRange.start &&
      new Date(reservation.checkin) <= dateRange.end
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "reservada":
        return "bg-orange-400";
      case "confirmada":
        return "bg-green-500";
      case "hospedada":
        return "bg-blue-500";
      case "finalizada":
        return "bg-gray-400";
      default:
        return "bg-gray-300";
    }
  };

  // Calcular posição das reservas no calendário
  const getReservationPosition = (reservation: Reservation) => {
    const checkinDate = new Date(reservation.checkin);
    const checkoutDate = new Date(reservation.checkout);

    const startOfMonth = dateRange.start;
    const dayWidth = 100 / daysInMonth.length; // Largura de cada dia em %

    // Calcular posição inicial
    const startDay = Math.max(
      0,
      Math.floor(
        (checkinDate.getTime() - startOfMonth.getTime()) / (1000 * 60 * 60 * 24)
      )
    );

    // Calcular largura (duração)
    const duration = Math.min(
      daysInMonth.length - startDay,
      Math.ceil(
        (checkoutDate.getTime() -
          Math.max(checkinDate.getTime(), startOfMonth.getTime())) /
          (1000 * 60 * 60 * 24)
      )
    );

    return {
      left: `${startDay * dayWidth}%`,
      width: `${duration * dayWidth}%`,
    };
  };

  const isAvailable =
    apartment.situation === "Disponivel" && apartmentReservations.length === 0;

  return (
    <div className="flex border-b border-gray-200 hover:bg-gray-50">
      {/* Coluna do apartamento */}
      <div className="w-32 p-3 border-r border-gray-200 bg-gray-50 flex flex-col justify-center">
        <div className="text-center">
          <div className="font-bold text-sm text-gray-800">
            {apartment.name}
          </div>
          <div className="text-xs text-gray-600 mt-1">{apartment.category}</div>
        </div>
      </div>

      {/* Área do calendário */}
      <div className="flex-1 relative h-16 bg-white">
        {/* Grid de dias (fundo) */}
        <div className="absolute inset-0 flex">
          {daysInMonth.map((day, index) => {
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Reset time to compare only dates
            const dayDate = new Date(day);
            dayDate.setHours(0, 0, 0, 0);
            const isPastDate = dayDate < today;

            // Verificar se há reserva neste dia específico
            const hasReservationOnThisDay = apartmentReservations.some(
              (reservation) => {
                const checkinDate = new Date(reservation.checkin);
                const checkoutDate = new Date(reservation.checkout);
                checkinDate.setHours(0, 0, 0, 0);
                checkoutDate.setHours(0, 0, 0, 0);
                return dayDate >= checkinDate && dayDate < checkoutDate;
              }
            );

            const isApartmentAvailable = apartment.situation === "Disponivel";
            const canCreateReservation =
              isApartmentAvailable && !isPastDate && !hasReservationOnThisDay;

            return (
              <div
                key={index}
                className={`
                  flex-1 border-r border-gray-100 h-full transition-all duration-200
                  ${
                    canCreateReservation
                      ? "cursor-pointer hover:bg-blue-50"
                      : isPastDate
                      ? "cursor-not-allowed bg-gray-100 opacity-50"
                      : hasReservationOnThisDay
                      ? "cursor-default"
                      : "cursor-default bg-red-50"
                  }
                `}
                onClick={() => {
                  if (canCreateReservation) {
                    // Passar a data específica do dia clicado
                    const clickedDate = dayDate.toISOString().slice(0, 10);
                    onCreateReservation(apartment.id || "", clickedDate);
                  }
                }}
                title={
                  isPastDate
                    ? "Não é possível criar reservas em datas passadas"
                    : hasReservationOnThisDay
                    ? "Já há reserva nesta data"
                    : canCreateReservation
                    ? "Clique para criar reserva nesta data"
                    : "Apartamento não disponível"
                }
              >
                <div className="h-full"></div>
              </div>
            );
          })}
        </div>

        {/* Barras de reservas */}
        {apartmentReservations.map((reservation) => {
          const position = getReservationPosition(reservation);
          return (
            <div
              key={reservation.id}
              className={`
                absolute top-1 h-14 rounded cursor-pointer transition-all duration-200
                ${getStatusColor(reservation.situation)} text-white text-xs
                hover:opacity-80 hover:shadow-md z-10
              `}
              style={position}
              onClick={() => onReservationClick(reservation)}
              title={`${reservation.customer?.name} - ${reservation.situation}`}
            >
              <div className="p-1 h-full flex flex-col justify-center overflow-hidden">
                <div className="font-medium truncate">
                  {reservation.customer?.name?.split(" ")[0] || "Cliente"}
                </div>
                <div className="text-xs opacity-90 truncate">
                  {reservation.situation}
                </div>
              </div>
            </div>
          );
        })}

        {/* Indicador de disponibilidade */}
        {isAvailable && apartmentReservations.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-green-600 text-xs font-medium opacity-50 pointer-events-none">
            Clique em uma data futura para reservar
          </div>
        )}

        {apartment.situation === "Disponivel" &&
          apartmentReservations.length > 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-blue-600 text-xs font-medium opacity-50 pointer-events-none">
              Clique em datas livres para reservar
            </div>
          )}
      </div>
    </div>
  );
};
