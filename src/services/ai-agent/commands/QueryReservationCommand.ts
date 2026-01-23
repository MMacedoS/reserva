import type {
  AgentCommand,
  AgentHooks,
  QueryReservationParams,
} from "../types/AgentTypes";
import { ApartmentRepository } from "../repositories/ApartmentRepository";
import { ReservationRepository } from "../repositories/ReservationRepository";
import { StringUtils } from "../utils/StringUtils";

export class QueryReservationCommand implements AgentCommand {
  private apartmentRepo: ApartmentRepository;
  private reservationRepo: ReservationRepository;
  private params: QueryReservationParams;

  constructor(params: QueryReservationParams, hooks: AgentHooks) {
    this.params = params;
    this.apartmentRepo = new ApartmentRepository(hooks.apartments);
    this.reservationRepo = new ReservationRepository(hooks.reservations);
  }

  async execute(): Promise<string> {
    const reservationById = this.reservationRepo.findById(
      this.params.apartmentName,
    );
    if (reservationById) {
      return this.formatReservationDetailsById(reservationById);
    }

    const apartment = this.findApartment();
    if (!apartment) {
      return this.apartmentNotFoundMessage();
    }

    const reservation = this.findActiveReservation(apartment.id);
    if (!reservation) {
      return this.noActiveReservationMessage(apartment.name);
    }

    return this.formatReservationDetails(apartment, reservation);
  }

  private findApartment(): any | null {
    return this.apartmentRepo.findByName(this.params.apartmentName);
  }

  private findActiveReservation(apartmentId: string): any | null {
    return this.reservationRepo.findActiveByApartmentId(apartmentId);
  }

  private formatReservationDetailsById(reservation: any): string {
    const estimatedValue = reservation.estimated_value || 0;
    const consumptionValue = reservation.consumption_value || 0;
    const paidAmount = reservation.paid_amount || 0;
    const totalValue = estimatedValue + consumptionValue;
    const balance = totalValue - paidAmount;
    const customerName = reservation.customer?.name || "Não informado";
    const apartmentName = reservation.apartment?.name || "Não informado";

    return `💰 Valores da Reserva #${reservation.code || reservation.id}
━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Apartamento: ${apartmentName}
👤 Hóspede: ${customerName}
🏷️  Valor Estimado: ${StringUtils.formatCurrency(estimatedValue)}
🛒 Consumos: ${StringUtils.formatCurrency(consumptionValue)}
━━━━━━━━━━━━━━━━━━━━━━━━━━
💵 Total: ${StringUtils.formatCurrency(totalValue)}
✅ Pago: ${StringUtils.formatCurrency(paidAmount)}
⚠️  Saldo: ${StringUtils.formatCurrency(balance)}`;
  }

  private formatReservationDetails(apartment: any, reservation: any): string {
    const estimatedValue = reservation.estimated_value || 0;
    const consumptionValue = reservation.consumption_value || 0;
    const paidAmount = reservation.paid_amount || 0;
    const totalValue = estimatedValue + consumptionValue;
    const balance = totalValue - paidAmount;
    const customerName = reservation.customer?.name || "Não informado";

    return `💰 Valores da Reserva - Apt. ${apartment.name}
━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 Hóspede: ${customerName}
🏷️  Valor Estimado: ${StringUtils.formatCurrency(estimatedValue)}
🛒 Consumos: ${StringUtils.formatCurrency(consumptionValue)}
━━━━━━━━━━━━━━━━━━━━━━━━━━
💵 Total: ${StringUtils.formatCurrency(totalValue)}
✅ Pago: ${StringUtils.formatCurrency(paidAmount)}
⚠️  Saldo: ${StringUtils.formatCurrency(balance)}`;
  }

  private apartmentNotFoundMessage(): string {
    return `❌ Apartamento "${this.params.apartmentName}" não encontrado`;
  }

  private noActiveReservationMessage(apartmentName: string): string {
    return `❌ Nenhuma reserva ativa encontrada para o apartamento ${apartmentName}`;
  }
}
