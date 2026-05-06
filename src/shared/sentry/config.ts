import { useEffect } from "react";
import {
  createRoutesFromChildren,
  matchRoutes,
  useLocation,
  useNavigationType,
} from "react-router";

import * as Sentry from "@sentry/react";

import { SENTRY_APPLICATION_KEY } from "./constants";

const DEFAULT_TRACES_SAMPLE_RATE = 0.1;
const DEFAULT_REPLAYS_SESSION_SAMPLE_RATE = 0;
const DEFAULT_REPLAYS_ON_ERROR_SAMPLE_RATE = 1;

const USER_REJECTION_ERROR_CODES = new Set<unknown>([
  4001,
  "4001",
  "ACTION_REJECTED",
  "ERR_USER_REJECTED",
  "USER_REJECTED",
  "USER_REJECTED_REQUEST",
]);

const USER_REJECTION_MESSAGES = [
  /user rejected/i,
  /user denied/i,
  /rejected by user/i,
  /denied by user/i,
  /request rejected/i,
];

const getErrorCode = (value: unknown): unknown => {
  if (!value || typeof value !== "object") return undefined;

  return "code" in value ? value.code : undefined;
};

const getErrorMessage = (value: unknown): string => {
  if (value instanceof Error) return value.message;
  if (typeof value === "string") return value;
  return "";
};

const isUserRejectedRequest = (value: unknown): boolean => {
  const code = getErrorCode(value);
  if (USER_REJECTION_ERROR_CODES.has(code)) return true;

  const message = getErrorMessage(value);
  return USER_REJECTION_MESSAGES.some((pattern) => pattern.test(message));
};

const shouldDropEvent = (
  event: Sentry.ErrorEvent,
  hint: Sentry.EventHint
): boolean => {
  if (isUserRejectedRequest(hint.originalException)) return true;

  const exception = event.exception?.values?.[0];
  return isUserRejectedRequest(exception?.value);
};

export const initSentry = () => {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  const enabled = Boolean(dsn) && import.meta.env.PROD;

  if (!enabled) {
    return;
  }

  Sentry.init({
    dsn,
    enabled,
    environment: import.meta.env.MODE,
    ignoreErrors: [
      /ResizeObserver loop completed with undelivered notifications/i,
      /ResizeObserver loop limit exceeded/i,
    ],
    integrations(defaultIntegrations) {
      const integrations = defaultIntegrations.filter(
        (integration) => integration.name !== "Breadcrumbs"
      );

      return [
        ...integrations,
        Sentry.breadcrumbsIntegration({
          console: false,
          dom: true,
          fetch: true,
          history: true,
          sentry: true,
          xhr: true,
        }),
        Sentry.reactRouterV7BrowserTracingIntegration({
          createRoutesFromChildren,
          matchRoutes,
          useEffect,
          useLocation,
          useNavigationType,
        }),
        Sentry.replayIntegration({
          blockAllMedia: true,
          maskAllText: true,
        }),
        Sentry.thirdPartyErrorFilterIntegration({
          behaviour: "drop-error-if-exclusively-contains-third-party-frames",
          filterKeys: [SENTRY_APPLICATION_KEY],
        }),
      ];
    },
    beforeSend(event, hint) {
      if (shouldDropEvent(event, hint)) {
        return null;
      }

      return event;
    },
    denyUrls: [
      /^browser-extension:\/\//i,
      /^chrome:\/\//i,
      /^chrome-extension:\/\//i,
      /^moz-extension:\/\//i,
      /^safari-extension:\/\//i,
    ],
    replaysOnErrorSampleRate: DEFAULT_REPLAYS_ON_ERROR_SAMPLE_RATE,
    replaysSessionSampleRate: DEFAULT_REPLAYS_SESSION_SAMPLE_RATE,
    sendDefaultPii: false,
    tracesSampleRate: DEFAULT_TRACES_SAMPLE_RATE,
    tracePropagationTargets: [window.location.origin, /^\/(?!\/)/],
  });
};
