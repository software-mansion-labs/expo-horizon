package expo.modules.location.next

import android.content.Context
import android.location.LocationManager
import android.os.Build
import androidx.core.location.LocationManagerCompat
import expo.modules.interfaces.permissions.Permissions
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.location.QuestFeatureUnavailableException
import expo.modules.location.next.geocoding.Address
import expo.modules.location.next.geocoding.GeocodeOptions
import expo.modules.location.next.geocoding.ReverseGeocodeOptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.sharedobjects.SharedRef
import expo.modules.location.next.locationForegroundService.BackgroundSessionOptions
import expo.modules.location.next.locationForegroundService.BackgroundSessionState
import expo.modules.location.next.locationForegroundService.LocationForegroundService
import expo.modules.location.next.locationForegroundService.ServicePromotionFailedException
import expo.modules.location.next.locationForegroundService.ServicePromotionResult
import expo.modules.location.next.locationForegroundService.ServicePromotionTimedOutException
import expo.modules.location.next.locationForegroundService.SessionState
import expo.modules.location.next.locationProviders.AndroidLocationProvider
import expo.modules.location.next.locationProviders.EnableLocationServicesResult
import expo.modules.location.next.locationProviders.FallbackLocationProvider
import expo.modules.location.next.locationProviders.LocationProvider
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CompletableDeferred
import expo.modules.kotlin.records.Record
import expo.modules.location.next.locationProviders.UpdatesSource
import java.lang.ref.WeakReference
import kotlin.time.Duration
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.withTimeoutOrNull
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

private const val MISSING_NOTIFICATION_PERMISSION_WARNING =
  "[expo-location] Starting the location foreground service without the `android.permission.POST_NOTIFICATIONS` " +
    "permission. The service runs and location updates are not throttled, but its notification " +
    "does not appear in the notification drawer."

class LocationModuleNext : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val permissionsManager: Permissions
    get() = appContext.permissions ?: throw NoPermissionsModuleException()

  val watchSessions: MutableList<WeakReference<PausableWatchSession<*, *>>> = mutableListOf()
  val androidLocationProviderInstance: SharedRef<LocationProvider> by lazy {
    SharedRef(AndroidLocationProvider(context, appContext.jsLogger))
  }
  lateinit var currentLocationProvider: LocationProvider

  lateinit var locationManager: LocationManager

  @Volatile
  private var locationServicesPrompt: CompletableDeferred<Boolean>? = null

  @Volatile
  var isForegrounded = false

  private fun shouldWatchersRun() = isForegrounded || LocationForegroundService.isBackgroundLocationUnthrottled()

  private fun updateWatchSessions() = synchronized(watchSessions) {
    watchSessions.removeIf { it.get() == null }
    val areUpdatesAllowed = shouldWatchersRun()
    for (session in watchSessions) {
      session.get()?.setUpdatesAllowed(areUpdatesAllowed)
    }
  }

  private fun <Parameters, Data : Record> registerWatch(parameters: Parameters, source: UpdatesSource<Parameters, Data>): PausableWatchSession<Parameters, Data> = synchronized(watchSessions) {
    val pausableSession = PausableWatchSession(parameters, source, shouldWatchersRun())
    watchSessions.add(WeakReference(pausableSession))
    return@synchronized pausableSession
  }

  override fun definition() = ModuleDefinition {
    Name("LocationModuleNext")

    OnCreate {
      currentLocationProvider = androidLocationProviderInstance.ref
      locationManager = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
      modulesStarted.incrementAndGet()
    }

    // Permissions
    AsyncFunction("requestForegroundPermissions") Coroutine { options: RequestPermissionsOptions? ->
      permissionsManager.requestForegroundPermissions(options)
      return@Coroutine permissionsManager.getLocationPermissions(background = false)
    }

    AsyncFunction("getForegroundPermissions") Coroutine { ->
      return@Coroutine permissionsManager.getLocationPermissions(background = false)
    }

    AsyncFunction("requestBackgroundPermissions") Coroutine { _: RequestPermissionsOptions? ->
      return@Coroutine unsupportedBackgroundPermissions()
    }

    AsyncFunction("getBackgroundPermissions") Coroutine { ->
      return@Coroutine unsupportedBackgroundPermissions()
    }

    AsyncFunction("geocode").Coroutine<List<Address>, String, GeocodeOptions?> { _, _ ->
      throw QuestFeatureUnavailableException("Geocoding is not supported in the Quest build variant.")
    }

    AsyncFunction("reverseGeocode").Coroutine<List<Address>, Coordinates, ReverseGeocodeOptions?> { _, _ ->
      throw QuestFeatureUnavailableException("Reverse geocoding is not supported in the Quest build variant.")
    }

    AsyncFunction("requestNotificationPermissions") Coroutine { ->
      permissionsManager.requestNotificationPermissions()
      return@Coroutine permissionsManager.getNotificationPermissions(context)
    }

    AsyncFunction("getNotificationPermissions") Coroutine { ->
      return@Coroutine permissionsManager.getNotificationPermissions(context)
    }

    // Location providers
    Function("setLocationProvider") { locationProvider: SharedRef<LocationProvider> ->
      currentLocationProvider = locationProvider.ref
    }

    Function("getSelectedLocationProviderName") {
      currentLocationProvider.name
    }

    Class("LocationProvider") {
      StaticFunction("Gms") { ->
        throw QuestFeatureUnavailableException()
      }
      StaticFunction("Android") { ->
        androidLocationProviderInstance
      }
      StaticFunction("Fallback") { providers: List<SharedRef<LocationProvider>> ->
        SharedRef(FallbackLocationProvider(providers.map { it.ref }))
      }
    }

    AsyncFunction("getPosition") Coroutine { options: GetPositionOptions? ->
      permissionsManager.ensureForegroundPermissions()
      val providerOptions = (options ?: GetPositionOptions()).toProviderOptions()
      return@Coroutine currentLocationProvider.getPosition(providerOptions).getOrNull("getPosition")
    }

    Function("watchPosition") { profile: LocationProfile? ->
      permissionsManager.ensureForegroundPermissions()
      val parameters = (profile ?: LocationProfile.DEFAULT).watchParameters()
      return@Function PositionWatchHandle(registerWatch(parameters, currentLocationProvider.watchPosition().getOrThrow("watchPosition")))
    }

    Function<Unit, Map<String, Any?>?>("watchHeading") { _: Map<String, Any?>? ->
      throw QuestFeatureUnavailableException("Heading sensors are unavailable to 2D apps on Meta Quest.")
    }

    Class("HeadingWatchHandle") {
      Constructor {
        throw QuestFeatureUnavailableException("Heading watches are unavailable on Meta Quest.")
      }
    }

    Class("GeofencingHandle") {
      Constructor { _: String ->
        throw QuestFeatureUnavailableException("Geofencing requires background location and Google Play services, unavailable on Meta Quest.")
      }
    }

    Function("hasLocationServicesEnabled") { ->
      hasLocationServicesEnabled()
    }

    Class("LocationUpdatesHandle") {
      Constructor { _: String, _: LocationProfile? ->
        throw QuestFeatureUnavailableException("Background location updates are not supported on Meta Quest devices.")
      }
    }

    AsyncFunction("enableLocationServices") Coroutine { ->
      if (hasLocationServicesEnabled()) {
        return@Coroutine true
      }
      locationServicesPrompt?.let {
        return@Coroutine it.await()
      }

      val promptResult = CompletableDeferred<Boolean>()
      locationServicesPrompt = promptResult
      try {
        val enableServicesResult = currentLocationProvider
          .enableLocationServices(appContext.throwingActivity)
          .getOrThrow("enableLocationServices")

        when (enableServicesResult) {
          is EnableLocationServicesResult.Disabled -> promptResult.complete(false)
          is EnableLocationServicesResult.Enabled -> promptResult.complete(true)
          is EnableLocationServicesResult.ResolutionPending -> {}
        }

        return@Coroutine promptResult.await()
      } catch (cause: Throwable) {
        promptResult.completeExceptionally(cause)
        throw cause
      } finally {
        locationServicesPrompt = null
      }
    }

    OnActivityResult { _, payload ->
      if (payload.requestCode == SETTINGS_REQUEST_CODE) {
        locationServicesPrompt?.complete(hasLocationServicesEnabled())
      }
    }

    Class("BackgroundSession") {
      StaticAsyncFunction("ensureStarted") Coroutine { backgroundSessionOptions: BackgroundSessionOptions? ->
        if (!LocationForegroundService.isForegroundServiceRequired) {
          return@Coroutine
        }
        permissionsManager.ensureForegroundServicePermissions()
        if (!permissionsManager.hasNotificationPermission()) {
          appContext.jsLogger?.warn(MISSING_NOTIFICATION_PERMISSION_WARNING)
        }

        val requested = backgroundSessionOptions
        val options = if (requested != null) {
          BackgroundSessionOptions.persist(context, requested)
          requested
        } else {
          BackgroundSessionOptions.readPersisted(context)
            ?: BackgroundSessionOptions().also { BackgroundSessionOptions.persist(context, it) }
        }

        val sessionState = LocationForegroundService.startOrUpdate(context, options, updateOnly = !isForegrounded)
        if (sessionState !is SessionState.Starting) {
          return@Coroutine
        }

        when (val result = withTimeoutOrNull(4.seconds) { sessionState.promotion.await() }) {
          is ServicePromotionResult.Failed ->
            throw result.cause as? CodedException ?: ServicePromotionFailedException(result.cause)
          ServicePromotionResult.Promoted -> {}
          null -> throw ServicePromotionTimedOutException()
        }
      }

      StaticAsyncFunction("stop") Coroutine { ->
        val currentState = LocationForegroundService.state
        if (currentState is SessionState.Starting) {
          withTimeoutOrNull(4.seconds) { currentState.promotion.await() }
        }
        LocationForegroundService.stop(context)
      }

      StaticFunction("status") {
        LocationForegroundService.status()
      }
    }

    Class(PositionWatchHandle::class) {
      Constructor {
        throw WatchHandleCreationException("PositionWatchHandle")
      }

      Events(POSITION_CHANGED)

      Function("pause") { handle: PositionWatchHandle ->
        handle.session.pause()
      }

      Function("resume") { handle: PositionWatchHandle ->
        return@Function handle.session.resume()
      }

      Function("withProfile") { handle: PositionWatchHandle, profile: LocationProfile ->
        handle.session.stage { profile.watchParameters() }
        handle
      }

      Function("withInterval") { handle: PositionWatchHandle, interval: Duration ->
        if (interval < Duration.ZERO || interval == Duration.INFINITE) {
          throw InvalidWatchIntervalException(interval)
        }
        handle.session.stage { it.copy(interval = interval) }
        handle
      }

      Function("restart") { handle: PositionWatchHandle ->
        return@Function handle.session.restart()
      }

      Function("status") { handle: PositionWatchHandle ->
        handle.session.status(isForegrounded)
      }
    }

    OnDestroy {
      modulesStarted.decrementAndGet()
      pollForegroundServiceJob?.cancel()
      synchronized(watchSessions) {
        for (session in watchSessions) {
          session.get()?.release()
        }
      }
    }

    OnActivityEntersForeground {
      isForegrounded = true
      updateWatchSessions()

      appContext.backgroundCoroutineScope.launch {
        try {
          BackgroundSessionOptions.readPersisted(context)?.let {
            permissionsManager.ensureForegroundServicePermissions()
            val sessionState = LocationForegroundService.startOrUpdate(context, it, updateOnly = !isForegrounded)
            if (sessionState is SessionState.Starting) {
              sessionState.promotion.await()
              updateWatchSessions()
            }
          }
        } catch (e: CancellationException) {
          throw e
        } catch (e: Exception) {
          appContext.jsLogger?.warn("[expo-location] Could not restart the background session after entering the foreground", e)
        }
      }
    }

    OnActivityEntersBackground {
      isForegrounded = false
      updateWatchSessions()
      startPollingForegroundService()
    }
  }

  private var pollForegroundServiceJob: Job? = null

  // Poll the foreground service so that if it promotes or dies we can update the watch sessions.
  private fun startPollingForegroundService() {
    if (pollForegroundServiceJob != null || Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
      return
    }
    pollForegroundServiceJob = appContext.mainQueue.launch {
      var previousAreUpdatesAllowed: Boolean? = null
      while (isActive) {
        val areUpdatesAllowed = shouldWatchersRun()

        if (areUpdatesAllowed != previousAreUpdatesAllowed) {
          updateWatchSessions()
        }

        if (LocationForegroundService.status().state == BackgroundSessionState.NOT_RUNNING || isForegrounded) {
          pollForegroundServiceJob = null
          return@launch
        }

        previousAreUpdatesAllowed = areUpdatesAllowed
        delay(1.seconds)
      }
    }
  }

  private fun unsupportedBackgroundPermissions(): LocationPermissionResponse =
    throw QuestFeatureUnavailableException()

  private fun hasLocationServicesEnabled(): Boolean {
    return LocationManagerCompat.isLocationEnabled(locationManager)
  }

  companion object {
    @Volatile var modulesStarted = AtomicInteger(0)
  }
}
