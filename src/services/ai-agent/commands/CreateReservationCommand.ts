import type {
  AgentCommand,
  AgentHooks,
  CreateReservationParams,
} from "../types/AgentTypes";
import type { AgentContext } from "../types/AgentContext";
import { ApartmentRepository } from "../repositories/ApartmentRepository";
import { CustomerRepository } from "../repositories/CustomerRepository";
import { DateUtils } from "../utils/DateUtils";

export class CreateReservationCommand implements AgentCommand {
  private apartmentRepo: ApartmentRepository;
  private customerRepo: CustomerRepository;
  private params: CreateReservationParams;
  private hooks: AgentHooks;
  private context?: AgentContext;

  constructor(
    params: CreateReservationParams,
    hooks: AgentHooks,
    context?: AgentContext,
  ) {
    this.params = params;
    this.hooks = hooks;
    this.context = context;
    this.apartmentRepo = new ApartmentRepository(hooks.apartments);
    this.customerRepo = new CustomerRepository(hooks.customers);
  }

  async execute(): Promise<string> {
    const apartment = this.findApartment();
    if (!apartment) {
      return this.apartmentNotFoundMessage();
    }

    if (this.hasMultipleCustomers()) {
      if (this.context) {
        this.context.setPendingCommand({
          type: "create_reservation_code",
          data: {
            apartmentName: this.params.apartmentName,
            customerName: this.params.customerName,
            customerCode: this.params.customerCode,
            checkin: this.params.checkin,
            checkout: this.params.checkout,
            amount: this.params.amount,
          },
        });
      }
      return this.getMultipleCustomersMessage();
    }

    const customer = this.findCustomer();

    if (!customer) {
      return this.customerNotFoundMessage();
    }

    if (this.params.amount === undefined || this.params.amount <= 0) {
      return this.askForAmountMessage(apartment, customer);
    }
    
    this.normalizeDates();
    const dateValidation = this.validateDates();
    if (!dateValidation.valid) {
      return dateValidation.message;
    }

    return this.createReservation(apartment, customer);
  }

  private normalizeDates() {  
    const checkinDate: Date = this.params.checkin
      ? new Date(this.params.checkin)
      : DateUtils.getDefaultCheckinDate();

    let checkoutDate: Date = this.params.checkout
      ? new Date(this.params.checkout)
      : DateUtils.getDefaultCheckoutDate();

    checkinDate.setHours(14, 0, 0, 0);
    checkoutDate.setHours(12, 0, 0, 0);

    if (!this.params.checkout || checkoutDate <= checkinDate) {
      checkoutDate = DateUtils.addDays(checkinDate, 1);
      checkoutDate.setHours(12, 0, 0, 0);
    }

    this.params.checkin = DateUtils.toLocalISOString(checkinDate);
    this.params.checkout = DateUtils.toLocalISOString(checkoutDate);
  }

  private validateDates(): { valid: boolean; message: string } {
    const checkin = this.params.checkin || DateUtils.getDefaultCheckin();
    const checkout = this.params.checkout || DateUtils.getDefaultCheckout();

    const checkinDate = new Date(checkin);
    const checkoutDate = new Date(checkout);

    const diffInMs = checkoutDate.getTime() - checkinDate.getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);

    if (diffInHours <= 0) {
      return {
        valid: false,
        message: `❌ Data inválida!

        A data de check-out deve ser posterior à data de check-in.

        📅 Check-in: ${checkinDate.toLocaleString("pt-BR")}
        📅 Check-out: ${checkoutDate.toLocaleString("pt-BR")}

        💡 Corrija as datas e tente novamente.`,
      };
    }

    if (diffInHours < 12) {
      return {
        valid: false,
        message: `❌ Período muito curto!

        A estadia mínima é de 12 horas.

        📅 Check-in: ${checkinDate.toLocaleString("pt-BR")}
        📅 Check-out: ${checkoutDate.toLocaleString("pt-BR")}
        ⏱️ Duração: ${Math.round(diffInHours)} horas
        💡 Ajuste as datas para um período de no mínimo 12 horas.`,
      };
    }

    return { valid: true, message: "" };
  }

  private findApartment(): any | null {
    return this.apartmentRepo.findByName(this.params.apartmentName);
  }

  private findCustomer(): any | null {
    if (/^\d+$/.test(this.params.customerName) || this.params.customerCode) {
      return this.findCustomerByCode();
    }

    return this.customerRepo.findByName(this.params.customerName);
  }

  private findCustomerByCode(): any | null {
    const allCustomers = this.customerRepo.findByCode(
      this.params.customerCode || this.params.customerName,
    );

    if (!allCustomers) {
      return null;
    }

    return allCustomers;
  }

  private hasMultipleCustomers(): boolean {
    if(!/^\d+$/.test(this.params.customerName) && !this.params.customerCode) {
      return false;
    }
    const allCustomers = this.customerRepo.findAllByName(
      this.params.customerName,
    );
    return allCustomers.length > 1;
  }

  private getMultipleCustomersMessage(): string {
    const customers = this.customerRepo.findAllByName(this.params.customerName);
    let message = `⚠️ Encontrei ${customers.length} hóspedes:\n\n`;

    customers.forEach((customer: any, index: number) => {
      message += `${index + 1}. ${customer.name}\n`;
      if (customer.cpf) {
        message += `   CPF: ${this.formatCpf(customer.cpf)}\n`;
      }
      if (customer.phone) {
        message += `   Tel: ${customer.phone}\n`;
      }

      message += `   Codigo: ${customer.code}\n\n`;
    });

    message += "📝 Digite o CÓDIGO do hóspede desejado.\n";
    message += "💡 Exemplo: criar reserva apartamento X para codigo 123";

    return message;
  }

  private formatCpf(cpf: string): string {
    const cleaned = cpf.replace(/\D/g, "");
    if (cleaned.length === 11) {
      return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    }
    return cpf;
  }

  private async createReservation(
    apartment: any,
    customer: any,
  ): Promise<string> {
    try {
      const reservationData = this.buildReservationData(
        apartment.id,
        customer.id,
      );
       const result = await this.hooks.saveReservation.mutateAsync(reservationData);
      return this.successMessage(apartment, customer, result);
    } catch (error: any) {
      return this.errorMessage(error.message);
    }
  }

  private buildReservationData(apartmentId: string, customerId: string): any {
    const data: any = {
      customer_id: customerId,
      apartment_id: apartmentId,
      check_in: this.params.checkin || DateUtils.getDefaultCheckin(),
      check_out: this.params.checkout || DateUtils.getDefaultCheckout(),
      guests: 1,
      status: "Reservada",
      type: "diaria",
    };

    if (this.params.amount !== undefined && this.params.amount > 0) {
      data.amount = this.params.amount;
    }

    return data;
  }

  private apartmentNotFoundMessage(): string {
    return `❌ Apartamento "${this.params.apartmentName}" não encontrado`;
  }

  private customerNotFoundMessage(): string {
    return `❌ Hóspede "${this.params.customerName}" não encontrado. Use: "cadastre hospede ${this.params.customerName}"`;
  }

  private askForAmountMessage(apartment: any, customer: any): string {
    if (this.context) {
        this.context.setPendingCommand({
          type: "create_reservation_amount",
          data: {            
            apartmentName: apartment.name,
            customerName: customer.name,
            customerCode: customer.code,
            checkin: this.params.checkin || DateUtils.getDefaultCheckin(),
            checkout: this.params.checkout || DateUtils.getDefaultCheckout(),
          },
        });
      }

    return `💡 Por favor, informe o valor da diária para criar a reserva:

    📋 Dados da reserva:
    📍 Apartamento: ${apartment.name}
    👤 Hóspede: ${customer.name}
    📅 Check-in: ${this.params.checkin || DateUtils.getDefaultCheckin()}
    📅 Check-out: ${this.params.checkout || DateUtils.getDefaultCheckout()}

    💬 Exemplo: "criar reserva apartamento ${apartment.name} para ${customer.name} valor 150"`;
  }

  private successMessage(apartment: any, customer: any, result: any): string {
    const checkin = this.params.checkin || DateUtils.getDefaultCheckin();
    const checkout = this.params.checkout || DateUtils.getDefaultCheckout();
    const amount = this.params.amount || 0;

    let message = `✅ Reserva criada com sucesso!
      ━━━━━━━━━━━━━━━━━━━━━━━━━━
      📍 Codigo: ${result.data.reservation.code}
      📍 Apartamento: ${apartment.name}
      👤 Hóspede: ${customer.name}
      📅 Check-in: ${checkin}
      📅 Check-out: ${checkout}`;

    if (amount > 0) {
      message += `\n💰 Valor da Diária: R$ ${amount.toFixed(2)}`;
    }

    return message;
  }

  private errorMessage(error: string): string {
    return `❌ Erro ao criar reserva: ${error}`;
  }
}
