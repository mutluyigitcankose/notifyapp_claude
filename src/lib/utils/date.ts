import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday } from "date-fns";
import { tr } from "date-fns/locale";

export function formatTurkishDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "d MMMM yyyy, EEEE", { locale: tr });
}

export function formatShortDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "d MMM", { locale: tr });
}

export function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "HH:mm", { locale: tr });
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;

  if (isToday(d)) return "Bugün";
  if (isTomorrow(d)) return "Yarın";
  if (isYesterday(d)) return "Dün";

  return formatDistanceToNow(d, { addSuffix: true, locale: tr });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return "Günaydın";
  if (hour < 12) return "Günaydın";
  if (hour < 18) return "İyi günler";
  return "İyi akşamlar";
}

export function getTurkishDayName(date: Date): string {
  return format(date, "EEEE", { locale: tr });
}
