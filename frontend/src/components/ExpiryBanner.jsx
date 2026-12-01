import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Clock, Lock, X } from "lucide-react";

const WARN_WINDOW_MS = 48 * 60 * 60 * 1000;

/**
 * Two states, both driven by the event's expiry:
 *  - within 48h of closing: a dismissible heads-up
 *  - already ended: a permanent "read-only" notice
 * Pass onOpenSettings (primary organizer only) for an Extend shortcut.
 */
export default function ExpiryBanner({ event, onOpenSettings }) {
  const [dismissed, setDismissed] = useState(false);

  const expiry = new Date(event.expiryDate);
  const msLeft = expiry.getTime() - Date.now();
  const ended = event.status !== "ACTIVE" || msLeft <= 0;

  if (ended) {
    return (
      <div className="mb-6 flex animate-fade-in flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-sunken text-text-muted">
          <Lock size={17} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-text">This event has ended</p>
          <p className="text-xs text-text-muted">
            It's read-only now: nothing can be uploaded, liked, reported or bought. Photos you've already
            purchased can still be downloaded from Purchases.
          </p>
        </div>

        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            className="rounded-xl bg-primary px-3.5 py-2 text-sm font-medium text-white transition hover:bg-primary-hover"
          >
            Extend event
          </button>
        )}
      </div>
    );
  }

  if (dismissed || msLeft > WARN_WINDOW_MS) return null;

  return (
    <div className="mb-6 flex animate-fade-in flex-wrap items-center gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/30 text-primary">
        <Clock size={17} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-text">
          This event closes {formatDistanceToNow(expiry, { addSuffix: true })}
        </p>
        <p className="text-xs text-text-muted">
          After that it becomes read-only: no joining, uploads, likes or purchases. Only photos you've
          already bought can still be downloaded.
        </p>
      </div>

      {onOpenSettings && (
        <button
          onClick={onOpenSettings}
          className="rounded-xl bg-primary px-3.5 py-2 text-sm font-medium text-white transition hover:bg-primary-hover"
        >
          Extend or export
        </button>
      )}
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="rounded-lg p-1.5 text-text-muted transition hover:bg-surface-sunken hover:text-text"
      >
        <X size={16} />
      </button>
    </div>
  );
}