import { formatInTimeZone } from 'date-fns-tz';
import { uk } from 'date-fns/locale';

export const KYIV_TIMEZONE = 'Europe/Kyiv';

/**
 * Форматирует UTC дату в киевское время (напр. "19:30")
 */
export function formatKyivTime(isoDate: string): string {
  try {
    return formatInTimeZone(new Date(isoDate), KYIV_TIMEZONE, 'HH:mm', {
      locale: uk,
    });
  } catch {
    return '--:--';
  }
}

/**
 * Форматирует UTC дату в полную дату и время по Киеву (напр. "14 травня, 19:30")
 */
export function formatKyivDateTime(isoDate: string): string {
  try {
    return formatInTimeZone(
      new Date(isoDate),
      KYIV_TIMEZONE,
      'd MMMM, HH:mm',
      { locale: uk }
    );
  } catch {
    return 'Дата уточнюється';
  }
}

/**
 * Форматирует UTC дату для SEO-заголовков и мета-тегов (напр. "14.05.2025")
 */
export function formatKyivShortDate(isoDate: string): string {
  try {
    return formatInTimeZone(new Date(isoDate), KYIV_TIMEZONE, 'dd.MM.yyyy', {
      locale: uk,
    });
  } catch {
    return '';
  }
}

/**
 * Возвращает человекочитаемый день по киевскому времени: "Сьогодні", "Завтра", "Вчора" или "14 травня"
 */
export function formatKyivDayLabel(isoDate: string): string {
  try {
    const now = new Date();
    const target = new Date(isoDate);

    const todayStr = formatInTimeZone(now, KYIV_TIMEZONE, 'yyyy-MM-dd');
    const targetStr = formatInTimeZone(target, KYIV_TIMEZONE, 'yyyy-MM-dd');

    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowStr = formatInTimeZone(tomorrow, KYIV_TIMEZONE, 'yyyy-MM-dd');

    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayStr = formatInTimeZone(
      yesterday,
      KYIV_TIMEZONE,
      'yyyy-MM-dd'
    );

    if (targetStr === todayStr) return 'Сьогодні';
    if (targetStr === tomorrowStr) return 'Завтра';
    if (targetStr === yesterdayStr) return 'Вчора';

    return formatInTimeZone(target, KYIV_TIMEZONE, 'd MMMM', { locale: uk });
  } catch {
    return '';
  }
}