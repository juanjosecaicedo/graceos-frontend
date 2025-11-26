import { format as formatFns, addDays as addDaysFns, subDays as subDaysFns, startOfDay as startOfDayFns, endOfDay as endOfDayFns, startOfWeek as startOfWeekFns, endOfWeek as endOfWeekFns, startOfMonth as startOfMonthFns, endOfMonth as endOfMonthFns, isBefore, isAfter, isEqual, parseISO, differenceInDays, differenceInHours, differenceInMinutes, Locale } from 'date-fns';
import { toZonedTime, fromZonedTime, formatInTimeZone } from 'date-fns-tz';
import { es } from 'date-fns/locale';
import { ChurchConfigUtils } from '@/services/churchConfigUtils';

/**
 * Centralized Date Service with Timezone Support
 * 
 * This service provides timezone-aware date operations using date-fns-tz.
 * All dates are handled in the configured church timezone.
 * 
 * @example
 * ```typescript
 * // Get current date in church timezone
 * const now = await DateService.now();
 * 
 * // Add days
 * const tomorrow = await DateService.addDays(1);
 * 
 * // Format date
 * const formatted = await DateService.format(date, 'yyyy-MM-dd');
 * ```
 */
class DateServiceClass {
  private cachedTimezone: string | null = null;
  private cacheExpiry: number = 0;
  private readonly CACHE_TTL = 60000; // 1 minute

  /**
   * Get the configured timezone with caching
   */
  private async getTimezone(): Promise<string> {
    const now = Date.now();

    if (this.cachedTimezone && now < this.cacheExpiry) {
      return this.cachedTimezone;
    }

    this.cachedTimezone = await ChurchConfigUtils.getTimezone();
    this.cacheExpiry = now + this.CACHE_TTL;

    return this.cachedTimezone;
  }

  /**
   * Clear the timezone cache (useful when timezone setting changes)
   */
  clearCache(): void {
    this.cachedTimezone = null;
    this.cacheExpiry = 0;
  }

  /**
   * Get current date and time in the configured timezone
   */
  async now(): Promise<Date> {
    const timezone = await this.getTimezone();
    return toZonedTime(new Date(), timezone);
  }

  /**
   * Get current date at start of day (00:00:00) in configured timezone
   */
  async today(): Promise<Date> {
    const now = await this.now();
    return startOfDayFns(now);
  }

  /**
   * Add days to a date (or current date if not provided)
   */
  async addDays(days: number, date?: Date): Promise<Date> {
    const baseDate = date || await this.now();
    return addDaysFns(baseDate, days);
  }

  /**
   * Subtract days from a date (or current date if not provided)
   */
  async subDays(days: number, date?: Date): Promise<Date> {
    const baseDate = date || await this.now();
    return subDaysFns(baseDate, days);
  }

  /**
   * Get the day of week (0 = Sunday, 1 = Monday, etc.) in configured timezone
   */
  async getDayOfWeek(date?: Date): Promise<number> {
    const targetDate = date || await this.now();
    const timezone = await this.getTimezone();
    const zonedDate = toZonedTime(targetDate, timezone);
    return zonedDate.getDay();
  }

  /**
   * Format a date according to the specified format string
   * @param date - Date to format (defaults to now)
   * @param formatStr - Format string (e.g., 'yyyy-MM-dd', 'PPP')
   * @param options - Additional options
   */
  async format(
    date?: Date,
    formatStr: string = 'yyyy-MM-dd',
    options?: { locale?: Locale }
  ): Promise<string> {
    const targetDate = date || await this.now();
    const timezone = await this.getTimezone();

    return formatInTimeZone(
      targetDate,
      timezone,
      formatStr,
      { locale: options?.locale || es }
    );
  }

  /**
   * Format date for display in Spanish
   */
  async formatLong(date?: Date): Promise<string> {
    return this.format(date, 'PPP', { locale: es });
  }

  /**
   * Format date and time for display
   */
  async formatDateTime(date?: Date): Promise<string> {
    return this.format(date, 'PPP p', { locale: es });
  }

  /**
   * Get start of day (00:00:00)
   */
  async startOfDay(date?: Date): Promise<Date> {
    const targetDate = date || await this.now();
    return startOfDayFns(targetDate);
  }

  /**
   * Get end of day (23:59:59.999)
   */
  async endOfDay(date?: Date): Promise<Date> {
    const targetDate = date || await this.now();
    return endOfDayFns(targetDate);
  }

  /**
   * Get start of week (Sunday)
   */
  async startOfWeek(date?: Date): Promise<Date> {
    const targetDate = date || await this.now();
    return startOfWeekFns(targetDate, { weekStartsOn: 0 }); // 0 = Sunday
  }

  /**
   * Get end of week (Saturday)
   */
  async endOfWeek(date?: Date): Promise<Date> {
    const targetDate = date || await this.now();
    return endOfWeekFns(targetDate, { weekStartsOn: 0 });
  }

  /**
   * Get start of month
   */
  async startOfMonth(date?: Date): Promise<Date> {
    const targetDate = date || await this.now();
    return startOfMonthFns(targetDate);
  }

  /**
   * Get end of month
   */
  async endOfMonth(date?: Date): Promise<Date> {
    const targetDate = date || await this.now();
    return endOfMonthFns(targetDate);
  }

  /**
   * Parse ISO date string to Date object in configured timezone
   */
  async parseISO(dateString: string): Promise<Date> {
    const timezone = await this.getTimezone();
    const parsed = parseISO(dateString);
    return toZonedTime(parsed, timezone);
  }

  /**
   * Check if date1 is before date2
   */
  isBefore(date1: Date, date2: Date): boolean {
    return isBefore(date1, date2);
  }

  /**
   * Check if date1 is after date2
   */
  isAfter(date1: Date, date2: Date): boolean {
    return isAfter(date1, date2);
  }

  /**
   * Check if two dates are equal
   */
  isEqual(date1: Date, date2: Date): boolean {
    return isEqual(date1, date2);
  }

  /**
   * Get difference in days between two dates
   */
  diffInDays(date1: Date, date2: Date): number {
    return differenceInDays(date1, date2);
  }

  /**
   * Get difference in hours between two dates
   */
  diffInHours(date1: Date, date2: Date): number {
    return differenceInHours(date1, date2);
  }

  /**
   * Get difference in minutes between two dates
   */
  diffInMinutes(date1: Date, date2: Date): number {
    return differenceInMinutes(date1, date2);
  }

  /**
   * Convert a date from one timezone to another
   */
  async convertTimezone(date: Date, fromTz: string, toTz: string): Promise<Date> {
    const utcDate = fromZonedTime(date, fromTz);
    return toZonedTime(utcDate, toTz);
  }

  /**
   * Get the current timezone offset in hours
   */
  async getTimezoneOffset(): Promise<number> {
    const timezone = await this.getTimezone();
    const now = new Date();
    const zonedNow = toZonedTime(now, timezone);
    return (zonedNow.getTime() - now.getTime()) / (1000 * 60 * 60);
  }

  /**
   * Check if a date matches a specific day of week
   * @param date - Date to check
   * @param dayOfWeek - Day of week (0 = Sunday, 1 = Monday, etc.)
   */
  async isDayOfWeek(date: Date, dayOfWeek: number): Promise<boolean> {
    const actualDay = await this.getDayOfWeek(date);
    return actualDay === dayOfWeek;
  }

  /**
   * Get date for next occurrence of a specific day of week
   * @param dayOfWeek - Target day of week (0 = Sunday, 1 = Monday, etc.)
   */
  async getNextDayOfWeek(dayOfWeek: number): Promise<Date> {
    const today = await this.now();
    const currentDay = await this.getDayOfWeek(today);

    let daysToAdd = dayOfWeek - currentDay;
    if (daysToAdd <= 0) {
      daysToAdd += 7;
    }

    return this.addDays(daysToAdd, today);
  }

  /**
   * Format date for database storage (ISO 8601)
   */
  async toISO(date?: Date): Promise<string> {
    const targetDate = date || await this.now();
    return targetDate.toISOString();
  }

  /**
   * Get month name in Spanish
   */
  async getMonthName(date?: Date): Promise<string> {
    return this.format(date, 'MMMM', { locale: es });
  }

  /**
   * Get day name in Spanish
   */
  async getDayName(date?: Date): Promise<string> {
    return this.format(date, 'EEEE', { locale: es });
  }
}

export const DateService = new DateServiceClass();
