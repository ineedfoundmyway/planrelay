/** Trim a fixed set of ASCII characters in one pass, even on long runs. */
export function trimEndChars(value: string, chars: string): string {
  let end = value.length;
  while (end && chars.includes(value[end - 1]!)) end--;
  return value.slice(0, end);
}
