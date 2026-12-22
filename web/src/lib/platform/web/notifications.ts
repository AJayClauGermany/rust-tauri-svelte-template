import { Effect, Layer } from "effect";

import { type NotificationContent, Notifications, NotificationsBlocked } from "../notifications.ts";

const requestPermission = Effect.promise(async () => {
  if (!("Notification" in globalThis)) {
    return "denied";
  }
  if (Notification.permission === "default") {
    await Notification.requestPermission();
  }
  return Notification.permission;
});

export const WebNotifications = Layer.succeed(Notifications, {
  send: Effect.fn("WebNotifications.send")(function* ({ title, body }: NotificationContent) {
    if ((yield* requestPermission) !== "granted") {
      return yield* new NotificationsBlocked();
    }
    yield* Effect.promise(async () => {
      // Mobile browsers only allow notifications that come from a service worker.
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration?.active) {
        await registration.showNotification(title, { body });
      } else {
        // oxlint-disable-next-line no-new -- creating it is what shows it
        new Notification(title, { body });
      }
    });
  }),
});
