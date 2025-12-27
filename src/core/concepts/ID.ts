import { Value } from "./Value";

export class ID extends Value<string> {
	static create(value: string): ID {
		return new ID(value);
	}
	validateParams(params: string): void {
		if (params.length <= 0) {
			throw new Error("Invalid ID");
		}
	}
	toString(): string {
		return this.value;
	}
	equals(other: this): boolean {
		return this.value === other.value;
	}
}
