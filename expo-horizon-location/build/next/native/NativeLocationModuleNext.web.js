import { UnavailabilityError } from 'expo';
function unavailable(propertyName) {
    throw new UnavailabilityError('expo-location', propertyName);
}
class NativeLocationProviderWeb {
    constructor() {
        unavailable('LocationProvider');
    }
    static Gms() {
        return unavailable('LocationProvider.Gms');
    }
    static Android() {
        return unavailable('LocationProvider.Android');
    }
    static Fallback(_providers) {
        return unavailable('LocationProvider.Fallback');
    }
}
class NativePositionWatchHandleWeb {
    constructor() {
        unavailable('PositionWatchHandle');
    }
    pause() {
        unavailable('PositionWatchHandle.pause');
    }
    resume() {
        return unavailable('PositionWatchHandle.resume');
    }
    withProfile(_profile) {
        return unavailable('PositionWatchHandle.withProfile');
    }
    withInterval(_intervalSeconds) {
        return unavailable('PositionWatchHandle.withInterval');
    }
    restart() {
        return unavailable('PositionWatchHandle.restart');
    }
    status() {
        return unavailable('PositionWatchHandle.status');
    }
}
class NativeHeadingWatchHandleWeb {
    constructor() {
        unavailable('HeadingWatchHandle');
    }
    pause() {
        unavailable('HeadingWatchHandle.pause');
    }
    resume() {
        return unavailable('HeadingWatchHandle.resume');
    }
    withFilter(_degrees) {
        return unavailable('HeadingWatchHandle.withFilter');
    }
    withTrueHeading(_enabled) {
        return unavailable('HeadingWatchHandle.withTrueHeading');
    }
    restart() {
        return unavailable('HeadingWatchHandle.restart');
    }
    status() {
        return unavailable('HeadingWatchHandle.status');
    }
}
class NativeLocationUpdatesHandleWeb {
    constructor(_taskName) {
        unavailable('LocationUpdatesHandle');
    }
    withProfile(_profile) {
        unavailable('LocationUpdatesHandle.withProfile');
    }
    async start() {
        return unavailable('LocationUpdatesHandle.start');
    }
    async stop() {
        return unavailable('LocationUpdatesHandle.stop');
    }
    async hasStarted() {
        return unavailable('LocationUpdatesHandle.hasStarted');
    }
    status() {
        return unavailable('LocationUpdatesHandle.status');
    }
}
class NativeBackgroundSessionWeb {
    constructor() {
        unavailable('BackgroundSession');
    }
    static async ensureStarted(_options) {
        return unavailable('BackgroundSession.ensureStarted');
    }
    static async stop() {
        return unavailable('BackgroundSession.stop');
    }
    static status() {
        return unavailable('BackgroundSession.status');
    }
}
class NativeGeofencingHandleWeb {
    constructor(_taskName) {
        unavailable('GeofencingHandle');
    }
    async start(_regions) {
        return unavailable('GeofencingHandle.start');
    }
    async stop() {
        return unavailable('GeofencingHandle.stop');
    }
    async hasStarted() {
        return unavailable('GeofencingHandle.hasStarted');
    }
}
const nativeLocationModuleNextWeb = {
    async requestForegroundPermissions(_options) {
        return unavailable('requestForegroundPermissions');
    },
    async getForegroundPermissions() {
        return unavailable('getForegroundPermissions');
    },
    async requestBackgroundPermissions(_options) {
        return unavailable('requestBackgroundPermissions');
    },
    async getBackgroundPermissions() {
        return unavailable('getBackgroundPermissions');
    },
    async requestNotificationPermissions() {
        return unavailable('requestNotificationPermissions');
    },
    async getNotificationPermissions() {
        return unavailable('getNotificationPermissions');
    },
    setLocationProvider(_provider) {
        unavailable('setLocationProvider');
    },
    getSelectedLocationProviderName() {
        return unavailable('getSelectedLocationProviderName');
    },
    hasLocationServicesEnabled() {
        return unavailable('hasLocationServicesEnabled');
    },
    async enableLocationServices() {
        return unavailable('enableLocationServices');
    },
    async getPosition(_options) {
        return unavailable('getPosition');
    },
    watchPosition(_profile) {
        return unavailable('watchPosition');
    },
    async geocode(_address, _options) {
        return unavailable('geocode');
    },
    async reverseGeocode(_coordinates, _options) {
        return unavailable('reverseGeocode');
    },
    watchHeading(_options) {
        return unavailable('watchHeading');
    },
    LocationProvider: NativeLocationProviderWeb,
    PositionWatchHandle: NativePositionWatchHandleWeb,
    HeadingWatchHandle: NativeHeadingWatchHandleWeb,
    LocationUpdatesHandle: NativeLocationUpdatesHandleWeb,
    BackgroundSession: NativeBackgroundSessionWeb,
    GeofencingHandle: NativeGeofencingHandleWeb,
};
export const NativeLocationModuleNext = nativeLocationModuleNextWeb;
export const NativeLocationProvider = NativeLocationModuleNext.LocationProvider;
export const NativePositionWatchHandle = NativeLocationModuleNext.PositionWatchHandle;
export const NativeLocationUpdatesHandle = NativeLocationModuleNext.LocationUpdatesHandle;
export const NativeBackgroundSession = NativeLocationModuleNext.BackgroundSession;
export const NativeGeofencingHandle = NativeLocationModuleNext.GeofencingHandle;
//# sourceMappingURL=NativeLocationModuleNext.web.js.map