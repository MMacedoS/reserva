import type {
  AgentCommand,
  AgentHooks,
  CreateCustomerParams,
} from "../types/AgentTypes";

export class CreateCustomerCommand implements AgentCommand {
  private params: CreateCustomerParams;
  private hooks: AgentHooks;

  constructor(params: CreateCustomerParams, hooks: AgentHooks) {
    this.params = params;
    this.hooks = hooks;
  }

  async execute(): Promise<string> {
    try {
      const customerData = this.buildCustomerData();
      await this.hooks.saveCustomer.mutateAsync(customerData);
      return this.successMessage();
    } catch (error: any) {
      return this.errorMessage(error.message);
    }
  }

  private buildCustomerData(): any {
    return {
      name: this.params.name,
      phone: this.params.phone || "00000000000",
      email: this.params.email,
      doc: this.params.document,
    };
  }

  private successMessage(): string {
    return `✅ Hóspede cadastrado com sucesso!
━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 Nome: ${this.params.name}
📱 Telefone: ${this.params.phone || "Não informado"}
📧 Email: ${this.params.email || "Não informado"}`;
  }

  private errorMessage(error: string): string {
    return `❌ Erro ao cadastrar hóspede: ${error}`;
  }
}
