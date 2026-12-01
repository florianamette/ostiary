import { ChevronLeftIcon } from "lucide-react";
import type { useFormatter } from "next-intl";

import { APP_TIME_ZONE } from "@ostiary/core/i18n/constants";

import { Link } from "@/i18n/navigation";

/** Title block shared by admin pages; `back` adds a link to the parent list. */
export function PageHeader({
  title,
  description,
  back,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      {back ? (
        <Link
          href={back.href}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeftIcon className="size-4" aria-hidden />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
          {description ? (
            <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}

/**
 * Compact date-time for admin tables, in the app's time zone like next-intl's formatter. Client
 * components pass `useTimeZone()`: the browser does not see the server's TZ.
 */
export function formatDateTime(
  value: Date | string | null | undefined,
  locale: string,
  timeZone: string = APP_TIME_ZONE
) {
  if (!value) return "-";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short", timeZone });
}

/** Short date (e.g. "Mar 4, 2026") for admin tables, with next-intl's formatter. */
export function formatShortDate(
  value: Date | string | null | undefined,
  format: ReturnType<typeof useFormatter>
) {
  if (value == null) return "-";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return format.dateTime(d, { year: "numeric", month: "short", day: "numeric" });
}
