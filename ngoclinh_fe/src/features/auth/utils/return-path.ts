export function safeReturnPath(value: string | null): string {
  if (!value || value.includes("\\") || /[\r\n]/.test(value))
    return "/dashboard";
  return /^\/(dashboard|students|schedule|tuition|payments|reports|settings|profile|admin\/(users|feedback))(\/|\?|$)/.test(
    value,
  )
    ? value
    : "/dashboard";
}
