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
          type: "create_reservation_cpf",
          data: {
            apartmentName: this.params.apartmentName,
            customerName: this.params.customerName,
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

    const dateValidation = this.validateDates();
    if (!dateValidation.valid) {
      return dateValidation.message;
    }

    return this.createReservation(apartment, customer);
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
    const cpfPattern = /^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/;
    if (cpfPattern.test(this.params.customerName)) {
      return this.customerRepo.findByCpf(this.params.customerName);
    }

    const allCustomers = this.customerRepo.findAllByName(
      this.params.customerName,
    );

    if (allCustomers.length === 0) {
      return null;
    }

    if (allCustomers.length === 1) {
      return allCustomers[0];
    }

    return null;
  }

  private hasMultipleCustomers(): boolean {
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
      message += `\n`;
    });

    message += "📝 Digite o CPF ou nome completo do hóspede desejado.\n";
    message += "💡 Ou cadastre um novo hóspede.";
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
      await this.hooks.saveReservation.mutateAsync(reservationData);
      return this.successMessage(apartment, customer);
    } catch (error: any) {
      return this.errorMessage(this.getErrorMessage(error));
    }
  }

  private buildReservationData(apartmentId: string, customerId: string): any {
    const data: any = {
      customer_id: customerId,
      apartment_id: apartmentId,
      check_in: this.params.checkin || DateUtils.getDefaultCheckin(),
      check_out: this.params.checkout || DateUtils.getDefaultCheckout(),
      guests: 1,
      status: "Confirmada",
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
    return `💡 Por favor, informe o valor da diária para criar a reserva:

📋 Dados da reserva:
📍 Apartamento: ${apartment.name}
👤 Hóspede: ${customer.name}
📅 Check-in: ${this.params.checkin || DateUtils.getDefaultCheckin()}
📅 Check-out: ${this.params.checkout || DateUtils.getDefaultCheckout()}

💬 Exemplo: "criar reserva apartamento ${apartment.name} para ${customer.name} valor 150"`;
  }

  private successMessage(apartment: any, customer: any): string {
    const checkin = this.params.checkin || DateUtils.getDefaultCheckin();
    const checkout = this.params.checkout || DateUtils.getDefaultCheckout();
    const amount = this.params.amount || 0;

    let message = `✅ Reserva criada com sucesso!
━━━━━━━━━━━━━━━━━━━━━━━━━━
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

  private getErrorMessage(error: any): string {
    if (typeof error === "string") {
      return error;
    }
    if (error?.message && typeof error.message === "string") {
      return error.message;
    }
    if (error?.response?.data?.message) {
      return error.response.data.message;
    }
    if (error?.response?.data) {
      return JSON.stringify(error.response.data);
    }
    return "Erro desconhecido ao criar reserva";
  }
}
