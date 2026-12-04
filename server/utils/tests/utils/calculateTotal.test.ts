import { describe, it, expect } from "vitest";
import calculateTotal from "../testFn/calculateTotal.js";

describe("calculateTotal", () => {
	it("should calculate the total price when quantity is negative", () => {
		const result = calculateTotal(10, -2);

		expect(result).toBe(-20);
	});

	it("should return nothing when prize is negative and quantity is zero", () => {
		const result = calculateTotal(-10, 0);

		expect(result).toBe(-0);
	});
});

it("should reject a negative price", () => {
	expect(() => calculateTotal(-10, 2)).toThrow();
});

it("should reject a negative quantity", () => {
	expect(() => calculateTotal(10, -2)).toThrow();
});
