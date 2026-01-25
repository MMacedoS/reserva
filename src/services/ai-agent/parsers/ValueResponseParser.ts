import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import type { AgentContext } from "../types/AgentContext";
import { CreateReservationCommand } from "../commands/CreateReservationCommand";

export class ValueResponseParser implements CommandParser {
  private readonly pattern =
    /^(?:valor\s+)?(?:R\$\s*)?(\d+(?:[.,]\d{1,2})?)(?:\s+reais)?$/i;
  private hooks: AgentHooks;
  private context: AgentContext;

  constructor(hooks: AgentHooks, context: AgentContext) {
    this.hooks = hooks;
    this.context = context;
  }

  canHandle(input: string): boolean {
    return this.pattern.test(input.trim()) && this.context.hasPendingCommand();
  }

  parse(input: string): AgentCommand | null {
    const match = input.trim().match(this.pattern);
    if (!match) return null;

    const amount = parseFloat(match[1].replace(",", "."));
    const pending = this.context.getPendingCommand();

    if (!pending) return null;

    if (pending.type === "create_reservation_amount") {
      this.context.clearPendingCommand();
      return new CreateReservationCommand(
        {
          apartmentName: pending.data.apartmentName,
          customerName: pending.data.customerName,
          checkin: pending.data.checkin,
          checkout: pending.data.checkout,
          amount,
        },
        this.hooks,
      );
    }

    return null;
  }
}
