import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AsyncResource } from './AsyncResource';
import {
  createIdleState,
  createLoadingState,
  createSuccessState,
  createErrorState,
} from '../types/asyncState';

describe('AsyncResource', () => {
  it('renders nothing meaningful for idle by default', () => {
    const { container } = render(
      <AsyncResource state={createIdleState()}>
        {() => <div>data</div>}
      </AsyncResource>,
    );
    expect(container.querySelector('[data-status="idle"]')).toBeInTheDocument();
    expect(screen.queryByText('data')).not.toBeInTheDocument();
  });

  it('renders custom idle fallback', () => {
    render(
      <AsyncResource
        state={createIdleState()}
        idleFallback={<p>Waiting to start…</p>}
      >
        {() => null}
      </AsyncResource>,
    );
    expect(screen.getByText('Waiting to start…')).toBeInTheDocument();
  });

  it('renders loading state with message', () => {
    render(
      <AsyncResource state={createLoadingState('Fetching users…')}>
        {() => null}
      </AsyncResource>,
    );
    expect(screen.getByText('Fetching users…')).toBeInTheDocument();
  });

  it('renders success state and calls children with data', () => {
    const data = { id: 1, name: 'Alice' };
    render(
      <AsyncResource state={createSuccessState(data)}>
        {(d) => <span>{d.name}</span>}
      </AsyncResource>,
    );
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });

  it('renders error message', () => {
    const error = new Error('Network failure');
    render(
      <AsyncResource state={createErrorState(error)}>
        {() => null}
      </AsyncResource>,
    );
    expect(screen.getByText('Network failure')).toBeInTheDocument();
  });

  it('shows retry button only when retryable and onRetry provided', async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();
    render(
      <AsyncResource
        state={createErrorState(new Error('Fail'), true, 1)}
        onRetry={onRetry}
      >
        {() => null}
      </AsyncResource>,
    );

    const button = screen.getByRole('button', { name: /Retry/i });
    expect(button).toBeInTheDocument();
    await user.click(button);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('disables retry when max retries reached', () => {
    render(
      <AsyncResource
        state={createErrorState(new Error('Fail'), true, 3)}
        onRetry={jest.fn()}
      >
        {() => null}
      </AsyncResource>,
    );
    expect(screen.getByRole('button', { name: /Max retries/i })).toBeDisabled();
  });

  it('does not show retry button when not retryable', () => {
    render(
      <AsyncResource
        state={createErrorState(new Error('Fail'), false)}
        onRetry={jest.fn()}
      >
        {() => null}
      </AsyncResource>,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
