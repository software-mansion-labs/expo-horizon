import type { EventSubscription } from 'expo';
import type { Heading, HeadingWatchError, HeadingWatchOptions, HeadingWatchStatus, WatchHeadingParams } from '../types';
export declare class HeadingWatchHandle {
    private readonly nativeHandle;
    constructor(options?: HeadingWatchOptions);
    pause(): void;
    resume(): boolean;
    withFilter(degrees: number): this;
    /**
     * Stages whether the watcher uses location to report `trueHeading`. Applied on `restart()`.
     *
     * @return The same handle, for chaining.
     */
    withTrueHeading(enabled: boolean): this;
    restart(): boolean;
    status(): HeadingWatchStatus;
    dispose(): void;
    addListener(onHeading: (heading: Heading) => void, onError?: (error: HeadingWatchError) => void): EventSubscription;
}
export declare function watchHeading({ onHeading, onError, ...options }: WatchHeadingParams): HeadingWatchHandle;
//# sourceMappingURL=HeadingWatchHandle.d.ts.map