export const MAX_CERTIFICATE_BYTES = 5 * 1024 * 1024;
export const allowedCertificateTypes = ["application/pdf", "image/jpeg", "image/png"];
export function validYear(year: number, now: Date) {
  const current = Number(
    new Intl.DateTimeFormat("en", { timeZone: "Asia/Seoul", year: "numeric" }).format(now),
  );
  return Number.isInteger(year) && year >= current && year <= current + 6;
}
export function studentFormat(id: string, password: string) {
  return /^\d{8}$/.test(id) && password.length >= 8;
}
export function validCertificate(size: number, type: string) {
  return size > 0 && size <= MAX_CERTIFICATE_BYTES && allowedCertificateTypes.includes(type);
}
export function rentalDays(start: string, end: string, scale: number) {
  return Math.floor(((Date.parse(end) - Date.parse(start)) * scale) / 86400000);
}
export function chargeLevel(initial: number, start: string, end: string, speed: number) {
  return Math.min(100, initial + Math.floor((Date.parse(end) - Date.parse(start)) / 60000) * speed);
}
export function eventOccurs(probability: number, draw: number) {
  return draw < probability;
}
export function sessionValid(start: string, end: string) {
  return Date.parse(end) < Date.parse(start) + 3600000;
}
