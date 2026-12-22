# Expo SDK 59 and Horizon 59.0.0 verification

Tested on 2026-12-22 from Horizon `b14ceabf2b48ad0b8e02f8a299c2aa41269fad8e`
(the published 58.1.0 release) plus this change. The isolated worktree excludes
the original checkout's uncommitted notification, generated, IDE and app config
changes.

## Source and release notes

Expo tag [expo@59.0.6](https://github.com/expo/expo/commit/148f9c9134c0bb3e68335bd02118b37698bb0b0d)
pins location 59.0.4, notifications 59.0.3, application 59.0.0, constants 59.0.1
and task manager 59.0.2. The example uses React Native 0.89.1 and React 19.3.0.
The version resolver encounters the removed upstream `expo-module-scripts`
manifest. Versions came from pinned package metadata, bundled versions and the
corresponding npm manifests. Horizon retains public `expo-module-scripts` 56.0.8.

The incremental helper rejected the divergent SDK 58 and 59 histories. The
migration compared the full snapshots at `aa54ffb9c66e63043a61a10198ec7a003c2bd825`
and the SDK 59 pin, covering 180 changed files. Both iOS trees and flattened
Android mobile notifications match the target byte for byte. Native parity
returns 1 for the existing mobile location `isHorizon` constant and `Utilities.kt`.
TypeScript differences cover that export, Meta token typing and classification,
fork tests and formatting. The plugins retain Horizon package names and the
local Xcode fixture. Mobile-only sources contain Google geofencing, heading and
motion implementations. The Quest overlay removes the motion service.

- **Core** removes the Google Play services activity-recognition permission from
  Quest builds alongside the Android permission. Mobile keeps both.
- **Location** adds heading and geofencing in `/next`, motion tasks and nullable
  altitude fields. On iOS use `mslAltitude` for height above mean sea level.
  Quest retains foreground positioning, declines unsupported starts and safely
  handles inactive motion task queries and cleanup.
- **Notifications** adds local images and bulk categories. On iOS remove the old
  seconds-to-milliseconds conversion for `Notification.date`. Android no longer
  supports arbitrary badge counts. Token listeners suppress consecutive repeats
  and identify Meta tokens as `horizon`. See the two package changelogs for full
  upstream notes, including Android category storage and downgrade guidance.

## Checks

Node 24.9.0, Yarn 1.22.22, Java 17 and Xcode 27.2 were used. A frozen install and
`yarn verify` passed, including 29 suites, 243 tests and one snapshot. The existing
Google Maps API key test was skipped. Jest reported a transform-pattern warning.
Expo dependency checks and all 20 Expo Doctor checks passed. The release guardrails
passed 18 tests. Repeating major preparation and formatting left all ten release
metadata files identical. `node scripts/release.mjs check` returned 59.0.0.

Clean and repeated prebuild produced identical checksums for five configuration
files. Android prebuild was repeated after the core permission fix. Both arm64
debug variants built. Merged manifests retain foreground location services and
notifications on both, and limit background location, activity recognition and
the motion service to mobile. Core JVM tests passed 18 per variant and two
mobile motion tests passed. CocoaPods installed both location pods. The unsigned
iOS build logged a Keychain entitlement error. The ad hoc signed simulator build
launched without that error.

## Device results

The temporary development harness called real native modules through Metro.
Simulator and emulator coordinates were synthetic. The harness was removed and
the ordinary example launched again on all three devices.

| Check                                 | iPhone 18 Pro, iOS 27.0                             | Pixel 9 Pro, API 37                                       | Quest 3, API 34, Horizon OS 2.7.0                                                                                  |
| ------------------------------------- | --------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Device and build detection            | Both false                                          | Both false                                                | Both true, SDK 207                                                                                                 |
| Location without permission           | Both APIs rejected                                  | Both APIs rejected                                        | Existing fine permission retained                                                                                  |
| Current, cached and `/next` positions | Valid                                               | Valid                                                     | Valid on retry with network provider, GPS unavailable                                                              |
| Legacy and `/next` watches            | 2 callbacks each, stable after stop and another fix | Callbacks on both, stable after stop and another fix      | 19 each on retry, unchanged four seconds after stop                                                                |
| Heading                               | `ERR_HEADING_UNAVAILABLE` without magnetometer      | Subscribed and disposed                                   | Both APIs returned `ERR_QUEST_FEATURE_UNAVAILABLE`                                                                 |
| Geofencing and motion                 | Inactive status                                     | Inactive status                                           | Geofencing constructor and motion start rejected explicitly. Motion permission denied, status false, stop resolved |
| `/next` foreground service            | Android only                                        | Promoted then stopped                                     | Promoted then stopped                                                                                              |
| Bulk categories                       | Replaced, read and cleared                          | Replaced, read and cleared                                | Replaced, read and cleared                                                                                         |
| Local notification with image         | Received and presented, milliseconds                | Received and presented, milliseconds                      | Received and presented, milliseconds                                                                               |
| Open and clear                        | Matching last response, then null                   | One response per foreground and background tap, then null | No manual tap tested                                                                                               |
| Nonzero badge write and read          | Not tested                                          | False and zero                                            | False and zero                                                                                                     |

The first Quest legacy request exceeded the harness's 12-second limit and had
an empty cache. A longer retry returned a valid fix. Notification image checks
verified the scheduled, delivered and presented payloads. Visual rendering on
Quest, interactive category actions, actual region transitions, physical motion
events and remote push remain unverified. Meta rejected `DEMO_APP_ID` with
`PackageNotInLibrary` (code 11). The example also logs a missing production URL
scheme warning. No npm upload, remote Git tag, PR or merge was performed.
