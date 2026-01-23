import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import { ConfirmReservationCommand } from "../commands/ConfirmReservationCommand";

export class ConfirmReservationParser implements CommandParser {
  private readonly pattern = /^(confirmar|confirme)\s+(a\s+)?(reserva)/i;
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

    return new ConfirmReservationCommand(
      {
        apartmentName: apartmentMatch,
      },
      this.hooks,
    );
  }

  private extractApartment(input: string): string | null {
    console.log("Extracting apartment from input:", input);
    // const aptMatch = input.match(
    //   /(?:apartamento|apto\.?|apt\.?|do\s+apartamento|do\s+apt)\s+(\d+|[a-z0-9]+)/i,
    // );
    // if (aptMatch) return aptMatch[1];

    const reservaMatch = input.match(
      /(?:reserva|da\s+reserva)\s+(\d+|[a-z0-9]+)/i,
    );
    if (reservaMatch) return reservaMatch[1];

    const numMatch = input.match(/\b(\d+)\b/);
    return numMatch ? numMatch[1] : null;
  }
}
