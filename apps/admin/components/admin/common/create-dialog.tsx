"use client";

import * as React from "react";
import { PlusCircleIcon } from "lucide-react";

import { Button } from "@ostiary/core/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@ostiary/core/components/ui/dialog";
import { cn } from "@ostiary/core/lib/utils";

/**
 * A page's "create" form in a dialog, opened from a button above its list (as Applications and
 * Users do), so the list keeps the page's full width. A long form scrolls inside the dialog.
 */
export function CreateDialog({
  label,
  title,
  description,
  open,
  onOpenChange,
  className,
  children,
}: {
  /** The button's label. */
  label: string;
  title: string;
  description?: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" type="button">
          <PlusCircleIcon />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className={cn("max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md", className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
