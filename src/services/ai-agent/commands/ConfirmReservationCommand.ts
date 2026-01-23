import type {
  AgentCommand,
  AgentHooks,
  ConfirmReservationParams,
} from "../types/AgentTypes";
import { ApartmentRepository } from "../repositories/ApartmentRepository";
import { ReservationRepository } from "../repositories/ReservationRepository";

export class ConfirmReservationCommand implements AgentCommand {
  private apartmentRepo: ApartmentRepository;
  private reservationRepo: ReservationRepository;
  private params: ConfirmReservationParams;
  private hooks: AgentHooks;

  constructor(params: ConfirmReservationParams, hooks: AgentHooks) {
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
      return this.performConfirmation(reservationById);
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

    return this.performConfirmation(reservation);
  }

  private async performConfirmation(reservation: any): Promise<string> {
    try {
      await this.hooks.confirmReservation.mutateAsync(reservation.id);
      return this.successMessage(reservation);
    } catch (error: any) {
      return this.errorMessage(error.message);
    }
  }

  private apartmentNotFoundMessage(): string {
    return `❌ Apartamento "${this.params.apartmentName}" não encontrado`;
  }

  private noActiveReservationMessage(apartmentName: string): string {
    return `❌ Nenhuma reserva encontrada para o apartamento ${apartmentName}`;
  }

  private successMessage(reservation: any): string {
    const apartmentName = reservation.apartment?.name || "N/A";
    const customerName = reservation.customer?.name || "N/A";

    return `✅ Reserva confirmada com sucesso!
━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Apartamento: ${apartmentName}
👤 Hóspede: ${customerName}
✓ Status: Confirmada`;
  }

  private errorMessage(error: string): string {
    return `❌ Erro ao confirmar reserva: ${error}`;
  }
}
