import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter, Outlet } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const enabled = { value: true };

vi.mock("lib", async () => ({
  AppRoutes: (await import("../lib/routes")).AppRoutes,
}));

vi.mock("providers", () => ({
  useFeatureFlags: () => ({ isFeatureEnabled: () => enabled.value }),
}));

vi.mock("../layouts", () => ({
  Auth: () => (
    <div data-layout="auth">
      <Outlet />
    </div>
  ),
  View: () => (
    <div data-layout="view">
      <Outlet />
    </div>
  ),
}));

vi.mock("../views/routes", () => {
  const names = [
    "SignIn",
    "SignUp",
    "SignUpConfirmation",
    "UpdatePassword",
    "ConfirmEmailSuccess",
    "ConfirmEmailError",
    "ForgotPassword",
    "SignOut",
    "Home",
    "PeriodLog",
    "DailyLog",
    "History",
    "Profile",
    "About",
    "CookiesPolicy",
    "TermsAndConditions",
    "PrivacyPolicy",
    "NotFound",
  ];
  const routeComponents: Record<
    string,
    (props: { module?: string }) => ReactElement
  > = {};
  names.forEach((name) => {
    routeComponents[name] = () => <span data-page={name} />;
  });
  routeComponents.FeatureUnavailable = ({ module }: { module?: string }) => (
    <span data-unavailable={module} />
  );
  return { routeComponents };
});

import { Routes } from "../Routes";

const render = (path: string) =>
  renderToString(
    <MemoryRouter initialEntries={[path]}>
      <Routes />
    </MemoryRouter>,
  );

// [url, expected page, layout, module flag when the feature is gated]
const cases: Array<[string, string, string | null, string | null]> = [
  ["/auth/sign-in", "SignIn", "auth", null],
  ["/auth/sign-up", "SignUp", "auth", null],
  ["/auth/sign-up-confirmation", "SignUpConfirmation", "auth", null],
  ["/auth/forgot-password", "ForgotPassword", "auth", null],
  ["/auth/update-password", "UpdatePassword", "auth", null],
  ["/auth/confirm-email-success", "ConfirmEmailSuccess", "auth", null],
  ["/auth/confirm-email-error", "ConfirmEmailError", "auth", null],
  ["/auth/nope", "NotFound", "auth", null],
  ["/sign-out", "SignOut", null, null],
  ["/", "Home", "view", null],
  ["/log", "PeriodLog", "view", "periodLog"],
  ["/log/abc", "PeriodLog", "view", "periodLog"],
  ["/daily-log/2026-01-01", "DailyLog", "view", "dailyLog"],
  ["/history", "History", "view", "history"],
  ["/profile", "Profile", "view", "profile"],
  ["/about-us", "About", "view", "about"],
  ["/cookies-policy", "CookiesPolicy", "view", "cookiesPolicy"],
  ["/terms-and-conditions", "TermsAndConditions", "view", "termsAndConditions"],
  ["/privacy-policy", "PrivacyPolicy", "view", "privacyPolicy"],
  ["/unknown", "NotFound", "view", null],
];

describe("Routes", () => {
  beforeEach(() => {
    enabled.value = true;
  });

  it.each(cases)("%s renders %s", (url, page, layout) => {
    const html = render(url);
    expect(html).toContain(`data-page="${page}"`);
    if (layout) expect(html).toContain(`data-layout="${layout}"`);
    else expect(html).not.toContain("data-layout");
  });

  it.each(cases.filter(([, , , module]) => module))(
    "%s shows the unavailable page when the feature is off",
    (url, page, _layout, module) => {
      enabled.value = false;
      const html = render(url);
      expect(html).toContain(`data-unavailable="${module}"`);
      expect(html).not.toContain(`data-page="${page}"`);
    },
  );
});
