import type { Tone } from "@/components/ui";
import type { KycStatus, OrderStatus, Publish, RequestStatus } from "./data/types";

export const REQUEST_STATUS: Record<RequestStatus, { label: string; tone: Tone }> = {
  requested: { label: "Requested", tone: "orange" },
  quoted: { label: "Quoted", tone: "tint" },
  paid: { label: "Paid", tone: "blue" },
  delivered: { label: "Delivered", tone: "green" },
  cancelled: { label: "Cancelled", tone: "gray" },
};

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: Tone }> = {
  awaiting_kyc: { label: "Identity check", tone: "gold" },
  awaiting_payment: { label: "Awaiting payment", tone: "orange" },
  deposit_paid: { label: "Deposit paid", tone: "blue" },
  paid: { label: "Paid", tone: "green" },
  refunded: { label: "Refunded", tone: "gray" },
};

export const KYC_STATUS: Record<KycStatus, { label: string; tone: Tone }> = {
  none: { label: "Not checked", tone: "gray" },
  pending: { label: "Pending", tone: "orange" },
  verified: { label: "Verified", tone: "green" },
  rejected: { label: "Not verified", tone: "red" },
};

export const PUBLISH: Record<Publish, { label: string; tone: Tone }> = {
  published: { label: "Live", tone: "green" },
  draft: { label: "Draft", tone: "orange" },
  hidden: { label: "Hidden", tone: "gray" },
};

export const ACCESS_LABEL = { all: "Every plan", platinum: "Platinum and Black", black: "Black only" } as const;
