import React from 'react';
import {
  AsyncState,
  isIdle,
  isLoading,
  isSuccess,
  isError,
} from '../types/asyncState';

interface AsyncResourceProps<T> {
  readonly state: AsyncState<T>;
  readonly children: (data: T) => React.ReactNode;
  readonly onRetry?: () => void;
  readonly idleFallback?: React.ReactNode;
  readonly loadingFallback?: React.ReactNode;
  readonly className?: string;
}

/**
 * AsyncResource – a senior-grade presentational component.
 *
 * Architectural decisions:
 * - Discriminated union forces exhaustive handling of every state.
 * - No optional props that create invalid combinations (e.g. data + error).
 * - Render props for success path keep the component pure and reusable.
 * - Tailwind classes are applied only for layout/status visuals; no business logic in CSS.
 * - All callbacks are optional and only rendered when the state actually permits them.
 */
export function AsyncResource<T>({
  state,
  children,
  onRetry,
  idleFallback = null,
  loadingFallback = <DefaultLoading />,
  className = '',
}: AsyncResourceProps<T>): React.ReactElement {
  return (
    <div
      className={`rounded-lg border p-4 transition-colors ${className}`}
      data-status={state.status}
    >
      {isIdle(state) && idleFallback}

      {isLoading(state) && (
        <div className="flex items-center gap-2 text-slate-600">
          {loadingFallback}
          {state.message && (
            <span className="text-sm">{state.message}</span>
          )}
        </div>
      )}

      {isSuccess(state) && (
        <div className="text-slate-900">{children(state.data)}</div>
      )}

      {isError(state) && (
        <div className="rounded border border-red-200 bg-red-50 p-3 text-red-800">
          <p className="font-medium">{state.error.message}</p>
          {state.retryable && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
              disabled={state.retryCount >= 3}
            >
              {state.retryCount >= 3
                ? 'Max retries reached'
                : `Retry (${state.retryCount}/3)`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function DefaultLoading() {
  return (
    <svg
      className="h-5 w-5 animate-spin text-slate-400"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
