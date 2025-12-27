import { beforeEach, describe, expect, it } from "@jest/globals";
import { Entity } from "../Entity";
import { ID } from "../ID";
import { Notification } from "../Notification";

class TestEntityID extends ID {}
class TestNotification extends Notification<{ test: string }> {
	static create(test: string): TestNotification {
		return new TestNotification({ test });
	}
}

interface TestModel {
	name: string;
	value: number;
}

class TestEntity extends Entity<TestEntityID, TestModel> {
	static create(id: TestEntityID, model: TestModel): TestEntity {
		return new TestEntity(id, model);
	}

	// Expor método protected para testes
	public addNotificationForTest(notification: Notification<unknown>): void {
		// Usar call para chamar o método protected
		(
			Entity.prototype as unknown as {
				addNotification: (n: Notification<unknown>) => void;
			}
		).addNotification.call(this, notification);
	}
}

describe("Entity", () => {
	let entityId: TestEntityID;
	let entityModel: TestModel;
	let entity: TestEntity;

	beforeEach(() => {
		entityId = TestEntityID.create("test-id-123");
		entityModel = { name: "Test Entity", value: 42 };
		entity = TestEntity.create(entityId, entityModel);
	});

	it("should create an entity with id and model", () => {
		expect(entity.id).toBe(entityId);
		expect(entity.model).toEqual(entityModel);
	});

	it("should return id correctly", () => {
		expect(entity.id.value).toBe("test-id-123");
	});

	it("should return model correctly", () => {
		expect(entity.model.name).toBe("Test Entity");
		expect(entity.model.value).toBe(42);
	});

	it("should return true when comparing equal entities", () => {
		const entity1 = TestEntity.create(entityId, entityModel);
		const entity2 = TestEntity.create(entityId, entityModel);
		expect(entity1.equals(entity2)).toBe(true);
	});

	it("should return false when comparing entities with different IDs", () => {
		const entity1 = TestEntity.create(entityId, entityModel);
		const entity2 = TestEntity.create(
			TestEntityID.create("different-id"),
			entityModel,
		);
		expect(entity1.equals(entity2)).toBe(false);
	});

	it("should have empty notifications array initially", () => {
		expect(entity.notifications).toEqual([]);
	});

	it("should add notification to notifications array", () => {
		const notification = TestNotification.create("test");
		entity.addNotificationForTest(notification);

		expect(entity.notifications).toHaveLength(1);
		expect(entity.notifications[0]).toBe(notification);
	});

	it("should add multiple notifications", () => {
		const notification1 = TestNotification.create("test1");
		const notification2 = TestNotification.create("test2");

		entity.addNotificationForTest(notification1);
		entity.addNotificationForTest(notification2);

		expect(entity.notifications).toHaveLength(2);
		expect(entity.notifications[0]).toBe(notification1);
		expect(entity.notifications[1]).toBe(notification2);
	});

	it("should clear notifications", () => {
		entity.addNotificationForTest(TestNotification.create("test1"));
		entity.addNotificationForTest(TestNotification.create("test2"));

		expect(entity.notifications).toHaveLength(2);

		entity.clearNotifications();

		expect(entity.notifications).toHaveLength(0);
	});

	it("should return notifications array", () => {
		const notification = TestNotification.create("test");
		entity.addNotificationForTest(notification);

		const notifications = entity.notifications;
		expect(notifications).toHaveLength(1);
		expect(notifications[0]).toBe(notification);
	});
});
