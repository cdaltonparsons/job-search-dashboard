/**
 * Exhaustiveness check for `switch` statements over a union.
 *
 * Put `default: return assertNever(value)` at the end of a switch. If every
 * member of the union has a `case`, TypeScript has narrowed `value` to `never`
 * by the time it reaches `default`, and this compiles. Add a new member to the
 * union and forget a case, and `value` is no longer `never`, so the call is a
 * compile error that points at the switch you forgot to update.
 *
 * At runtime it only throws if bad data slipped past the types.
 */
export function assertNever(value: never): never {
  throw new Error(`Unhandled value: ${JSON.stringify(value)}`)
}
