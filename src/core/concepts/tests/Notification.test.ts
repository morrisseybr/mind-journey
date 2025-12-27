import { describe, expect, it } from "@jest/globals";
import { Notification } from "../Notification";

class TestNotification extends Notification<{ test: string }> {
	static create(test: string): TestNotification {
		return new TestNotification({ test });
	}
}

describe("Notification", () => {
	it("should create a notification with payload", () => {
		const notification = TestNotification.create("test-value");
		expect(notification.value.test).toBe("test-value");
	});

	it("should set occurredAt timestamp when created", () => {
		const before = new Date();
		const notification = TestNotification.create("test");
		const after = new Date();

		expect(notification.occurredAt).toBeInstanceOf(Date);
		expect(notification.occurredAt.getTime()).toBeGreaterThanOrEqual(
			before.getTime(),
		);
		expect(notification.occurredAt.getTime()).toBeLessThanOrEqual(
			after.getTime(),
		);
	});

	it("should inherit from Value", () => {
		const notification1 = TestNotification.create("test");
		const notification2 = TestNotification.create("test");
		expect(notification1.equals(notification2)).toBe(true);
	});

	it("should have immutable value", () => {
		const notification = TestNotification.create("test");
		const valueObj = notification as unknown as { value: { test: string } };
		expect(() => {
			valueObj.value.test = "modified";
		}).toThrow();
	});
});
