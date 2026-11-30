"use server";

import { headers } from "next/headers";

import { clientIp } from "@ostiary/core/lib/auth-events";
import { keepAccount, KEEP_ACCOUNT_TOKEN } from "@ostiary/core/lib/security/inactive-accounts";

export type KeepAccountResult = { ok: true } | { ok: false; error: "invalid" | "failed" };

/**
 * "Keep my account", from the inactive account warning: the account counts as used from now.
 * No session is needed; the token, used up here, is the proof that the email was read.
 */
export async function keepMyAccount(token: string): Promise<KeepAccountResult> {
  if (typeof token !== "string" || !KEEP_ACCOUNT_TOKEN.test(token)) return { ok: false, error: "invalid" };
  try {
    const kept = await keepAccount(token, clientIp(await headers()));
    return kept ? { ok: true } : { ok: false, error: "invalid" };
  } catch (error) {
    console.error("Could not keep the account", error);
    return { ok: false, error: "failed" };
  }
}
