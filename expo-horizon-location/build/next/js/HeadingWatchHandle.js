import { NativeLocationModuleNext } from '../native';
export class HeadingWatchHandle {
    nativeHandle;
    constructor(options = {}) {
        this.nativeHandle = NativeLocationModuleNext.watchHeading(options);
    }
    pause() {
        this.nativeHandle.pause();
    }
    resume() {
        return this.nativeHandle.resume();
    }
    withFilter(degrees) {
        this.nativeHandle.withFilter(degrees);
        return this;
    }
    /**
     * Stages whether the watcher uses location to report `trueHeading`. Applied on `restart()`.
     *
     * @return The same handle, for chaining.
     */
    withTrueHeading(enabled) {
        this.nativeHandle.withTrueHeading(enabled);
        return this;
    }
    restart() {
        return this.nativeHandle.restart();
    }
    status() {
        return this.nativeHandle.status();
    }
    dispose() {
        this.nativeHandle.removeAllListeners('headingChanged');
        this.nativeHandle.release();
    }
    addListener(onHeading, onError) {
        return this.nativeHandle.addListener('headingChanged', ({ data, error }) => {
            if (error != null) {
                onError?.(error);
                return;
            }
            if (data != null) {
                onHeading(data);
            }
        });
    }
}
export function watchHeading({ onHeading, onError, ...options }) {
    const handle = new HeadingWatchHandle(options);
    handle.addListener(onHeading, onError);
    return handle;
}
//# sourceMappingURL=HeadingWatchHandle.js.map