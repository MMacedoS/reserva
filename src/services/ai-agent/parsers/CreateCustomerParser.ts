import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import { CreateCustomerCommand } from "../commands/CreateCustomerCommand";
import { StringUtils } from "../utils/StringUtils";

export class CreateCustomerParser implements CommandParser {
  private readonly pattern = /^(cadastrar|cadastre|criar)\s+(hospede|hóspede)/i;
  private hooks: AgentHooks;

  constructor(hooks: AgentHooks, _context?: any) {
    this.hooks = hooks;
  }

  canHandle(input: string): boolean {
    return this.pattern.test(input);
  }

  parse(input: string): AgentCommand | null {
    const name = this.extractName(input);

    if (!name) {
      return null;
    }

    return new CreateCustomerCommand(
      {
        name,
        phone: StringUtils.extractPhoneNumber(input) || undefined,
        email: StringUtils.extractEmail(input) || undefined,
      },
      this.hooks,
    );
  }

  private extractName(input: string): string | null {
    const match = input.match(
      /(?:hospede|hóspede)\s+([a-záéíóúãõâêôç\s]+?)(?:\s+telefone|\s+email|\s+tel|$)/i,
    );
    return match ? match[1].trim() : null;
  }
}
