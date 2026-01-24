import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import { AddPaymentCommand } from "../commands/AddPaymentCommand";

export class AddPaymentParser implements CommandParser {
  private readonly pattern =
    /^(adicionar|add|adicione)\s+(pagamento|um\s+pagamento)/i;
  private hooks: AgentHooks;

  constructor(hooks: AgentHooks, _context?: any) {
    this.hooks = hooks;
  }

  canHandle(input: string): boolean {
    return this.pattern.test(input);
  }

  parse(input: string): AgentCommand | null {
    const apartmentMatch = this.extractApartment(input);
    const amount = this.extractAmount(input);
    const method = this.extractMethod(input);

    if (!apartmentMatch || !amount) {
      return null;
    }

    return new AddPaymentCommand(
      {
        apartmentName: apartmentMatch,
        amount,
        method: method || "dinheiro",
      },
      this.hooks,
    );
  }

  private extractApartment(input: string): string | null {
    const aptMatch = input.match(
      /(?:apartamento|apto\.?|apt\.?|para\s+o\s+apartamento|para\s+o\s+apt|no\s+apartamento|no\s+apt)\s+(\d+|[a-z0-9]+)/i,
    );
    if (aptMatch) return aptMatch[1];

    // Buscar número isolado como fallback
    const numMatch = input.match(/\b(\d+)\b/);
    return numMatch ? numMatch[1] : null;
  }

  private extractAmount(input: string): number | null {
    const match = input.match(
      /(?:pagamento|de|valor)\s+(?:de\s+)?(\d+(?:\.\d+)?|\d+,\d+)/i,
    );
    if (match) {
      return parseFloat(match[1].replace(",", "."));
    }
    return null;
  }

  private extractMethod(input: string): string | null {
    const methods = ["dinheiro", "pix", "debito", "credito", "transferencia"];
    for (const method of methods) {
      if (new RegExp(method, "i").test(input)) {
        return method;
      }
    }
    return null;
  }
}
