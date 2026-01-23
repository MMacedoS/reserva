import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import type { AgentContext } from "../types/AgentContext";
import { CreateReservationCommand } from "../commands/CreateReservationCommand";

export class CustomerNameResponseParser implements CommandParser {
  private readonly pattern = /^([a-záéíóúãõâêôç\s]+)$/i;
  private hooks: AgentHooks;
  private context: AgentContext;

  constructor(hooks: AgentHooks, context: AgentContext) {
    this.hooks = hooks;
    this.context = context;
  }

  canHandle(input: string): boolean {
    const pending = this.context.getPendingCommand();
    const trimmed = input.trim();

    return (
      this.pattern.test(trimmed) &&
      pending !== null &&
      pending.type === "create_reservation_cpf" &&
      trimmed.length > 2 &&
      !/^\d/.test(trimmed)
    );
  }

  parse(input: string): AgentCommand | null {
    const customerName = input.trim();
    const pending = this.context.getPendingCommand();

    if (!pending || pending.type !== "create_reservation_cpf") return null;

    this.context.clearPendingCommand();

    return new CreateReservationCommand(
      {
        apartmentName: pending.data.apartmentName,
        customerName: customerName,
        checkin: pending.data.checkin,
        checkout: pending.data.checkout,
        amount: pending.data.amount,
      },
      this.hooks,
      this.context,
    );
  }
}
