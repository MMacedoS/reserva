export class DateUtils {
  private static pad(n: number) {
    return String(n).padStart(2, "0");
  }

  /** Formata SEM UTC, sempre horário local */
  static toLocalISOString(date: Date): string {
    const y = date.getFullYear();
    const m = this.pad(date.getMonth() + 1);
    const d = this.pad(date.getDate());
    const hh = this.pad(date.getHours());
    const mm = this.pad(date.getMinutes());
    return `${y}-${m}-${d}T${hh}:${mm}:00`;
  }

  static atTime(date: Date, hours: number, minutes = 0): Date {
    const d = new Date(date);
    d.setHours(hours, minutes, 0, 0);
    return d;
  }

  static addDays(date: Date, days: number): Date {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }

  /** Check-in padrão: hoje às 14h */
  static getDefaultCheckinDate(): Date {
    return this.atTime(new Date(), 14, 0);
  }

  /** Checkout padrão: amanhã às 12h */
  static getDefaultCheckoutDate(): Date {
    return this.atTime(this.addDays(new Date(), 1), 12, 0);
  }

  /** Helpers para string (apenas se precisar) */
  static getDefaultCheckin(): string {
    return this.toLocalISOString(this.getDefaultCheckinDate());
  }

  static getDefaultCheckout(): string {
    return this.toLocalISOString(this.getDefaultCheckoutDate());
  }

  static getTodayDate(): string {
    const d = new Date();
    return `${d.getFullYear()}-${this.pad(d.getMonth() + 1)}-${this.pad(
      d.getDate(),
    )}`;
  }
}
