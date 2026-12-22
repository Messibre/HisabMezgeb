import { create } from 'zustand';
import type { SaveFailure } from '@/lib/save';

export type SaveKind =
  'income' | 'expense' | 'funding' | 'borrow' | 'payment' | 'customer' | 'file';

export interface SavedDetails {
  kind: SaveKind;
  /** What the server confirmed. Defaults to a new record. */
  action?: 'created' | 'updated' | 'deleted';
  date?: string;
  amount?: number | string;
  name?: string;
  /** Replaces "… saved", for things that are not a record. */
  title?: string;
  /** Opens the saved record so a mistake can be corrected at once. */
  onFix?: () => void;
}

export type SaveFeedback =
  | ({ id: number; status: 'saved' } & SavedDetails)
  | ({ id: number; status: 'failed'; kind: SaveKind } & SaveFailure);

interface SaveFeedbackState {
  current: SaveFeedback | null;
  /** Id of the row that was just saved, highlighted in lists for as long as the message shows. */
  highlightId: string | null;
  showSaved: (input: SavedDetails & { recordId?: string }) => void;
  showFailed: (input: { kind: SaveKind } & SaveFailure) => void;
  dismiss: () => void;
}

/** Long enough to read slowly and reach for "Edit". */
export const SAVED_VISIBLE_MS = 8000;
export const HIGHLIGHT_MS = SAVED_VISIBLE_MS;

let nextId = 1;
let hideTimer: ReturnType<typeof setTimeout> | undefined;
let highlightTimer: ReturnType<typeof setTimeout> | undefined;

export const useSaveFeedbackStore = create<SaveFeedbackState>()((set) => ({
  current: null,
  highlightId: null,
  showSaved: ({ recordId, ...rest }) => {
    clearTimeout(hideTimer);
    clearTimeout(highlightTimer);
    set({ current: { id: nextId++, status: 'saved', ...rest }, highlightId: recordId ?? null });
    hideTimer = setTimeout(() => set({ current: null }), SAVED_VISIBLE_MS);
    if (recordId) highlightTimer = setTimeout(() => set({ highlightId: null }), HIGHLIGHT_MS);
  },
  // Failures stay until the user dismisses them.
  showFailed: (input) => {
    clearTimeout(hideTimer);
    set({ current: { id: nextId++, status: 'failed', ...input } });
  },
  dismiss: () => {
    clearTimeout(hideTimer);
    set({ current: null });
  },
}));
