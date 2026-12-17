import "server-only";

export type ProviderId = "sandbox" | "epoint";

/** What we send to a provider to open its hosted payment page. Amounts are in minor units (qəpik). */
export type CheckoutRequest = {
  orderId: string;
  amountMinor: number;
  currency: string;
  description: string;
  language: "en" | "az" | "ru";
  successUrl: string;
  errorUrl: string;
  resultUrl: string; // server-to-server notification endpoint
};

/** A provider notification after its signature has been checked. Nothing here is trusted until `verified` is true. */
export type VerifiedNotification = {
  verified: true;
  orderId: string;
  eventKey: string; // provider transaction id, used for idempotency
  status: "paid" | "failed";
  amountMinor: number | null;
  currency: string | null;
  cardMask: string | null; // masked by the provider; full card numbers and CVV never reach EduCard
  message: string | null;
  raw: Record<string, unknown>;
};
export type RejectedNotification = { verified: false; reason: string; raw?: Record<string, unknown> };

export interface PrepaidProvider {
  id: ProviderId;
  label: string;
  configured(): boolean;
  status(): string;
  testMode(): boolean;
  createCheckout(req: CheckoutRequest): Promise<{ redirectUrl: string; providerRef: string | null }>;
  verifyNotification(fields: Record<string, string>): VerifiedNotification | RejectedNotification;
  refund?(input: { providerRef: string; amountMinor: number; currency: string }): Promise<void>;
}
