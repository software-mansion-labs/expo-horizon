import { UnavailabilityError } from 'expo';

import PushTokenManager from './PushTokenManager';
import type { DevicePushToken } from './Tokens.types';
import { getDevicePushTokenType } from './utils/getDevicePushTokenType';
import { warnOfExpoGoPushUsage } from './warnOfExpoGoPushUsage';

let nativeTokenPromise: Promise<string> | null = null;

/**
 * Returns a native FCM, APNs token or a [`PushSubscription` data](https://developer.mozilla.org/en-US/docs/Web/API/PushSubscription)
 * that can be used with another push notification service.
 * @header fetch
 */
export async function getDevicePushTokenAsync(): Promise<DevicePushToken> {
  if (!PushTokenManager.getDevicePushTokenAsync) {
    throw new UnavailabilityError('ExpoNotifications', 'getDevicePushTokenAsync');
  }
  warnOfExpoGoPushUsage();

  if (!nativeTokenPromise) {
    // Share one in-flight native request; clear it once it settles so a rejection can be retried
    nativeTokenPromise = PushTokenManager.getDevicePushTokenAsync().finally(() => {
      nativeTokenPromise = null;
    });
  }
  const devicePushToken = await nativeTokenPromise;

  return { type: getDevicePushTokenType(), data: devicePushToken };
}
