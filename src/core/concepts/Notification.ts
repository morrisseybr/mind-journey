import { Value } from "./Value";

export type NotificationStatic<TPayload, TInstance> = new (
	payload: TPayload,
) => TInstance;

export abstract class Notification<T> extends Value<T> {
	public readonly occurredAt: Date;

	constructor(value: T) {
		super(value);
		this.occurredAt = new Date();
	}

	protected validateParams(): void {
		return;
	}
}
