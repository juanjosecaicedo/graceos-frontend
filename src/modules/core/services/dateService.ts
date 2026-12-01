import { Locale } from "date-fns";
import { es } from "date-fns/locale";
import {
  convertBetweenTimezones,
  DEFAULT_CHURCH_TIMEZONE,
  formatDateInTimezone,
  getDayOfWeekInTimezone,
  getTimezoneOffsetHours,
  nowInTimezone,
  parseIsoInTimezone,
} from "./date/dateTimezoneOps";
import { dateMath } from "./date/dateMathOps";

class DateServiceClass {
  private cachedTimezone: string | null = null;
  private cacheExpiry: number = 0;
  private readonly CACHE_TTL = 60000;

  private getTimezone(): string {
    return DEFAULT_CHURCH_TIMEZONE;
  }

  clearCache(): void {
    this.cachedTimezone = null;
    this.cacheExpiry = 0;
  }

  async now(): Promise<Date> { return nowInTimezone(this.getTimezone()); }
  async today(): Promise<Date> { return dateMath.startOfDay(await this.now()); }
  async addDays(days: number, date?: Date): Promise<Date> { return dateMath.addDays(date || (await this.now()), days); }
  async subDays(days: number, date?: Date): Promise<Date> { return dateMath.subDays(date || (await this.now()), days); }
  async getDayOfWeek(date?: Date): Promise<number> { return getDayOfWeekInTimezone(date || (await this.now()), this.getTimezone()); }

  async format(date?: Date, formatStr: string = "yyyy-MM-dd", options?: { locale?: Locale }): Promise<string> {
    return formatDateInTimezone(date || (await this.now()), this.getTimezone(), formatStr, options);
  }

  async formatLong(date?: Date): Promise<string> { return this.format(date, "PPP", { locale: es }); }
  async formatDateTime(date?: Date): Promise<string> { return this.format(date, "PPP p", { locale: es }); }
  async startOfDay(date?: Date): Promise<Date> { return dateMath.startOfDay(date || (await this.now())); }
  async endOfDay(date?: Date): Promise<Date> { return dateMath.endOfDay(date || (await this.now())); }
  async startOfWeek(date?: Date): Promise<Date> { return dateMath.startOfWeek(date || (await this.now())); }
  async endOfWeek(date?: Date): Promise<Date> { return dateMath.endOfWeek(date || (await this.now())); }
  async startOfMonth(date?: Date): Promise<Date> { return dateMath.startOfMonth(date || (await this.now())); }
  async endOfMonth(date?: Date): Promise<Date> { return dateMath.endOfMonth(date || (await this.now())); }
  async parseISO(dateString: string): Promise<Date> { return parseIsoInTimezone(dateString, this.getTimezone()); }

  isBefore(date1: Date, date2: Date): boolean { return dateMath.isBefore(date1, date2); }
  isAfter(date1: Date, date2: Date): boolean { return dateMath.isAfter(date1, date2); }
  isEqual(date1: Date, date2: Date): boolean { return dateMath.isEqual(date1, date2); }
  diffInDays(date1: Date, date2: Date): number { return dateMath.diffInDays(date1, date2); }
  diffInHours(date1: Date, date2: Date): number { return dateMath.diffInHours(date1, date2); }
  diffInMinutes(date1: Date, date2: Date): number { return dateMath.diffInMinutes(date1, date2); }

  async convertTimezone(date: Date, fromTz: string, toTz: string): Promise<Date> {
    return convertBetweenTimezones(date, fromTz, toTz);
  }

  async getTimezoneOffset(): Promise<number> { return getTimezoneOffsetHours(this.getTimezone()); }

  async isDayOfWeek(date: Date, dayOfWeek: number): Promise<boolean> {
    return (await this.getDayOfWeek(date)) === dayOfWeek;
  }

  async getNextDayOfWeek(dayOfWeek: number): Promise<Date> {
    const today = await this.now();
    const currentDay = await this.getDayOfWeek(today);
    let daysToAdd = dayOfWeek - currentDay;
    if (daysToAdd <= 0) daysToAdd += 7;
    return this.addDays(daysToAdd, today);
  }

  async toISO(date?: Date): Promise<string> { return (date || (await this.now())).toISOString(); }
  async getMonthName(date?: Date): Promise<string> { return this.format(date, "MMMM", { locale: es }); }
  async getDayName(date?: Date): Promise<string> { return this.format(date, "EEEE", { locale: es }); }
}

export const DateService = new DateServiceClass();
