import type { Notification } from "@/core/concepts/Notification";
import type { UnitOfWork } from "@/core/services/UnitOfWork";

export abstract class NotificationHandler<N extends Notification<unknown>> {
	abstract readonly notificationName: string;
	abstract handle(notification: N, unitOfWork: UnitOfWork): Promise<void>;
}
