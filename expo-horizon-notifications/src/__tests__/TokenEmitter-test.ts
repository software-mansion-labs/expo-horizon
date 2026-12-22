import type { EventSubscription } from 'expo';

import ExpoHorizonCore from 'expo-horizon-core';

import { addPushTokenListener } from '../TokenEmitter';

type NativeTokenHandler = (event: { devicePushToken: string }) => void;

jest.mock('../PushTokenManager', () => ({
  addListener: (eventName: string, handler: NativeTokenHandler) =>
    mockAddListener(eventName, handler),
}));
jest.mock('../warnOfExpoGoPushUsage', () => ({
  warnOfExpoGoPushUsage: jest.fn(),
}));

const mockAddListener = jest.fn<EventSubscription, [string, NativeTokenHandler]>(() => ({
  remove: jest.fn(),
}));

function nativeHandlerOf(listenerIndex: number): NativeTokenHandler {
  const call = mockAddListener.mock.calls[listenerIndex];
  if (!call) {
    throw new Error(`No push token listener was added at index ${listenerIndex}.`);
  }
  return call[1];
}

beforeEach(() => {
  mockAddListener.mockClear();
});

it('calls the listener only when the token changes', () => {
  const listener = jest.fn();
  addPushTokenListener(listener);

  nativeHandlerOf(0)({ devicePushToken: 'token-a' });
  nativeHandlerOf(0)({ devicePushToken: 'token-a' });
  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener).toHaveBeenCalledWith({ data: 'token-a', type: 'ios' });

  nativeHandlerOf(0)({ devicePushToken: 'token-b' });
  expect(listener).toHaveBeenCalledTimes(2);
  expect(listener).toHaveBeenLastCalledWith({ data: 'token-b', type: 'ios' });
});

it('keeps a separate last token for each listener', () => {
  const firstListener = jest.fn();
  const secondListener = jest.fn();
  addPushTokenListener(firstListener);
  addPushTokenListener(secondListener);

  nativeHandlerOf(0)({ devicePushToken: 'token-a' });
  nativeHandlerOf(0)({ devicePushToken: 'token-a' });
  nativeHandlerOf(1)({ devicePushToken: 'token-a' });

  expect(firstListener).toHaveBeenCalledTimes(1);
  expect(secondListener).toHaveBeenCalledTimes(1);
});

it('identifies Meta tokens and skips duplicate registrations on Quest', () => {
  const descriptor = Object.getOwnPropertyDescriptor(ExpoHorizonCore, 'isHorizonDevice')!;
  Object.defineProperty(ExpoHorizonCore, 'isHorizonDevice', { value: true });
  try {
    const listener = jest.fn();
    addPushTokenListener(listener);
    nativeHandlerOf(0)({ devicePushToken: 'meta-token' });
    nativeHandlerOf(0)({ devicePushToken: 'meta-token' });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({ type: 'horizon', data: 'meta-token' });
  } finally {
    Object.defineProperty(ExpoHorizonCore, 'isHorizonDevice', descriptor);
  }
});
