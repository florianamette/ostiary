import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Alert, AlertDescription } from "@ostiary/core/components/ui/alert";
import { AuthFormFallback } from "@/components/auth/auth-form-fallback";
import { AuthScreen } from "@/components/auth/auth-screen";
import { SsoSignInForm } from "@/components/auth/sso-sign-in-form";
import { Link } from "@/i18n/navigation";
import { authScreenApp } from "@/lib/app-context";
import { appLinkOf, withAppContext } from "@/lib/app-links";
import { noIndexMetadata } from "@/lib/page-metadata";

export const generateMetadata = noIndexMetadata("sso", "signInTitle", { follow: true });

export default async function SsoSignInPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  // During an app's sign-in (the login page passes its context): the app's look, and back
  // to the app's login.
  const app = await authScreenApp(query);
  // Set when the identity provider's answer was refused (the SSO sign-in's errorCallbackURL).
  const { error } = query;
  const failed = typeof error === "string" && error.length > 0;
  const t = await getTranslations({ locale, namespace: "sso" });
  const tAuth = await getTranslations({ locale, namespace: "auth.forgotPassword" });

  return (
    <AuthScreen locale={locale} app={app} appIntent="signIn">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">{t("signInTitle")}</h1>
          <p className="text-sm text-muted-foreground">{t("signInDescription")}</p>
        </div>
        {failed ? (
          <Alert variant="destructive">
            <AlertDescription>
              {t("signInFailed")} <span className="font-mono text-xs">({error.slice(0, 60)})</span>
            </AlertDescription>
          </Alert>
        ) : null}
        <Suspense fallback={<AuthFormFallback />}>
          <SsoSignInForm />
        </Suspense>
        <p className="text-center text-sm text-muted-foreground">
          <Link href={withAppContext("/login", appLinkOf(app))} className="underline-offset-4 hover:underline">
            {tAuth("backToLogin")}
          </Link>
        </p>
      </div>
    </AuthScreen>
  );
}
