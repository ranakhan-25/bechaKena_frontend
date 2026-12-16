/** Popup (toast) message kinds, shared by the whole app. */
export type ToastKind = "success" | "error" | "warning" | "info";

export interface ToastMessage {
  id: number;
  kind: ToastKind;
  message: string;
}
