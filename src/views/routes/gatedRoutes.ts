import { AppRoutes } from "lib";
import type { FeatureFlagKey } from "lib";

import type { FeatureUnavailableModule } from "../FeatureUnavailable/types";
import type { routeComponents } from "./constants";

export interface GatedRoute {
  path: string;
  page: keyof typeof routeComponents;
  flag: FeatureFlagKey;
  module: FeatureUnavailableModule;
}

/** Routes under the main layout that can be switched off by a feature flag. */
export const gatedRoutes: GatedRoute[] = [
  {
    path: AppRoutes.PeriodLog,
    page: "PeriodLog",
    flag: "periodLogEnabled",
    module: "periodLog",
  },
  {
    path: AppRoutes.PeriodLogById,
    page: "PeriodLog",
    flag: "periodLogEnabled",
    module: "periodLog",
  },
  {
    path: AppRoutes.DailyLogByDate,
    page: "DailyLog",
    flag: "dailyLogEnabled",
    module: "dailyLog",
  },
  {
    path: AppRoutes.History,
    page: "History",
    flag: "historyEnabled",
    module: "history",
  },
  {
    path: AppRoutes.Profile,
    page: "Profile",
    flag: "profileEnabled",
    module: "profile",
  },
  {
    path: AppRoutes.About,
    page: "About",
    flag: "aboutEnabled",
    module: "about",
  },
  {
    path: AppRoutes.CookiesPolicy,
    page: "CookiesPolicy",
    flag: "cookiesPolicyEnabled",
    module: "cookiesPolicy",
  },
  {
    path: AppRoutes.TermsAndConditions,
    page: "TermsAndConditions",
    flag: "termsAndConditionsEnabled",
    module: "termsAndConditions",
  },
  {
    path: AppRoutes.PrivacyPolicy,
    page: "PrivacyPolicy",
    flag: "privacyPolicyEnabled",
    module: "privacyPolicy",
  },
];
