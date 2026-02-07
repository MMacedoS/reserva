import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "./types/AgentTypes";
import type { AgentContext } from "./types/AgentContext";
import { CreateReservationParser } from "./parsers/CreateReservationParser";
import { AddConsumptionParser } from "./parsers/AddConsumptionParser";
import { CreateCustomerParser } from "./parsers/CreateCustomerParser";
import { QueryReservationParser } from "./parsers/QueryReservationParser";
import { CheckinReservationParser } from "./parsers/CheckinReservationParser";
import { CheckoutReservationParser } from "./parsers/CheckoutReservationParser";
import { ConfirmReservationParser } from "./parsers/ConfirmReservationParser";
import { AddPaymentParser } from "./parsers/AddPaymentParser";
import { ValueResponseParser } from "./parsers/ValueResponseParser";
import { CpfResponseParser } from "./parsers/CpfResponseParser";
import { CustomerNameResponseParser } from "./parsers/CustomerNameResponseParser";

export class CommandFactory {
  private parsers: CommandParser[];

  constructor(hooks: AgentHooks, context: AgentContext) {
    this.parsers = [
      new CpfResponseParser(hooks, context),
      new ValueResponseParser(hooks, context),
      new CustomerNameResponseParser(hooks, context),
      new CreateReservationParser(hooks, context),
      new AddConsumptionParser(hooks),
      new CreateCustomerParser(hooks),
      new QueryReservationParser(hooks),
      new CheckinReservationParser(hooks),
      new CheckoutReservationParser(hooks),
      new ConfirmReservationParser(hooks),
      new AddPaymentParser(hooks),
    ];
  }

  createCommand(input: string): AgentCommand | null {
    for (const parser of this.parsers) {
      if (parser.canHandle(input)) {
        return parser.parse(input);
      }
    }

    return null;
  }
}
