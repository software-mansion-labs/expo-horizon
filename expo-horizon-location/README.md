# expo-horizon-location

![expo-horizon-location](https://img.shields.io/npm/v/expo-horizon-location.svg)

A fork of [`expo-location`](https://github.com/expo/expo/tree/main/packages/expo-location) that provides two implementations:

- The default `expo-location` behavior using Google Play Services.
- A Meta Horizon–compatible implementation that does not rely on Google Play Services.

You can choose which implementation to use with the `quest` / `mobile` build variants. See [expo-horizon-core](../expo-horizon-core/README.md) for more details. This makes it compatible with Meta Horizon devices, while remaining a drop-in replacement for `expo-location` on Android and iOS.

## Prerequisites

- Expo SDK 59 or later (`expo` package version 59.0.6+)
- (Recommended) `expo-horizon-core` package installed. See [expo-horizon-core](../expo-horizon-core/README.md) for more details

## Usage

1. (Recommended) Install and configure the `expo-horizon-core` package:

```bash
npx expo install expo-horizon-core
```

For detailed setup steps and configuration options, refer to the [`expo-horizon-core` documentation](../expo-horizon-core/README.md).

2. Install the package:

```bash
npx expo install expo-horizon-location

# and remove the old package:
npm uninstall expo-location
# or
yarn remove expo-location
```

3. Update your `app.json` / `app.config.js` to replace `expo-location` with `expo-horizon-location`.
4. Use the `questDebug` / `questRelease` build variants to run the app on Meta Quest devices. See [expo-horizon-core](../expo-horizon-core/README.md) for more details.
5. Update your imports:

```js
import * as Location from 'expo-horizon-location';
```

## Behavior

- On Meta Quest devices → Uses the Meta Horizon–compatible location implementation that does not rely on Google Play Services.
- On standard Android devices → Falls back to the default `expo-location` behavior using Google Play Services.
- On iOS it should have no effect; behavior is always the same as `expo-location`.

> **Important:** The `quest` build variants are intended specifically for Meta Quest devices. Using them on standard Android devices is not recommended, as certain features may be unsupported or behave differently.

## SDK 59 location API

The `expo-horizon-location/next` entry point follows `expo-location@59.0.4`.

- Foreground permissions, position queries, and controllable watchers are available
  on iOS, Android mobile, and Quest.
- On Android mobile and Quest, `Location.ensureBackgroundSessionStarted()` starts
  a foreground service so watchers can continue when the app is backgrounded.
  Start it while the app is in the foreground. Configure foreground-service
  permissions with the location plugin. Use `Location.stopBackgroundSession()`
  to stop it and clear its persisted configuration.
- `LocationUpdatesHandle` supports background tasks on iOS and Android mobile.
  Quest continues to reject its constructor with `ERR_QUEST_FEATURE_UNAVAILABLE`.
  Foreground-service sessions do not enable background task support on Quest.
- Google Play Services providers and background location permission requests
  remain unavailable on Quest.
- On Quest, `Location.watchHeading()` and the `GeofencingHandle` constructor
  throw `ERR_QUEST_FEATURE_UNAVAILABLE`. Heading requires sensors unavailable to
  2D Quest apps. Android geofencing requires Google Play services and background location.
- On iOS, starting and stopping an Android background session are safe no-ops.

The existing entry point supports background motion activity on mobile. On Quest,
motion permission stays denied, `startMotionActivityUpdatesAsync` rejects with
`ERR_QUEST_FEATURE_UNAVAILABLE`, `hasStartedMotionActivityUpdatesAsync` returns
`false` and `stopMotionActivityUpdatesAsync` resolves without starting a service.

On iOS, `coords.altitude` now uses the WGS 84 ellipsoid. Use `coords.mslAltitude`
for altitude above mean sea level and handle `null` when altitude is unavailable.

## Additional features

You might need additional features like `isHorizonDevice` or `isHorizonBuild` to check if the device is a Meta Horizon device. See [expo-horizon-core](../expo-horizon-core/README.md) for more details.

## Features supported on Meta Horizon OS

| Function Name                                                                                     | Android Devices | Horizon OS              | Notes                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------- | --------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enableNetworkProviderAsync`                                                                      | ✅ Supported    | ✅ Supported            |                                                                                                                                                                                                                                                                             |
| `getProviderStatusAsync`                                                                          | ✅ Supported    | ✅ Supported            |                                                                                                                                                                                                                                                                             |
| `hasServicesEnabledAsync`                                                                         | ✅ Supported    | ✅ Supported            |                                                                                                                                                                                                                                                                             |
| `requestForegroundPermissionsAsync`                                                               | ✅ Supported    | ✅ Supported            |                                                                                                                                                                                                                                                                             |
| `getForegroundPermissionsAsync`                                                                   | ✅ Supported    | ✅ Supported            |                                                                                                                                                                                                                                                                             |
| `getBackgroundPermissionsAsync` <br> `requestBackgroundPermissionsAsync`                          | ✅ Supported    | ❌ Not supported        | The Quest manifest excludes background location.                                                                                                                                                                                                                            |
| `getCurrentPositionAsync` <br> `watchPositionAsync`                                               | ✅ Supported    | ✅ Supported            | The GPS provider is not available on Quest devices. If selected, the network provider will be used instead. Note that, based on experiments, the network provider updates no more frequently than every 10 minutes.                                                         |
| `getLastKnownPositionAsync`                                                                       | ✅ Supported    | ✅ Supported            |                                                                                                                                                                                                                                                                             |
| `watchHeadingAsync` <br> `getHeadingAsync`                                                        | ✅ Supported    | ❌ Not supported        | Horizon OS does not expose orientation sensors to 2D apps through the Android `SensorManager` (raw IMU/pose is only available via Meta's XR SDK), and Quest has no magnetometer. Calls reject with `QuestFeatureUnavailableException`.                                      |
| `geocodeAsync` <br> `reverseGeocodeAsync`                                                         | ✅ Supported    | ❌ Not supported        | The [`Geocoder`](https://developer.android.com/reference/android/location/Geocoder) is not present on Quest.                                                                                                                                                                |
| `getMotionActivityAsync` <br> `watchMotionActivityAsync`                                          | ✅ Supported    | ❌ Not supported        | Activity recognition requires the `ACTIVITY_RECOGNITION` permission (prohibited on the Meta Horizon Store) and Google Play Services, which is unavailable on Quest. Calls reject with `QuestFeatureUnavailableException`; permission queries resolve as permanently denied. |
| `startGeofencingAsync` <br> `stopGeofencingAsync` <br> `hasStartedGeofencingAsync`                | ✅ Supported    | ❌ Not supported        | Meta Horizon Store doesn't support `ACCESS_BACKGROUND_LOCATION` Android permission.                                                                                                                                                                                         |
| `startLocationUpdatesAsync` <br> `stopLocationUpdatesAsync` <br> `hasStartedLocationUpdatesAsync` | ✅ Supported    | Foreground service only | Start in the foreground with a `foregroundService` configuration and location permission.                                                                                                                                                                                   |

The `/next` API also exports `geocode` and `reverseGeocode` with an optional
`locale` on Android mobile and iOS. Both reject with
`ERR_QUEST_FEATURE_UNAVAILABLE` in the Quest build variant, matching the existing
geocoding restriction.

## Version compatibility

Our goal is to align the version numbers of `expo-horizon-location` and `expo-location` for easier upgrades. However, since this fork is still under development, we are currently using a separate versioning scheme.

| `expo-horizon-location` | `expo-location` | Expo SDK Version |
| ----------------------- | --------------- | ---------------- |
| 59.0.0                  | 59.0.4          | 59               |
| 58.1.0                  | 58.0.23         | 58               |
| 58.0.1                  | 58.0.20         | 58               |
| 58.0.0                  | 58.0.20         | 58               |
| 57.0.3                  | 57.0.20         | 57               |
| 57.0.2                  | 57.0.16         | 57               |
| 57.0.1                  | 57.0.12         | 57               |
| 57.0.0                  | 57.0.2          | 57               |
| 56.0.0                  | 56.0.18         | 56               |
| 55.0.1                  | 55.1.8          | 55               |
| 55.0.0                  | 55.1.2          | 55               |
| 0.0.4-0.0.5             | 18.1.17         | 54               |

## Expo Horizon Location is created by Software Mansion

[![swm](https://logo.swmansion.com/logo?color=white&variant=desktop&width=150&tag=expo-horizon-location-github 'Software Mansion')](https://swmansion.com)

Since 2012 [Software Mansion](https://swmansion.com) is a software agency with
experience in building web and mobile apps. We are Core React Native
Contributors and experts in dealing with all kinds of React Native issues. We
can help you build your next dream product –
[Hire us](https://swmansion.com/contact/projects?utm_source=expo-horizon-location&utm_medium=readme).

Made by [@software-mansion](https://github.com/software-mansion) and
[community](https://github.com/software-mansion-labs/expo-horizon/graphs/contributors) 💛
