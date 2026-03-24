export class InvariantError extends Error {
  override name = "InvariantError";

  constructor(message?: string) {
    super(message ?? "Invariant violation");
  }
}

export function invariant(
  condition: unknown,
  message?: string,
): asserts condition {
  if (!condition) throw new InvariantError(message);
}
