import { getTranslations } from "next-intl/server";

import { Skeleton } from "@ostiary/core/components/ui/skeleton";

/**
 * A console page that is still loading: a placeholder inside the shell, so the sidebar and the
 * header stay (the locale's loading screen, [locale]/loading.tsx, would replace them).
 */
export default async function ConsoleLoading() {
  const t = await getTranslations("common");
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <span className="sr-only">{t("loading")}</span>
      <div className="space-y-2 pt-2" aria-hidden>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <Skeleton className="h-10 w-full max-w-md" aria-hidden />
      <Skeleton className="h-72 w-full rounded-xl" aria-hidden />
    </div>
  );
}
