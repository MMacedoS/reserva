import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import { AddConsumptionCommand } from "../commands/AddConsumptionCommand";

export class AddConsumptionParser implements CommandParser {
  private readonly pattern =
    /^(adicionar|add|adicione)\s+(consumo|produto|\d)/i;
  private hooks: AgentHooks;

  constructor(hooks: AgentHooks, _context?: any) {
    this.hooks = hooks;
  }

  canHandle(input: string): boolean {
    return this.pattern.test(input);
  }

  parse(input: string): AgentCommand | null {
    const apartmentMatch = this.extractApartment(input);
    const productInfo = this.extractProductInfo(input);

    if (!apartmentMatch || !productInfo) {
      return null;
    }

    return new AddConsumptionCommand(
      {
        apartmentName: apartmentMatch,
        productName: productInfo.name,
        quantity: productInfo.quantity,
      },
      this.hooks,
    );
  }

  private extractApartment(input: string): string | null {
    const match = input.match(
      /(?:apartamento|apto\.?|apt\.?|para\s+o\s+apartamento|para\s+o\s+apt|no\s+apartamento|no\s+apt)\s+(\d+|[a-z0-9]+)/i,
    );
    return match ? match[1] : null;
  }

  private extractProductInfo(
    input: string,
  ): { name: string; quantity: number } | null {
    const match1 = input.match(
      /(\d+)\s+([a-záéíóúãõâêôç\s]+?)(?:\s+para|\s+no|\s+apartamento|\s+apt|$)/i,
    );

    if (match1) {
      return {
        quantity: parseInt(match1[1], 10),
        name: match1[2].trim(),
      };
    }

    const match2 = input.match(
      /(?:adicionar|add|adicione)\s+([a-záéíóúãõâêôç\s]+?)\s+(\d+)/i,
    );

    if (match2) {
      return {
        name: match2[1].trim(),
        quantity: parseInt(match2[2], 10),
      };
    }

    return null;
  }
}
