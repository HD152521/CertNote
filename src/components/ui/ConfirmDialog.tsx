'use client';

import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** window.confirm 대신 쓰는 앱 내 확인 대화상자. 포커스를 가두고 Esc 로 닫으며, 닫히면 포커스를 되돌린다. */
export function ConfirmDialog({ open, title, message, confirmLabel, cancelLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const cancelCb = useRef(onCancel);
  useEffect(() => {
    cancelCb.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    // 열려 있는 동안 뒤 페이지가 스크롤되지 않게 잠근다. 닫힐 때 원래 값으로 되돌린다.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        cancelCb.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [...(boxRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? [])];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!boxRef.current?.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 [padding-bottom:max(1rem,env(safe-area-inset-bottom))] sm:items-center"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descId}
        className="w-full max-w-sm rounded-xl border border-border bg-bg-elevated p-5 shadow-elevated">
        <h2 id={titleId} className="text-base font-semibold text-fg">{title}</h2>
        <p id={descId} className="mt-2 text-sm leading-relaxed text-fg-muted">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button ref={cancelRef} type="button" onClick={onCancel}
            className="rounded-lg border border-border px-4 py-2 text-sm text-fg-muted transition hover:border-border-strong hover:text-fg">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg transition hover:opacity-90">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
