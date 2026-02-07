import type {
  AgentCommand,
  AgentHooks,
  CheckinReservationParams,
} from "../types/AgentTypes";
import { ApartmentRepository } from "../repositories/ApartmentRepository";
import { ReservationRepository } from "../repositories/ReservationRepository";

export class CheckinReservationCommand implements AgentCommand {
  private apartmentRepo: ApartmentRepository;
  private reservationRepo: ReservationRepository;
  private params: CheckinReservationParams;
  private hooks: AgentHooks;

  constructor(params: CheckinReservationParams, hooks: AgentHooks) {
    this.params = params;
    this.hooks = hooks;
    this.apartmentRepo = new ApartmentRepository(hooks.apartments);
    this.reservationRepo = new ReservationRepository(hooks.reservations);
  }

  async execute(): Promise<string> {
    console.log(this.params)
    if (this.params.key === "reserveCode") {
      const reservationById = this.reservationRepo.findById(
        this.params?.value || "",
      );
      if (reservationById) {
        return this.validateAndPerformCheckin(reservationById);
      }
    }

    const apartment = this.apartmentRepo.findByName(this.params?.value || "");
    if (!apartment) {
      return this.apartmentNotFoundMessage();
    }

    const reservation = this.reservationRepo.findActiveByApartmentId(
      apartment.id,
    );
    if (!reservation) {
      return this.noActiveReservationMessage(apartment.name);
    }

    return this.validateAndPerformCheckin(reservation);
  }

  private async validateAndPerformCheckin(reservation: any): Promise<string> {
    const validation = this.validateCheckinDate(reservation);
    if (!validation.valid) {
      return this.invalidCheckinDateMessage(reservation);
    }

    return this.performCheckin(reservation);
  }

  private validateCheckinDate(reservation: any): { valid: boolean; message?: string } {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const checkinDate = new Date(reservation.check_in || reservation.checkin);
      checkinDate.setHours(0, 0, 0, 0);

      if (isNaN(checkinDate.getTime())) {
        return { valid: false, message: "❌ Data de check-in inválida na reserva." };
      }

      if (checkinDate.getTime() !== today.getTime()) {
        return {
          valid: false,
          message: ` Check-in permitido somente na data da reserva (${checkinDate.toLocaleDateString(
            "pt-BR"
          )}).`,
        };
      }

    return { valid: true };
  }

  private invalidCheckinDateMessage(reservation: any): string {
    const apartmentName = reservation.apartment?.name || "N/A";
    const customerName = reservation.customer?.name || "N/A";
    const checkinDate = this.formatDateSafe(reservation.check_in || reservation.checkin);
    const checkoutDate = this.formatDateSafe(reservation.check_out || reservation.checkout);
    const today = new Date().toLocaleDateString("pt-BR");

    return `❌ Check-in não permitido!
    ━━━━━━━━━━━━━━━━━━━━━━━━━━
    📍 Apartamento: ${apartmentName}
    👤 Hóspede: ${customerName}
    📅 Data do Check-in: ${checkinDate}
    📅 Data do Check-out: ${checkoutDate}
    📅 Data Atual: ${today}

    ⚠️ O check-in só pode ser realizado na data da reserva.`;
  }

  private formatDateSafe(dateValue: any): string {
    if (!dateValue) return "N/A";
    const date = new Date(dateValue);
    return isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString("pt-BR");
  }

  private async performCheckin(reservation: any): Promise<string> {
    try {
      await this.hooks.checkinReservation.mutateAsync(reservation.id);
      return this.successMessage(reservation);
    } catch (error: any) {
      return this.errorMessage(error.message);
    }
  }

  private apartmentNotFoundMessage(): string {
    return `❌ Apartamento "${this.params.value}" não encontrado`;
  }

  private noActiveReservationMessage(apartmentName: string): string {
    return `❌ Nenhuma reserva ativa encontrada para o apartamento ${apartmentName}`;
  }

  private successMessage(reservation: any): string {
    const apartmentName = reservation.apartment?.name || "N/A";
    const customerName = reservation.customer?.name || "N/A";

    return `Check-in realizado com sucesso!
      ━━━━━━━━━━━━━━━━━━━━━━━━━━
      📍 Apartamento: ${apartmentName}
      👤 Hóspede: ${customerName}
      ✨ Status: Hospedada`;
  }

  private errorMessage(error: string): string {
  return `❌ Erro ao fazer check-in: ${error}`;
  }

}
