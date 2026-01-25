import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import type { AgentContext } from "../types/AgentContext";
import { CreateReservationCommand } from "../commands/CreateReservationCommand";

export class CreateReservationParser implements CommandParser {
  private readonly pattern =
  /^(criar|crie|fazer|faça|realizar|abrir|gerar)\s+(uma\s+)?reserva\b/i;
  private hooks: AgentHooks;
  private context: AgentContext;

  constructor(hooks: AgentHooks, context: AgentContext) {
    this.hooks = hooks;
    this.context = context;
  }

  canHandle(input: string): boolean {
    const text = input.toLowerCase();
    return (
        this.pattern.test(text) &&
        text.includes("reserva") &&
        !text.includes("confirmar")
      );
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

    const params = {
      apartmentName: apartmentMatch,
      customerName: customerMatch,
      amount: amount || undefined,
      checkin: this.formatCheckin(checkin),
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
    const text = input
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const explicitMatch = text.match(
      /(?:apartamento|apto|apt|quarto|room|no apartamento|no apto|para o apartamento|para o apto)\s+([a-z0-9]{1,5})/,
    );

    if (explicitMatch) {
      return explicitMatch[1];
    }

    const contextualNumberMatch = text.match(
      /\b(criar|fazer|faça|reserva|checkin|checkout)\b.*?\b(\d{1,4})\b/,
    );

    if (contextualNumberMatch) {
      return contextualNumberMatch[2];
    }

    return null;
  }

  private extractRelativeDate(input: string): string | null {
    const match = input.match(/daqui\s+a\s+(\d+)\s+dias?/i);
    if (!match) return null;

    const days = parseInt(match[1], 10);
    const date = new Date();
    date.setDate(date.getDate() + days);

    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
  }

  private extractCustomer(input: string): string | null {
    const text = input
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const cpfMatch = text.match(
      /(?:cpf)\s*(\d{3}\.?\d{3}\.?\d{3}-?\d{2})/,
    );
    if (cpfMatch) {
      return cpfMatch[1];
    }

    const nameMatch = text.match(
      /(?:para|hospede|hospede|cliente|pessoa)\s+([a-z\s]{3,})/,
    );

    if (!nameMatch) return null;

    let name = nameMatch[1].trim();

    name = name.replace(
      /\b(apartamento|apto|apt|valor|diaria|reais|checkin|checkout|entrada|saida|cpf|hoje|amanha|data|dia)\b/g,
      "",
    );

    name = name.replace(/\d+/g, "").trim();

    return name.length >= 3 ? name : null;
  }

  private extractAmount(input: string): number | null {
    const text = input
      .toLowerCase()
      .replace(",", ".")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const patterns = [
      /(?:valor|preco)\s*(?:de\s*)?(\d+(?:\.\d{1,2})?)/,

      /(?:diaria)\s*(?:de\s*)?(\d+(?:\.\d{1,2})?)/,

      /por\s*(\d+(?:\.\d{1,2})?)\s*(?:reais|real)/,

      /r\$\s*(\d+(?:\.\d{1,2})?)/
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return Number(match[1]);
      }
    }

    return null;
  }

  private extractDate(input: string): string | null {
    const relative = this.extractRelativeDate(input);
    if (relative) return relative;

    const match = input.match(
      /(?:dia|data|de|para)\s+(\d{1,2})(?:\s*de\s*|\s*\/\s*)(\d{1,2}|janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/i,
    );

    if (!match) return null;

    const day = match[1].padStart(2, "0");
    const rawMonth = match[2];

    const month =
      /^\d{1,2}$/.test(rawMonth)
        ? rawMonth.padStart(2, "0")
        : this.getMonthNumber(rawMonth);

    const year = new Date().getFullYear();

    return `${year}-${month}-${day}`;
  }

  private extractCheckoutDate(input: string): string | null {
    const text = input.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const today = new Date();

    if (/\b(hoje)\b/.test(text)) {
      return this.formatDate(today);
    }

    if (/\b(amanha)\b/.test(text)) {
      const d = new Date(today);
      d.setDate(d.getDate() + 1);
      return this.formatDate(d);
    }

    const relativeMatch = text.match(/(?:daqui a|em)\s+(\d+)\s+dias?/);
    if (relativeMatch) {
      const days = Number(relativeMatch[1]);
      const d = new Date(today);
      d.setDate(d.getDate() + days);
      return this.formatDate(d);
    }

    const explicitMatch = text.match(
      /(?:ate|saida|checkout|check-out)\s+(\d{1,2})(?:\s*de\s*|\s*\/\s*)(\d{1,2}|janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/,
    );

    if (explicitMatch) {
      const day = explicitMatch[1].padStart(2, "0");
      const rawMonth = explicitMatch[2];

      const month =
        /^\d{1,2}$/.test(rawMonth)
          ? rawMonth.padStart(2, "0")
          : this.getMonthNumber(rawMonth);

      const year = today.getFullYear();

      return `${year}-${month}-${day}`;
    }

    return null;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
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
  ): string | undefined {
    if (!date) return undefined;
    return `${date}T14:00:00`;
  }

  private formatCheckout(date: string | null): string | undefined {
    if (!date) return undefined;
    return `${date}T12:00:00`;
  }
}
