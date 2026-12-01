/**
 * Sealed data models for asynchronous resource states.
 * Using discriminated unions to make invalid states unrepresentable.
 * This eliminates entire classes of bugs that plague vibe-coded components
 * with optional props and runtime checks.
 */

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface IdleState {
  readonly status: 'idle';
}

export interface LoadingState {
  readonly status: 'loading';
  readonly message?: string;
}

export interface SuccessState<T> {
  readonly status: 'success';
  readonly data: T;
  readonly fetchedAt: Date;
}

export interface ErrorState {
  readonly status: 'error';
  readonly error: Error;
  readonly retryable: boolean;
  readonly retryCount: number;
}

export type AsyncState<T> =
  | IdleState
  | LoadingState
  | SuccessState<T>
  | ErrorState;

/**
 * Type guard helpers – pure, no side effects.
 */
export const isIdle = <T>(state: AsyncState<T>): state is IdleState =>
  state.status === 'idle';

export const isLoading = <T>(state: AsyncState<T>): state is LoadingState =>
  state.status === 'loading';

export const isSuccess = <T>(state: AsyncState<T>): state is SuccessState<T> =>
  state.status === 'success';

export const isError = <T>(state: AsyncState<T>): state is ErrorState =>
  state.status === 'error';

/**
 * Factory functions that enforce invariants at construction time.
 */
export const createIdleState = (): IdleState => ({ status: 'idle' });

export const createLoadingState = (message?: string): LoadingState => ({
  status: 'loading',
  ...(message !== undefined ? { message } : {}),
});

export const createSuccessState = <T>(data: T): SuccessState<T> => ({
  status: 'success',
  data,
  fetchedAt: new Date(),
});

export const createErrorState = (
  error: Error,
  retryable = true,
  retryCount = 0,
): ErrorState => ({
  status: 'error',
  error,
  retryable,
  retryCount,
});
