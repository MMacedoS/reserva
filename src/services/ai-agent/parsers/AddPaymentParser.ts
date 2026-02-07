import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import { AddPaymentCommand } from "../commands/AddPaymentCommand";

export class AddPaymentParser implements CommandParser {
  private readonly pattern =
  /^(adicionar|add|adicione)\s+(pagamento|um\s+pagamento)\b/i;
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
        key: apartmentMatch[0],
        value: apartmentMatch[1],
        amount,
        method: method || "dinheiro",
      },
      this.hooks,
    );
  }

  private extractApartment(input: string): Array<string> | null {
    const text = input
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

    const apartmentMatch = text.match(
      /\b(?:apartamento|apto|apt)\s*(?:numero|nº|n)?\s*(\d{1,4}|[a-z0-9]+)\b/i
    );
    if (apartmentMatch) return ["apartmentName" , apartmentMatch[1]];

    const reservaMatch = text.match(
      /\breserva\s+(?:do|da)?\s*(?:apartamento|apto|apt)?\s*(\d{1,4}|[a-z0-9]+)\b/i
    );
    if (reservaMatch) return ["reserveCode", reservaMatch[1]];

    return null;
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
