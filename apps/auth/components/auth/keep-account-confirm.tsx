"use client";

import * as React from "react";
import { CircleCheckIcon, ClockIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@ostiary/core/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@ostiary/core/components/ui/card";
import { Link } from "@/i18n/navigation";
import { keepMyAccount } from "@/lib/keep-account-actions";

/** "Keep my account": one button that marks the account as used, so it is not closed. */
export function KeepAccountConfirm({ token }: { token: string | null }) {
  const t = useTranslations("keepAccount");
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [problem, setProblem] = React.useState<"invalid" | "failed" | null>(token ? null : "invalid");

  async function confirm() {
    if (!token) return;
    setBusy(true);
    setProblem(null);
    try {
      const result = await keepMyAccount(token);
      if (result.ok) setDone(true);
      else setProblem(result.error);
    } catch {
      setProblem("failed");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <Card className="w-full max-w-md border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CircleCheckIcon className="size-5 text-emerald-600 dark:text-emerald-500" aria-hidden />
            {t("doneTitle")}
          </CardTitle>
          <CardDescription>{t("doneBody")}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild variant="outline">
            <Link href="/login">{t("toSignIn")}</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md border-border/80 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClockIcon className="size-5" aria-hidden />
          {t("title")}
        </CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      {problem ? (
        <CardContent>
          <p className="text-sm text-destructive" role="alert">
            {t(`errors.${problem}`)}
          </p>
        </CardContent>
      ) : null}
      <CardFooter className="flex flex-wrap gap-2">
        {token && problem !== "invalid" ? (
          <Button type="button" loading={busy} onClick={() => void confirm()}>
            {t("confirm")}
          </Button>
        ) : null}
        <Button asChild variant="outline">
          <Link href="/login">{t("toSignIn")}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
