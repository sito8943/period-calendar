import { type ComponentType, useCallback } from "react";
import { Link, useLocation, useNavigate, type To } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { QueryClient } from "@tanstack/react-query";

// @sito/dashboard-app
import {
  ConfigProvider,
  ManagerProvider,
  NotificationProvider,
  ThemeProvider,
} from "@sito/dashboard-app";
import { TranslationProvider } from "@sito/dashboard";
import type { BaseLinkPropsType } from "@sito/dashboard-app";

import type { BasicProviderPropTypes } from "./types";
import { periodCalendarManager } from "../lib/api";
import { THEME_COLOR_META, THEME_STORAGE_KEY } from "../lib/themeMode";
import { FeatureFlagsProvider } from "./FeatureFlags";
import { PeriodCalendarAuthProvider } from "./PeriodCalendarAuthProvider";
import { ConsentProvider } from "./Consent";
import { FeatureUsageProvider } from "./FeatureUsage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      refetchOnWindowFocus: false,
    },
  },
});

export const PeriodCalendarProvider = ({
  children,
}: BasicProviderPropTypes) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const navigateFn = useCallback(
    (route: string | number) => navigate(route as To),
    [navigate],
  );

  return (
    <ThemeProvider
      storageKey={THEME_STORAGE_KEY}
      themeColors={THEME_COLOR_META}
    >
      <ConfigProvider
        navigate={navigateFn}
        location={location}
        linkComponent={Link as ComponentType<BaseLinkPropsType>}
      >
        <ManagerProvider
          manager={periodCalendarManager}
          queryClient={queryClient}
        >
          <PeriodCalendarAuthProvider>
            <TranslationProvider t={t} language={i18n.language}>
              <FeatureFlagsProvider>
                <ConsentProvider>
                  <FeatureUsageProvider>
                    <NotificationProvider>{children}</NotificationProvider>
                  </FeatureUsageProvider>
                </ConsentProvider>
              </FeatureFlagsProvider>
            </TranslationProvider>
          </PeriodCalendarAuthProvider>
        </ManagerProvider>
      </ConfigProvider>
    </ThemeProvider>
  );
};
