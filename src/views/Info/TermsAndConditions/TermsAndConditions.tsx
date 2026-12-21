import { AppRoutes } from "lib";

import { InfoPage } from "../InfoPage";

export function TermsAndConditions() {
  return (
    <InfoPage
      namespace="termsAndConditions"
      values={{
        privacyPolicyHref: AppRoutes.PrivacyPolicy,
        cookiesPolicyHref: AppRoutes.CookiesPolicy,
      }}
    />
  );
}
