import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { IconCheck, IconClose } from './Icons';
import type { Level } from '../lib/store';
import { ToastCtx, type ToastTone } from '../lib/toast';
import './ui.css';

/* --------------------------------- Toast --------------------------------- */

interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.tone}`}>
            {t.tone === 'ok' && <IconCheck />}
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}


/* --------------------------------- Modal --------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
  side,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
  side?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? 'modal-wide' : ''} ${side ? 'modal-side' : ''}`}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={title}
    >
      {open && (
        <div className="modal-body">
          <button className="icon-btn modal-close" onClick={onClose} aria-label="Close">
            <IconClose />
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}

/* ------------------------------ Level badge ------------------------------ */

export function LevelBadge({ level }: { level: Level }) {
  return <span className={`level lvl-${level}`}>{level}</span>;
}

/* ------------------------------ Confirm hook ----------------------------- */

export function ConfirmButton({
  onConfirm,
  children,
  confirmLabel = 'Confirm',
  className = 'btn btn-ghost btn-sm',
  title,
}: {
  onConfirm: () => void;
  children: ReactNode;
  confirmLabel?: string;
  className?: string;
  title?: string;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      className={`${className} ${armed ? 'is-armed' : ''}`}
      title={title}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? confirmLabel : children}
    </button>
  );
}
