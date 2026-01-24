import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import type { AgentContext } from "../types/AgentContext";
import { CreateReservationCommand } from "../commands/CreateReservationCommand";

export class CreateReservationParser implements CommandParser {
  private readonly pattern = /^(criar|fazer|faça)\s+(uma\s+)?reserva/i;
  private hooks: AgentHooks;
  private context: AgentContext;

  constructor(hooks: AgentHooks, context: AgentContext) {
    this.hooks = hooks;
    this.context = context;
  }

  canHandle(input: string): boolean {
    return this.pattern.test(input);
  }

  parse(input: string): AgentCommand | null {
    const apartmentMatch = this.extractApartment(input);
    const customerMatch = this.extractCustomer(input);

    if (!apartmentMatch || !customerMatch) {
      return null;
    }

    const amount = this.extractAmount(input);
    const checkin = this.extractDate(input);
    const checkout = this.extractCheckoutDate(input);
    const time = this.extractTime(input);

    const params = {
      apartmentName: apartmentMatch,
      customerName: customerMatch,
      amount: amount || undefined,
      checkin: this.formatCheckin(checkin, time),
      checkout: this.formatCheckout(checkout),
    };

    if (!amount || amount <= 0) {
      this.context.setPendingCommand({
        type: "create_reservation",
        data: {
          apartmentName: params.apartmentName,
          customerName: params.customerName,
          checkin: params.checkin,
        },
      });
    }

    return new CreateReservationCommand(params, this.hooks, this.context);
  }

  private extractApartment(input: string): string | null {
    // Tentar diferentes padrões de extração
    const aptMatch = input.match(
      /(?:apartamento|apto\.?|apt\.?|no\s+apartamento|no\s+apt|para\s+o\s+apartamento|para\s+o\s+apt)\s+(\d+|[a-z0-9]+)/i,
    );
    if (aptMatch) return aptMatch[1];

    // Buscar número isolado como fallback
    const numMatch = input.match(/\b(\d+)\b/);
    return numMatch ? numMatch[1] : null;
  }

  private extractCustomer(input: string): string | null {
    const cpfMatch = input.match(/cpf\s*(\d{3}\.?\d{3}\.?\d{3}-?\d{2})/i);
    if (cpfMatch) {
      return cpfMatch[1];
    }

    const match = input.match(
      /(?:para|hospede|hóspede)\s+([a-záéíóúãõâêôç\s]+?)(?:\s+na\s+data|\s+no|\s+apartamento|\s+apt|\s+valor|\s+cpf|\s+\d{1,2}:|$)/i,
    );
    return match ? match[1].trim() : null;
  }

  private extractAmount(input: string): number | null {
    const patterns = [
      /(?:valor|diaria|diária)\s+(?:de\s+)?(\d+(?:[.,]\d{1,2})?)/i,
      /(?:R\$|r\$)\s*(\d+(?:[.,]\d{1,2})?)/i,
      /(?:por|de)\s+(\d+)\s+(?:reais)/i,
    ];

    for (const pattern of patterns) {
      const match = input.match(pattern);
      if (match) {
        return parseFloat(match[1].replace(",", "."));
      }
    }

    return null;
  }

  private extractDate(input: string): string | null {
    const dateMatch = input.match(
      /(?:na\s+data\s+de|para|dia|de)\s+(\d{1,2})\s+de\s+(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/i,
    );
    if (dateMatch) {
      const day = dateMatch[1].padStart(2, "0");
      const month = this.getMonthNumber(dateMatch[2]);
      const year = new Date().getFullYear();
      return `${year}-${month}-${day}`;
    }
    const shortDateMatch = input.match(
      /(?:dia|data|de)\s+(\d{1,2})\/(\d{1,2})/i,
    );
    if (shortDateMatch) {
      const day = shortDateMatch[1].padStart(2, "0");
      const month = shortDateMatch[2].padStart(2, "0");
      const year = new Date().getFullYear();
      return `${year}-${month}-${day}`;
    }
    return null;
  }

  private extractCheckoutDate(input: string): string | null {
    const dateMatch = input.match(
      /(?:até|ate|saída|saida)\s+(\d{1,2})\s+de\s+(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/i,
    );
    if (dateMatch) {
      const day = dateMatch[1].padStart(2, "0");
      const month = this.getMonthNumber(dateMatch[2]);
      const year = new Date().getFullYear();
      return `${year}-${month}-${day}`;
    }
    const shortDateMatch = input.match(/(?:até|ate)\s+(\d{1,2})\/(\d{1,2})/i);
    if (shortDateMatch) {
      const day = shortDateMatch[1].padStart(2, "0");
      const month = shortDateMatch[2].padStart(2, "0");
      const year = new Date().getFullYear();
      return `${year}-${month}-${day}`;
    }
    return null;
  }

  private extractTime(input: string): string | null {
    const timeMatch = input.match(/(\d{1,2}):(\d{2})/i);
    if (timeMatch) {
      const hour = timeMatch[1].padStart(2, "0");
      const minute = timeMatch[2];
      return `${hour}:${minute}`;
    }
    return null;
  }

  private getMonthNumber(monthName: string): string {
    const months: Record<string, string> = {
      janeiro: "01",
      fevereiro: "02",
      março: "03",
      abril: "04",
      maio: "05",
      junho: "06",
      julho: "07",
      agosto: "08",
      setembro: "09",
      outubro: "10",
      novembro: "11",
      dezembro: "12",
    };
    return months[monthName.toLowerCase()] || "01";
  }

  private formatCheckin(
    date: string | null,
    time: string | null,
  ): string | undefined {
    if (!date) return undefined;
    if (time) {
      return `${date}T${time}:00`;
    }
    return `${date}T14:00:00`;
  }

  private formatCheckout(date: string | null): string | undefined {
    if (!date) return undefined;
    return `${date}T12:00:00`;
  }
}
