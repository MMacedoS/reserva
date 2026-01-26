import type {
  AgentCommand,
  AgentHooks,
  AddConsumptionParams,
} from "../types/AgentTypes";
import { ApartmentRepository } from "../repositories/ApartmentRepository";
import { ProductRepository } from "../repositories/ProductRepository";
import { ReservationRepository } from "../repositories/ReservationRepository";
import { DateUtils } from "../utils/DateUtils";
import { StringUtils } from "../utils/StringUtils";

export class AddConsumptionCommand implements AgentCommand {
  private apartmentRepo: ApartmentRepository;
  private productRepo: ProductRepository;
  private reservationRepo: ReservationRepository;
  private params: AddConsumptionParams;
  private hooks: AgentHooks;

  constructor(params: AddConsumptionParams, hooks: AgentHooks) {
    this.params = params;
    this.hooks = hooks;
    this.apartmentRepo = new ApartmentRepository(hooks.apartments);
    this.productRepo = new ProductRepository(hooks.products);
    this.reservationRepo = new ReservationRepository(hooks.reservations);
  }

  async execute(): Promise<string> {
    const apartment = this.findApartment();
    if (!apartment) {
      return this.apartmentNotFoundMessage();
    }

    const reservation = this.findActiveReservation(apartment.id);
    if (!reservation) {
      return this.noActiveReservationMessage(apartment.name);
    }

    if (
      reservation.status !== "active" &&
      reservation.situation !== "Hospedada"
    ) {
      return this.noActiveReservationMessage(apartment.name);
    }

    const product = this.findProduct();
    if (!product) {
      return this.suggestSimilarProducts();
    }

    return this.addConsumption(reservation, product, apartment);
  }

  private findApartment(): any | null {
    return this.apartmentRepo.findByName(this.params.apartmentName);
  }

  private findActiveReservation(apartmentId: string): any | null {
    return this.reservationRepo.findActiveByApartmentId(apartmentId);
  }

  private findProduct(): any | null {
    return this.productRepo.findByName(this.params.productName);
  }

  private async addConsumption(
    reservation: any,
    product: any,
    apartment: any,
  ): Promise<string> {
    try {
      const consumptionData = this.buildConsumptionData(
        reservation.id,
        product,
      );
      await this.hooks.addConsumption.mutateAsync(consumptionData);
      return this.successMessage(apartment, product);
    } catch (error: any) {
      return this.errorMessage(error.message);
    }
  }

  private buildConsumptionData(reservationId: string, product: any): any {
    return {
      reservation_id: reservationId,
      product_id: product.id,
      quantity: this.params.quantity,
      unit_price: product.price || 0,
      dt_consumption: DateUtils.getTodayDate(),
    };
  }

  private apartmentNotFoundMessage(): string {
    return `❌ Apartamento "${this.params.apartmentName}" não encontrado`;
  }

  private noActiveReservationMessage(apartmentName: string): string {
    return `❌ Nenhuma reserva ativa encontrada para o apartamento ${apartmentName}`;
  }

  private suggestSimilarProducts(): string {
    const similarProducts = this.productRepo.findSimilar(
      this.params.productName,
    );

    if (similarProducts.length === 0) {
      return `❌ Nenhum produto encontrado com "${this.params.productName}"`;
    }

    if (similarProducts.length === 1) {
      return `❌ Produto "${this.params.productName}" não encontrado.
        ━━━━━━━━━━━━━━━━━━━━━━━━━━
        💡 Você quis dizer:
        • ${similarProducts[0].name} - ${StringUtils.formatCurrency(similarProducts[0].price || 0)}

        Use o nome completo: "adicionar ${this.params.quantity} ${similarProducts[0].name} apartamento ${this.params.apartmentName}"`;
    }

    const suggestions = similarProducts
      .map(
        (p: any) => `• ${p.name} - ${StringUtils.formatCurrency(p.price || 0)}`,
      )
      .join("\n");

    return `❌ "${this.params.productName}" não é específico o suficiente.
      ━━━━━━━━━━━━━━━━━━━━━━━━━━
      💡 Produtos disponíveis:
      ${suggestions}

      Use o nome completo ou mais específico.`;
  }

  private successMessage(apartment: any, product: any): string {
    const total = this.params.quantity * (product.price || 0);

    return `✅ Consumo adicionado com sucesso!
    ━━━━━━━━━━━━━━━━━━━━━━━━━━
    🏠 Apartamento: ${apartment.name}
    🛒 Produto: ${product.name}
    📦 Quantidade: ${this.params.quantity}
    💰 Total: ${StringUtils.formatCurrency(total)}`;
  }

  private errorMessage(error: string): string {
    return `❌ Erro ao adicionar consumo: ${error}`;
  }
}
