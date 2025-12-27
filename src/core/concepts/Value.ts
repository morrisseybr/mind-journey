export abstract class Value<T> {
	readonly #value: T;
	protected constructor(value: T) {
		this.validateParams(value);
		this.#value = Object.freeze(value);
	}
	get value(): T {
		return this.#value;
	}
	equals(other: typeof this): boolean {
		if (this.constructor !== other.constructor) {
			return false;
		}
		return this.isEqual(this.value, other.value);
	}
	protected isEqual(value: T, other: T): boolean {
		return JSON.stringify(value) === JSON.stringify(other);
	}
	protected abstract validateParams(params: T): void;
}
