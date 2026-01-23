export class DateUtils {
  static formatLocalDateTime(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    const y = date.getFullYear();
    const m = pad(date.getMonth() + 1);
    const d = pad(date.getDate());
    const hh = pad(date.getHours());
    const mm = pad(date.getMinutes());
    return `${y}-${m}-${d}T${hh}:${mm}`;
  }

  static formatLocalDateTimeAt(date: Date, hours = 12, minutes = 0): string {
    const d = new Date(date);
    d.setHours(hours, minutes, 0, 0);
    return this.formatLocalDateTime(d);
  }

  static addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  static getDefaultCheckin(): string {
    return this.formatLocalDateTimeAt(new Date(), 14, 0);
  }

  static getDefaultCheckout(): string {
    const tomorrow = this.addDays(new Date(), 1);
    return this.formatLocalDateTimeAt(tomorrow, 12, 0);
  }

  static getTodayDate(): string {
    return new Date().toISOString().split("T")[0];
  }
}
