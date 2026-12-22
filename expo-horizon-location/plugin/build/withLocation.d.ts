import { ConfigPlugin } from 'expo/config-plugins';
export declare const FULL_ACCURACY_PURPOSE_KEY = "ExpoLocationFullAccuracy";
type DPIString = 'mdpi' | 'hdpi' | 'xhdpi' | 'xxhdpi' | 'xxxhdpi';
type dpiMap = Record<DPIString, {
    folderName: string;
    scale: number;
}>;
export declare const ANDROID_RES_PATH = "android/app/src/main/res/";
export declare const dpiValues: dpiMap;
export declare const FOREGROUND_SERVICE_ICON = "location_foreground_service_icon";
export declare const FOREGROUND_SERVICE_ICON_RESOURCE = "@drawable/location_foreground_service_icon";
export declare const META_DATA_FOREGROUND_SERVICE_ICON = "expo.modules.location.foreground_service_icon";
export declare const withForegroundServiceIcon: ConfigPlugin<{
    icon: string | null;
}>;
/**
 * Applies foreground service icon configuration for expo-location
 */
export declare function setForegroundServiceIconAsync(projectRoot: string, icon: string | null): Promise<void>;
export type Props = {
    /**
     * A string to set the `NSLocationAlwaysAndWhenInUseUsageDescription` permission message.
     * @default "Allow $(PRODUCT_NAME) to access your location"
     * @platform ios
     */
    locationAlwaysAndWhenInUsePermission?: string | false;
    /**
     * A string to set the `NSLocationAlwaysUsageDescription` permission message.
     * @default "Allow $(PRODUCT_NAME) to access your location"
     * @platform ios
     */
    locationAlwaysPermission?: string | false;
    /**
     * A string to set the `NSLocationWhenInUseUsageDescription` permission message.
     * @default "Allow $(PRODUCT_NAME) to access your location"
     * @platform ios
     */
    locationWhenInUsePermission?: string | false;
    /**
     * A string to set the `NSMotionUsageDescription` permission message shown when
     * `getMotionActivityAsync` or `watchMotionActivityAsync` is called for the first time.
     * Set to `false` to disable the motion activity feature: the key is removed from `Info.plist`,
     * and the app does not include the `ExpoLocationMotionActivity` pod or SwiftPM product, so
     * expo-location does not link CoreMotion. Other packages, such as expo-sensors, can still link it.
     * Motion permission methods resolve with a denied response, and the motion activity methods
     * throw an exception. `stopMotionActivityUpdatesAsync` and `hasStartedMotionActivityUpdatesAsync`
     * still work, so you can stop a saved background task. Run `npx expo prebuild` after you change
     * this option.
     * @default "Allow $(PRODUCT_NAME) to detect your current motion activity"
     * @platform ios
     */
    motionUsagePermission?: string | false;
    /**
     * A string to set the message the system shows when a permission request from
     * `expo-location/next` asks to raise a reduced accuracy authorization to full accuracy. It is written under the
     * `ExpoLocationFullAccuracy` key of `NSLocationTemporaryUsageDescriptionDictionary`.
     * Pass `false` to omit the key, which skips the raise.
     * @default "Allow $(PRODUCT_NAME) to access your precise location"
     * @platform ios
     */
    locationFullAccuracyPermission?: string | false;
    /**
     * Whether the permission prompt offers reduced accuracy by default, by setting
     * `NSLocationDefaultAccuracyReduced` in `Info.plist`. The app can still ask for full accuracy
     * for a session with `accuracy: 'full'` in a permission request from `expo-location/next`.
     * @default false
     * @platform ios
     */
    isIosReducedAccuracyByDefault?: boolean;
    /**
     * Whether to enable location in `UIBackgroundModes`.
     * @default false
     * @platform ios
     */
    isIosBackgroundLocationEnabled?: boolean;
    /**
     * Whether to enable the `ACCESS_BACKGROUND_LOCATION` permission.
     * Ignored on Horizon (Meta Quest) builds, which do not support background location.
     * @default false
     * @platform android
     */
    isAndroidBackgroundLocationEnabled?: boolean;
    /**
     * Whether to enable the `FOREGROUND_SERVICE` and `FOREGROUND_SERVICE_LOCATION` permissions.
     * @default false
     * @platform android
     */
    isAndroidForegroundServiceEnabled?: boolean;
    /**
     * Whether to enable the `ACTIVITY_RECOGNITION` and `com.google.android.gms.permission.ACTIVITY_RECOGNITION`
     * permissions required for motion activity tracking via `getMotionActivityAsync` and `watchMotionActivityAsync`.
     * Ignored on Horizon (Meta Quest) builds — `ACTIVITY_RECOGNITION` is prohibited on the Meta Horizon Store.
     * @default false
     * @platform android
     */
    isAndroidMotionActivityEnabled?: boolean;
    /**
     * Whether to enable the `FOREGROUND_SERVICE` and `FOREGROUND_SERVICE_HEALTH` permissions,
     * required to run motion activity updates through a foreground service (the `foregroundService`
     * option of `startMotionActivityUpdatesAsync`).
     * @default false
     * @platform android
     */
    isAndroidMotionActivityForegroundServiceEnabled?: boolean;
    /**
     * Local path to an image for the foreground service icon. Should be a 96x96 all-white PNG with transparency.
     * @platform android
     */
    androidForegroundServiceIcon?: string;
};
declare const _default: ConfigPlugin<void | Props>;
export default _default;
