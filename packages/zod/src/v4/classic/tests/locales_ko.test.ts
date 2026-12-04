import { afterAll, expect, test } from "vitest";
import * as z from "zod/v4";

z.config(z.locales.ko());
afterAll(() => {
  z.config(z.locales.en());
});

const message = (schema: z.ZodType, input: unknown) => schema.safeParse(input).error!.issues[0].message;

test("ko names types in Korean and picks the subject particle after them", () => {
  expect(message(z.string(), 1)).toBe("잘못된 입력: 예상 타입은 문자열, 받은 타입은 숫자입니다");
  expect(message(z.string().max(3), "abcd")).toBe("문자열이 너무 깁니다: 3자 이하여야 합니다");
  expect(message(z.array(z.number()).min(2), [1])).toBe("배열이 너무 짧습니다: 2개 이상이어야 합니다");
  expect(message(z.number().max(3), 4)).toBe("숫자가 너무 큽니다: 3 이하여야 합니다");
  expect(message(z.number().gt(3), 3)).toBe("숫자가 너무 작습니다: 3 초과여야 합니다");
  expect(message(z.bigint().lt(3n), 3n)).toBe("BigInt이(가) 너무 큽니다: 3 미만이어야 합니다");
  expect(message(z.date().max(new Date(0)), new Date(1))).toMatch(/^날짜가 너무 늦습니다: /);
});

test("ko lists options with commas and attaches the ending to a single value", () => {
  expect(message(z.enum(["a", "b", "c"]), "d")).toBe('잘못된 옵션: "a", "b", "c" 중 하나여야 합니다');
  expect(message(z.literal("a"), "b")).toBe('잘못된 입력: "a" 값이어야 합니다');
});
