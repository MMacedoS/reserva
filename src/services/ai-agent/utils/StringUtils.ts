export class StringUtils {
  static normalize(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  static contains(text: string, search: string): boolean {
    return this.normalize(text).includes(this.normalize(search));
  }

  static extractNumber(text: string): number | null {
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : null;
  }

  static extractPhoneNumber(text: string): string | null {
    const match = text.match(/(?:telefone|tel\.?|fone)\s+([\d\s\(\)\-]+)/i);
    return match ? match[1].replace(/\D/g, "") : null;
  }

  static extractEmail(text: string): string | null {
    const match = text.match(/(?:email|e-mail)\s+([\w\.\-]+@[\w\.\-]+)/i);
    return match ? match[1] : null;
  }

  static formatCurrency(value: number): string {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  }
}
