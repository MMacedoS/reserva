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
    const reservationById = this.reservationRepo.findById(
      this.params.apartmentName,
    );
    if (reservationById) {
      return this.validateAndPerformCheckin(reservationById);
    }

    const apartment = this.apartmentRepo.findByName(this.params.apartmentName);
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
    if (!this.isCheckinDateValid(reservation)) {
      return this.invalidCheckinDateMessage(reservation);
    }

    return this.performCheckin(reservation);
  }

  private isCheckinDateValid(reservation: any): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkinDate = new Date(reservation.check_in);
    checkinDate.setHours(0, 0, 0, 0);

    const checkoutDate = new Date(reservation.check_out);
    checkoutDate.setHours(0, 0, 0, 0);

    return today >= checkinDate && today <= checkoutDate;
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
    return `❌ Apartamento "${this.params.apartmentName}" não encontrado`;
  }

  private noActiveReservationMessage(apartmentName: string): string {
    return `❌ Nenhuma reserva ativa encontrada para o apartamento ${apartmentName}`;
  }

  private invalidCheckinDateMessage(reservation: any): string {
    const checkinDate = new Date(reservation.check_in).toLocaleDateString(
      "pt-BR",
    );
    const checkoutDate = new Date(reservation.check_out).toLocaleDateString(
      "pt-BR",
    );
    const today = new Date().toLocaleDateString("pt-BR");
    const apartmentName = reservation.apartment?.name || "N/A";

    return `❌ Check-in não permitido!
━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Apartamento: ${apartmentName}
📅 Data do Check-in: ${checkinDate}
📅 Data do Check-out: ${checkoutDate}
📅 Data Atual: ${today}

⚠️ O check-in só pode ser realizado no dia da reserva ou durante o período de hospedagem.`;
  }

  private successMessage(reservation: any): string {
    const apartmentName = reservation.apartment?.name || "N/A";
    const customerName = reservation.customer?.name || "N/A";

    return `✅ Check-in realizado com sucesso!
━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Apartamento: ${apartmentName}
👤 Hóspede: ${customerName}
✨ Status: Hospedada`;
  }

  private errorMessage(error: string): string {
    return `❌ Erro ao fazer check-in: ${error}`;
  }
}
