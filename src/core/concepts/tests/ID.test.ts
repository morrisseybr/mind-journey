import { describe, expect, it } from "@jest/globals";
import { ID } from "../ID";

describe("ID", () => {
	it("should create an ID with valid value", () => {
		const id = ID.create("valid-id-123");
		expect(id.value).toBe("valid-id-123");
	});

	it("should throw error when ID is empty", () => {
		expect(() => ID.create("")).toThrow("Invalid ID");
	});

	it("should convert ID to string", () => {
		const id = ID.create("test-id");
		expect(id.toString()).toBe("test-id");
	});

	it("should return true when comparing equal IDs", () => {
		const id1 = ID.create("same-id");
		const id2 = ID.create("same-id");
		expect(id1.equals(id2)).toBe(true);
	});

	it("should return false when comparing different IDs", () => {
		const id1 = ID.create("id-1");
		const id2 = ID.create("id-2");
		expect(id1.equals(id2)).toBe(false);
	});
});
