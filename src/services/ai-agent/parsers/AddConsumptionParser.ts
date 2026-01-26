import type {
  CommandParser,
  AgentCommand,
  AgentHooks,
} from "../types/AgentTypes";
import { AddConsumptionCommand } from "../commands/AddConsumptionCommand";

export class AddConsumptionParser implements CommandParser {
  private readonly pattern =
  /^(adicionar|add|adicione)\s+(?!pagamento\b|um\s+pagamento\b)/i;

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
    const text = input
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const patterns = [
      /(?:apartamento|apto|apt)\s*(?:numero|nº|n)?\s*(\d{1,4}|[a-z0-9]+)/i,
      /(?:para|no|do|da)\s+(?:apartamento|apto|apt)\s*(\d{1,4}|[a-z0-9]+)/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) return match[1];
    }

    const unsafeWords =
      /(dias?|noites?|valor|reais?|real|diaria|diaria|quantidade|por)/;

    if (!unsafeWords.test(text)) {
      const numMatch = text.match(/\b(\d{1,4})\b/);
      if (numMatch) return numMatch[1];
    }

    return null;
  }

  private extractProductInfo(
    input: string,
  ): { name: string; quantity: number } | null {
    let text = input
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    // 🔥 Remove verbos de ação
    text = text.replace(/\b(adicione|add|adicionar|coloque|incluir)\b/g, "").trim();

    // 🔁 Converte numeros por extenso → numero
    text = this.normalizeVerbalNumbers(text);

    /**
     * Agora o texto fica algo como:
     * "2 amstel apartamento 05"
     */

    const match = text.match(
      /\b(\d+)\s+([a-z]+(?:\s+[a-z]+)*)\s+(?:no|na|para|apartamento|apt)\b/i,
    );

    if (!match) return null;

    return {
      quantity: Number(match[1]),
      name: match[2].trim(),
    };
  }

  private normalizeVerbalNumbers(text: string): string {
    const map: Record<string, string> = {
      um: "1",
      uma: "1",
      dois: "2",
      duas: "2",
      tres: "3",
      quatro: "4",
      cinco: "5",
      seis: "6",
      sete: "7",
      oito: "8",
      nove: "9",
      dez: "10",
      onze: "11",
      doze: "12",
      treze: "13",
      quatorze: "14",
      quinze: "15",
      dezesseis: "16",
      dezessete: "17",
      dezoito: "18",
      dezenove: "19",
    };

    for (const [word, num] of Object.entries(map)) {
      const regex = new RegExp(`\\b${word}\\b`, "gi");
      text = text.replace(regex, num);
    }

    return text;
  }

}
