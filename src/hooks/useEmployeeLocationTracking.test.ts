import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { useEmployeeLocationTracking } from './useEmployeeLocationTracking';

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), session: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    functions: { invoke: mocks.invoke },
    from: () => {
      const query = { select: () => query, eq: () => query, order: () => query, limit: () => query, maybeSingle: mocks.session };
      return query;
    },
    channel: () => {
      const channel = { on: () => channel, subscribe: () => channel };
      return channel;
    },
    removeChannel: () => Promise.resolve(),
  },
}));

describe('employee GPS recording', () => {
  beforeEach(() => {
    mocks.invoke.mockReset().mockResolvedValue({ error: null });
    mocks.session.mockReset().mockResolvedValue({ data: { id: 'shift', employee_id: 'employee', status: 'active' }, error: null });
    Object.defineProperty(navigator, 'permissions', { configurable: true, value: { query: async () => ({ state: 'granted', addEventListener: vi.fn(), removeEventListener: vi.fn() }) } });
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: {
      watchPosition: vi.fn(() => 1), clearWatch: vi.fn(),
      getCurrentPosition: vi.fn(success => success({ coords: { latitude: 39.1031, longitude: -84.512, accuracy: 10 } })),
    } });
  });
  afterEach(() => { vi.useRealTimers(); });

  it('uploads a stationary employee heartbeat every 30 seconds', async () => {
    const { unmount } = renderHook(() => useEmployeeLocationTracking('employee'));
    await waitFor(() => expect(navigator.geolocation.watchPosition).toHaveBeenCalled());
    vi.useFakeTimers();
    // Recreate the hook with fake timers so its intervals are controlled.
    unmount();
    const hook = renderHook(() => useEmployeeLocationTracking('employee'));
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    await act(async () => { await vi.advanceTimersByTimeAsync(30000); });
    expect(mocks.invoke).toHaveBeenCalledWith('record-location', expect.objectContaining({ body: expect.objectContaining({ latitude: 39.1031, longitude: -84.512 }) }));
    hook.unmount();
  });

  it('does not start watching when there is no active shift', async () => {
    mocks.session.mockResolvedValue({ data: null, error: null });
    const { unmount } = renderHook(() => useEmployeeLocationTracking('employee'));
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(navigator.geolocation.watchPosition).not.toHaveBeenCalled();
    expect(mocks.invoke).not.toHaveBeenCalled();
    unmount();
  });
});