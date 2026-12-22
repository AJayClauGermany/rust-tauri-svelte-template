import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
} from "@tauri-apps/plugin-notification";
import { Effect, Layer } from "effect";

import { type NotificationContent, Notifications, NotificationsBlocked } from "../notifications.ts";

export const TauriNotifications = Layer.succeed(Notifications, {
  send: Effect.fn("TauriNotifications.send")(function* ({ title, body }: NotificationContent) {
    const isAllowed = yield* Effect.promise(
      async () => (await isPermissionGranted()) || (await requestPermission()) === "granted",
    );
    if (!isAllowed) {
      return yield* new NotificationsBlocked();
    }
    sendNotification({ title, body });
  }),
});
