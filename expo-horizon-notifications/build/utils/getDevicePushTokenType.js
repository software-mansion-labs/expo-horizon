import { Platform } from 'expo';
import ExpoHorizonCore from 'expo-horizon-core';
export function getDevicePushTokenType() {
    return ExpoHorizonCore.isHorizonDevice ? 'horizon' : Platform.OS;
}
//# sourceMappingURL=getDevicePushTokenType.js.map