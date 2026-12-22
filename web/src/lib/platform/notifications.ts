import { Context, type Effect, Schema } from "effect";

/** The user or the system does not allow notifications. */
export class NotificationsBlocked extends Schema.TaggedError<
  NotificationsBlocked,
  { readonly brand: unique symbol }
>()("NotificationsBlocked", {}) {}

export interface NotificationContent {
  readonly title: string;
  readonly body: string;
}

/** System notifications. */
export class Notifications extends Context.Service<
  Notifications,
  {
    /** Shows a notification, asking for permission first if needed. Call it from a user action. */
    readonly send: (content: NotificationContent) => Effect.Effect<void, NotificationsBlocked>;
  }
>()("web/lib/platform/Notifications") {}
