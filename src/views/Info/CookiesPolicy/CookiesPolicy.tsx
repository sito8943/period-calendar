import { useTranslation } from "react-i18next";

import { Button } from "@sito/dashboard-app";

import { AppRoutes } from "lib";

// providers
import { useConsent } from "providers";

import { InfoPage } from "../InfoPage";

export function CookiesPolicy() {
  const { t } = useTranslation();
  const { openBanner } = useConsent();

  return (
    <InfoPage
      namespace="cookiesPolicy"
      values={{
        privacyPolicyHref: AppRoutes.PrivacyPolicy,
        cookiesPolicyHref: AppRoutes.CookiesPolicy,
      }}
    >
      <div className="legal-section-spaced">
        <Button
          type="button"
          variant="outlined"
          color="primary"
          onClick={openBanner}
        >
          {t("_pages:cookieBanner.change")}
        </Button>
      </div>
    </InfoPage>
  );
}
