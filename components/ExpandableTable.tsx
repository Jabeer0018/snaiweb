"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExpandableTableProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  tableClassName?: string;
}

export function ExpandableTable({
  title = "Reference Table",
  children,
  className,
  tableClassName,
}: ExpandableTableProps) {
  const [expanded, setExpanded] = useState(false);
  const [mounted, setMounted] = useState(false);
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const openModal = useCallback(() => {
    lastFocusedRef.current =
      (document.activeElement as HTMLElement | null) ?? triggerRef.current;
    setExpanded(true);
  }, []);

  const closeModal = useCallback(() => {
    setExpanded(false);
    requestAnimationFrame(() => {
      const target = lastFocusedRef.current ?? triggerRef.current;
      target?.focus();
    });
  }, []);

  useEffect(() => {
    if (!expanded) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded, closeModal]);

  function handleContainerClick(e: React.MouseEvent<HTMLDivElement>) {
    const selection = window.getSelection()?.toString();
    if (selection && selection.trim().length > 0) return;

    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        'a, button, input, select, textarea, label, [role="button"]'
      )
    ) {
      return;
    }
    openModal();
  }

  return (
    <>
      <div
        className={cn(
          "not-prose my-5 min-w-0 max-w-full overflow-hidden rounded-xl border border-border bg-surface",
          className
        )}
      >
        {/* Table Toolbar */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-elevated px-4 py-2">
          <span className="truncate font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-subtle">
            {title}
          </span>
          <button
            ref={triggerRef}
            type="button"
            onClick={openModal}
            aria-label={`Expand ${title}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:border-border-strong hover:text-foreground"
          >
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
            <span>Expand table</span>
          </button>
        </div>

        {/* Inline Scrollable Table Container */}
        <div
          onClick={handleContainerClick}
          title="Scroll horizontally or click non-link area to expand"
          className="w-full min-w-0 cursor-zoom-in overflow-x-auto"
        >
          <table
            className={cn(
              "m-0 w-full min-w-[540px] border-collapse text-left text-sm [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:border [&_code]:border-border [&_code]:bg-elevated [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.82em] [&_td]:min-w-[110px] [&_td]:align-top [&_td]:break-words [&_td]:leading-relaxed [&_th]:min-w-[110px] [&_th]:whitespace-nowrap",
              tableClassName
            )}
          >
            {children}
          </table>
        </div>
      </div>

      {/* Expanded Reading Modal */}
      {mounted &&
        expanded &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-0 backdrop-blur-sm sm:p-4 lg:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="flex h-full w-full flex-col overflow-hidden border border-border bg-background text-foreground shadow-2xl sm:h-[90vh] sm:w-[94vw] sm:max-w-[1600px] sm:rounded-2xl"
            >
              {/* Modal Header */}
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border bg-elevated px-5 py-3.5 sm:px-6">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
                    Expanded Table Workspace
                  </p>
                  <h2
                    id={titleId}
                    className="truncate text-base font-semibold tracking-[-0.015em] text-foreground sm:text-lg"
                  >
                    {title}
                  </h2>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <kbd className="hidden rounded border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-subtle sm:inline">
                    ESC
                  </kbd>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={closeModal}
                    aria-label="Close expanded table"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>Close</span>
                  </button>
                </div>
              </div>

              {/* Modal Scrollable Body with Sticky Header */}
              <div className="min-h-0 flex-1 overflow-auto bg-background p-4 sm:p-6">
                <div className="min-w-0 overflow-x-auto rounded-xl border border-border bg-surface">
                  <table
                    className={cn(
                      "m-0 w-full border-collapse text-left text-sm [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:border [&_code]:border-border [&_code]:bg-elevated [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.84em] [&_td]:min-w-[140px] [&_td]:px-5 [&_td]:py-3.5 [&_td]:align-top [&_td]:break-words [&_td]:leading-relaxed [&_th]:min-w-[140px] [&_th]:px-5 [&_th]:py-3.5 [&_th]:whitespace-nowrap [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10 [&_thead]:bg-elevated [&_thead]:shadow-[0_1px_0_0_var(--border-subtle)]",
                      tableClassName
                    )}
                  >
                    {children}
                  </table>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
