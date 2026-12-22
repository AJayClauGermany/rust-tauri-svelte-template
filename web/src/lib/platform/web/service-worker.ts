import { Effect, Layer } from "effect";

/** Makes the built web app installable and usable offline. The desktop app has no use for it. */
export const ServiceWorker = Layer.effectDiscard(
  Effect.sync(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/service-worker.js").catch((error: unknown) => {
        // The app works without it, for example in private windows that forbid service workers.
        console.warn("Offline support is unavailable", error);
      });
    }
  }),
);
