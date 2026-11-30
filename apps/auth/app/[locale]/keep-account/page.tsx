import { AuthScreen } from "@/components/auth/auth-screen";
import { KeepAccountConfirm } from "@/components/auth/keep-account-confirm";
import { KEEP_ACCOUNT_TOKEN, keepAccountTokenValid } from "@ostiary/core/lib/security/inactive-accounts";
import { noIndexMetadata } from "@/lib/page-metadata";

export const generateMetadata = noIndexMetadata("keepAccount", "title", { follow: false });

/**
 * Where the inactive account email's "Keep my account" button leads. Opening it changes nothing
 * (mail scanners follow links): the person confirms with a button. No sign-in needed.
 */
export default async function KeepAccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { locale } = await params;
  const raw = (await searchParams).token;
  const token = typeof raw === "string" && KEEP_ACCOUNT_TOKEN.test(raw) ? raw : null;
  const valid = token ? await keepAccountTokenValid(token) : false;

  return (
    <AuthScreen locale={locale}>
      <KeepAccountConfirm token={valid ? token : null} />
    </AuthScreen>
  );
}
