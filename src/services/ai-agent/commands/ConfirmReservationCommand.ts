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
      this.params.reservationId,
    );

    console.log(reservationById);

    if (reservationById) {
      return this.performConfirmation(reservationById);
    }
    return this.noActiveReservationMessage(this.params.reservationId);
  }

  private async performConfirmation(reservation: any): Promise<string> {
    try {
      await this.hooks.confirmReservation.mutateAsync(reservation.id);
      return this.successMessage(reservation);
    } catch (error: any) {
      return this.errorMessage(error.message);
    }
  }

  private noActiveReservationMessage(reservationId: string): string {
    return `❌ Nenhuma reserva encontrada para o código ${reservationId}`;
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
