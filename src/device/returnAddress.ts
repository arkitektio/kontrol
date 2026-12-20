import { ReturnAddressKind } from "@/api/types";

/** How a return address reads: the app's scheme, or the website. */
export function returnAddressLabel(kind: string, value: string) {
  return kind === ReturnAddressKind.Scheme ? `${value}://` : value;
}
