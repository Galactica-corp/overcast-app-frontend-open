import type { SeverityLevel } from "@sentry/react";

import * as Sentry from "@sentry/react";

type SentryTagValue = boolean | null | number | string | undefined;

interface CaptureAppExceptionOptions {
  contexts?: Record<string, Record<string, unknown>>;
  extra?: Record<string, unknown>;
  fingerprint?: string[];
  level?: SeverityLevel;
  tags?: Record<string, SentryTagValue>;
}

const toError = (error: unknown): Error => {
  if (error instanceof Error) return error;

  const message = typeof error === "string" ? error : "Non-error exception";
  return new Error(message, { cause: error });
};

export const captureAppException = (
  error: unknown,
  options: CaptureAppExceptionOptions = {}
) => {
  return Sentry.withScope((scope) => {
    scope.setTag("handled", true);

    Object.entries(options.tags ?? {}).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        scope.setTag(key, value);
      }
    });

    Object.entries(options.extra ?? {}).forEach(([key, value]) => {
      scope.setExtra(key, value);
    });

    Object.entries(options.contexts ?? {}).forEach(([key, value]) => {
      scope.setContext(key, value);
    });

    if (options.fingerprint) {
      scope.setFingerprint(options.fingerprint);
    }

    if (options.level) {
      scope.setLevel(options.level);
    }

    return Sentry.captureException(toError(error));
  });
};
