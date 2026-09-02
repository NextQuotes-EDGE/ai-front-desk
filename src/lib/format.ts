export function formatCurrency(value: number, currency = "₦"): string {
  if (value >= 1_000_000) {
    return `${currency}${(value / 1_000_000).toFixed(2).replace(/\.00$/, "")}M`;
  }
  if (value >= 1_000) {
    return `${currency}${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return `${currency}${value.toLocaleString()}`;
}

export function formatFull(value: number, currency = "₦"): string {
  return `${currency}${value.toLocaleString()}`;
}

export function formatSeconds(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function formatDate(date: string): string {
  const d = new Date(date);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function formatDateTime(date: string): string {
  const d = new Date(date);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTime(date: string): string {
  return new Date(date).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

export function relativeTime(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function maskPhone(phone: string): string {
  const match = phone.match(/^(\+\d{2,3})(\d{3})?(\d{3})(.*)$/);
  if (!match) return phone;
  const [, ccode, a, , last] = match;
  return `${ccode} ${a ? a + " *** " : "*** "}${last}`;
}

export function pct(value: number): string {
  return `${value}%`;
}
