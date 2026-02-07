export class ReservationRepository {
  private reservationsData: any;
  constructor(reservationsData: any) {
    this.reservationsData = reservationsData;
  }

  findActiveByApartmentId(apartmentId: string): any | null {
    const reservations = this.reservationsData?.data?.data || [];

    return (
      reservations.find(
        (reservation: any) =>
          reservation.apartment?.id === apartmentId &&
          (reservation.situation === "Hospedada" ||
            reservation.situation === "Confirmada"),
      ) || null
    );
  }

  findById(reservationId: string): any | null {
    const reservations = this.reservationsData?.data?.data || [];

    return (
      reservations.find(
        (reservation: any) =>
          reservation.code == reservationId,
      ) || null
    );
  }

  findByIdWithStatus(reservationId: string): any | null {
    const reservations = this.reservationsData?.data?.data || [];

    return (
      reservations.find(
        (reservation: any) =>
          reservation.code == reservationId &&
          (reservation.situation === "Hospedada" ||
            reservation.situation === "Confirmada"),
      ) || null
    );
  }

  getAll(): any[] {
    return this.reservationsData?.data?.data || [];
  }
}
