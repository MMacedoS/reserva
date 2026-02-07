import type {
  AgentCommand,
  AgentHooks,
  AddPaymentParams,
} from "../types/AgentTypes";
import { ApartmentRepository } from "../repositories/ApartmentRepository";
import { ReservationRepository } from "../repositories/ReservationRepository";
import { StringUtils } from "../utils/StringUtils";

export class AddPaymentCommand implements AgentCommand {
  private apartmentRepo: ApartmentRepository;
  private reservationRepo: ReservationRepository;
  private params: AddPaymentParams;
  private hooks: AgentHooks;

  constructor(params: AddPaymentParams, hooks: AgentHooks) {
    this.params = params;
    this.hooks = hooks;
    this.apartmentRepo = new ApartmentRepository(hooks.apartments);
    this.reservationRepo = new ReservationRepository(hooks.reservations);
  }

  async execute(): Promise<string> {

    if (this.params.key === "reserveCode" && this.params.value) {
      const reservationById = this.reservationRepo.findByIdWithStatus(
        this.params.value,
      );

      if (!reservationById) {
        return this.noActiveReservationMessage(this.params.value);
      }

      if (!this.hooks.cashbox.cashbox || !this.hooks.cashbox.isCashboxOpen) {
        return this.noCashboxMessage();
      }

      return this.addPayment(reservationById, reservationById.apartment);
    }
    
    const apartment = this.apartmentRepo.findByName(this.params.value || "");
    if (!apartment) {
      return this.apartmentNotFoundMessage();
    }

    const reservation = this.reservationRepo.findActiveByApartmentId(
      apartment.id,
    );

    if (!reservation) {
      return this.noActiveReservationMessage(apartment.name);
    }

    if (!this.hooks.cashbox.cashbox || !this.hooks.cashbox.isCashboxOpen) {
      return this.noCashboxMessage();
    }

    return this.addPayment(reservation, apartment);
  }

  private async addPayment(reservation: any, apartment: any): Promise<string> {
    try {
      const paymentData = this.buildPaymentData(reservation.id);
      await this.hooks.processPayment.mutateAsync(paymentData);
      return this.successMessage(apartment);
    } catch (error: any) {
      return this.errorMessage(error.message);
    }
  }

  private buildPaymentData(reservationId: string): any {
    return {
      cashbox_id: this.hooks.cashbox?.cashbox?.id,
      reservation_id: reservationId,
      amount: this.params.amount,
      method: this.normalizePaymentMethod(this.params.method),
    };
  }

  private normalizePaymentMethod(method: string): string {
    const methodMap: Record<string, string> = {
      dinheiro: "cash",
      debito: "debit_card",
      "cartao debito": "debit_card",
      credito: "credit_card",
      "cartao credito": "credit_card",
      pix: "pix",
      transferencia: "transfer",
    };

    const normalized = StringUtils.normalize(method);
    return methodMap[normalized] || "cash";
  }

  private apartmentNotFoundMessage(): string {
    return `❌ Apartamento "${this.params.value}" não encontrado`;
  }

  private noActiveReservationMessage(apartmentName: string): string {
    return `❌ Nenhuma reserva ativa encontrada para o apartamento ${apartmentName} \n ou reserva com situação inválida para pagamento.`;
  }

  private noCashboxMessage(): string {
    return `❌ Nenhum caixa aberto. Abra um caixa antes de adicionar pagamentos.`;
  }

  private successMessage(apartment: any): string {
    return `✅ Pagamento adicionado com sucesso!
━━━━━━━━━━━━━━━━━━━━━━━━━━
🏠 Apartamento: ${apartment.name}
💰 Valor: ${StringUtils.formatCurrency(this.params.amount)}
💳 Forma: ${this.getMethodLabel(this.params.method)}`;
  }

  private getMethodLabel(method: string): string {
    const methodLabels: Record<string, string> = {
      cash: "Dinheiro",
      debit_card: "Cartão Débito",
      credit_card: "Cartão Crédito",
      pix: "PIX",
      transfer: "Transferência",
    };

    const normalized = this.normalizePaymentMethod(method);
    return methodLabels[normalized] || method;
  }

  private errorMessage(error: string): string {
    return `❌ Erro ao adicionar pagamento: ${error}`;
  }
}
