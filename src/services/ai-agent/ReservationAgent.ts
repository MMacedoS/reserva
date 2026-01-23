import type { AgentHooks } from "./types/AgentTypes";
import { CommandFactory } from "./CommandFactory";
import { AgentContext } from "./types/AgentContext";

export class ReservationAgent {
  private commandFactory: CommandFactory;
  private context: AgentContext;

  constructor(hooks: AgentHooks) {
    this.context = new AgentContext();
    this.commandFactory = new CommandFactory(hooks, this.context);
  }

  async processCommand(input: string): Promise<string> {
    const normalizedInput = this.normalizeInput(input);
    const command = this.commandFactory.createCommand(normalizedInput);

    if (!command) {
      return this.getHelpMessage();
    }

    return command.execute();
  }

  getContext(): AgentContext {
    return this.context;
  }

  private normalizeInput(input: string): string {
    return input.trim();
  }

  private getHelpMessage(): string {
    return `❌ Comando não reconhecido. Comandos disponíveis:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 criar reserva apartamento 101 para João
✅ confirmar reserva apartamento 101
🔑 fazer checkin apartamento 101
🛒 adicionar 2 cervejas apartamento 101
💳 adicionar pagamento 150 dinheiro apartamento 101
🚪 fazer checkout apartamento 101
👤 cadastrar hospede Maria Silva telefone 11999999999
💰 qual valor apartamento 101
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 Dicas:
• Use números dos apartamentos (101, 102, etc)
• Nomes podem ser parciais (João ao invés de João da Silva)
• Telefone e email são opcionais no cadastro
• Métodos de pagamento: dinheiro, pix, debito, credito, transferencia`;
  }
}
