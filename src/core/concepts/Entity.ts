import type { ID } from "./ID";
import type { Notification } from "./Notification";

export abstract class Entity<EntityID extends ID, EntityModel = unknown> {
	readonly #id: EntityID;
	#model: EntityModel;
	#notifications: Notification<unknown>[] = [];

	protected constructor(id: EntityID, model: EntityModel) {
		this.#id = id;
		this.#model = model;
	}

	get id() {
		return this.#id;
	}

	get model() {
		return this.#model;
	}

	protected set model(model: EntityModel) {
		this.#model = model;
	}

	equals(entity: Entity<EntityID, EntityModel>) {
		return entity.id.equals(this.#id);
	}

	get notifications() {
		return this.#notifications;
	}

	// Quando um evento de domínio ocorre, ele é adicionado à lista de notificações do agregado.
	protected addNotification(domainEvent: Notification<unknown>) {
		this.#notifications.push(domainEvent);
	}

	clearNotifications() {
		this.#notifications = [];
	}
}
