import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import type { AgentContext } from "../types/AgentContext";
import { CreateReservationCommand } from "../commands/CreateReservationCommand";

export class CpfResponseParser implements CommandParser {
  private readonly pattern = /^\d+$/;
  private hooks: AgentHooks;
  private context: AgentContext;

  constructor(hooks: AgentHooks, context: AgentContext) {
    this.hooks = hooks;
    this.context = context;
  }

  canHandle(input: string): boolean {
    const pending = this.context.getPendingCommand();

    return (
      this.pattern.test(input.trim()) &&
      pending !== null &&
      pending.type === "create_reservation_code"
    );
  }

  parse(input: string): AgentCommand | null {
    const code = Number(input.trim());
    const pending = this.context.getPendingCommand();

    if (!pending || pending.type !== "create_reservation_code") {
      return null;
    }

    this.context.clearPendingCommand();

    return new CreateReservationCommand(
      {
        apartmentName: pending.data.apartmentName,
        customerName: String(code), 
        checkin: pending.data.checkin,
        checkout: pending.data.checkout,
        amount: pending.data.amount,
      },
      this.hooks,
      this.context,
    );
  }
}
