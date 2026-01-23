import type {
  AgentCommand,
  AgentHooks,
  CheckoutReservationParams,
} from "../types/AgentTypes";
import { ApartmentRepository } from "../repositories/ApartmentRepository";
import { ReservationRepository } from "../repositories/ReservationRepository";

export class CheckoutReservationCommand implements AgentCommand {
  private apartmentRepo: ApartmentRepository;
  private reservationRepo: ReservationRepository;
  private params: CheckoutReservationParams;
  private hooks: AgentHooks;

  constructor(params: CheckoutReservationParams, hooks: AgentHooks) {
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
      return this.performCheckout(reservationById);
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

    if (!this.canCheckout(reservation)) {
      return this.hasPendingBalanceMessage(reservation);
    }

    return this.performCheckout(reservation);
  }

  private canCheckout(reservation: any): boolean {
    const totalValue =
      (reservation.estimated_value || 0) + (reservation.consumption_value || 0);
    const paidAmount = reservation.paid_amount || 0;
    const balance = totalValue - paidAmount;
    return balance === 0;
  }

  private async performCheckout(reservation: any): Promise<string> {
    try {
      await this.hooks.checkoutReservation.mutateAsync(reservation.id);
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

  private hasPendingBalanceMessage(reservation: any): string {
    const totalValue =
      (reservation.estimated_value || 0) + (reservation.consumption_value || 0);
    const paidAmount = reservation.paid_amount || 0;
    const balance = totalValue - paidAmount;

    return `❌ Não é possível fazer check-out!
━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️  Saldo pendente: R$ ${balance.toFixed(2)}

💡 Adicione um pagamento antes:
"adicionar pagamento ${balance.toFixed(2)} apartamento ${reservation.apartment?.name || this.params.apartmentName}"`;
  }

  private successMessage(reservation: any): string {
    const apartmentName = reservation.apartment?.name || "N/A";
    const customerName = reservation.customer?.name || "N/A";

    return `✅ Check-out realizado com sucesso!
━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Apartamento: ${apartmentName}
👤 Hóspede: ${customerName}
🏁 Status: Finalizada`;
  }

  private errorMessage(error: string): string {
    return `❌ Erro ao fazer check-out: ${error}`;
  }
}
