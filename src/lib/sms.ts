import type { SmsKind } from "./types";

export interface SmsPayload {
  kind: SmsKind;
  userId: string;
  phone: string;
  message: string;
}

export function interviewSms(jobTitle: string, when: string): string {
  return `PESO Bunawan: Interview for ${jobTitle} on ${when}. Bring valid ID and your PESO referral slip. Reply STOP to opt out.`;
}

export function documentSms(programName: string): string {
  return `PESO Bunawan: Your documents for ${programName} are verified. Wait for the approval text. Reply STOP to opt out.`;
}

export function payoutSms(programName: string, when: string): string {
  return `PESO Bunawan: Payout for ${programName} on ${when}. Bring your valid ID. Reply STOP to opt out.`;
}

export function referralSms(code: string): string {
  return `PESO Bunawan: Your referral slip ${code} is ready. Show the QR code to the employer. Reply STOP to opt out.`;
}

export function generalSms(message: string): string {
  return `PESO Bunawan: ${message} Reply STOP to opt out.`;
}

export function sendSms(payload: SmsPayload): SmsPayload | null {
  if (!payload.phone?.trim()) return null;
  return {
    ...payload,
    phone: payload.phone.trim(),
    message: payload.message.trim(),
  };
}
