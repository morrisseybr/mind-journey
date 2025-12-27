import { describe, expect, it } from "@jest/globals";
import { Value } from "../Value";

class TestValue extends Value<string> {
	static create(value: string): TestValue {
		return new TestValue(value);
	}

	protected validateParams(params: string): void {
		if (!params || params.length === 0) {
			throw new Error("Value cannot be empty");
		}
	}
}

describe("Value", () => {
	it("should create a value object with valid value", () => {
		const value = TestValue.create("test");
		expect(value.value).toBe("test");
	});

	it("should throw error when value is invalid", () => {
		expect(() => TestValue.create("")).toThrow("Value cannot be empty");
	});

	it("should make value immutable", () => {
		const value = TestValue.create("test");
		const valueObj = value as unknown as { value: string };
		expect(() => {
			valueObj.value = "modified";
		}).toThrow();
	});

	it("should return true when comparing equal values", () => {
		const value1 = TestValue.create("test");
		const value2 = TestValue.create("test");
		expect(value1.equals(value2)).toBe(true);
	});

	it("should return false when comparing different values", () => {
		const value1 = TestValue.create("test1");
		const value2 = TestValue.create("test2");
		expect(value1.equals(value2)).toBe(false);
	});

	it("should return false when comparing with different constructor", () => {
		class OtherValue extends Value<string> {
			protected validateParams(): void {
				return;
			}

			static create(value: string): OtherValue {
				return new OtherValue(value);
			}
		}

		const value1 = TestValue.create("test");
		const value2 = OtherValue.create("test");
		expect(value1.equals(value2 as unknown as TestValue)).toBe(false);
	});
});
