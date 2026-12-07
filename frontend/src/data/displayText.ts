export function displayText(value: string | null | undefined): string {
  return value && value !== "TBD" ? value : "Belum tersedia";
}
