import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import { CheckinReservationCommand } from "../commands/CheckinReservationCommand";

export class CheckinReservationParser implements CommandParser {
  private readonly pattern =
    /^(fazer|realize|faça)\s+(o\s+)?(check-in|checkin)/i;
  private hooks: AgentHooks;

  constructor(hooks: AgentHooks, _context?: any) {
    this.hooks = hooks;
  }

  canHandle(input: string): boolean {
    return this.pattern.test(input);
  }

  parse(input: string): AgentCommand | null {
    const apartmentMatch = this.extractApartment(input);

    if (!apartmentMatch) {
      return null;
    }

    return new CheckinReservationCommand(
      {
        value: apartmentMatch[1],
        key: apartmentMatch[0],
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

}
