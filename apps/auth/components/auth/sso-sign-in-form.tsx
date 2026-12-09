"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@ostiary/core/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@ostiary/core/components/ui/field";
import { Input } from "@ostiary/core/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { useAuthErrorMessage } from "@/lib/auth-error-message";
import { safeCallbackURL } from "@/lib/safe-callback-url";

/**
 * Starts SSO from a work email: Better Auth finds the provider registered for that
 * email's domain (see the admin app's SSO page) and redirects to its identity provider.
 * Back from it, the sign-in continues to the login page's callbackURL: during an app's sign-in,
 * the path that resumes its authorization request (the signed request does not survive the trip).
 */
/** This page with its query (app context, callbackURL), minus a previous attempt's error. */
function ssoRetryPath(locale: string, searchParams: URLSearchParams): string {
  const params = new URLSearchParams(searchParams);
  params.delete("error");
  const query = params.toString();
  return `/${locale}/sso${query ? `?${query}` : ""}`;
}

export function SsoSignInForm() {
  const t = useTranslations("sso");
  const locale = useLocale();
  const errorMessage = useAuthErrorMessage();
  const searchParams = useSearchParams();
  const callbackURL = safeCallbackURL(searchParams.get("callbackURL"), `/${locale}/dashboard`);
  const [email, setEmail] = React.useState("");
  const [pending, setPending] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    let leaving = false;
    try {
      const { error } = await authClient.signIn.sso({
        email: email.trim().toLowerCase(),
        callbackURL,
        // Refused answers from the identity provider come back to this page with ?error=,
        // keeping the app context so a retry still resumes the app's sign-in.
        errorCallbackURL: ssoRetryPath(locale, searchParams),
      });
      if (error) {
        toast.error(errorMessage(error, t("signInError")));
        return;
      }
      // On its way to the identity provider.
      leaving = true;
    } catch {
      toast.error(t("signInError"));
    } finally {
      if (!leaving) setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="sso-email">{t("signInEmail")}</FieldLabel>
          <Input
            id="sso-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={pending}
            required
          />
        </Field>
        <Field>
          <Button type="submit" loading={pending} disabled={!email.trim()}>
            {t("signInSubmit")}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
