/**
 * Catalogue sent to sito-feature-usage: every user action of Period Calendar,
 * so the ones nobody uses show up. Dotted slugs. Actions only: there are no
 * page views. Only these names are ever sent, never dates, ids or anything
 * the user logs. Each slug is tracked with `track("...")` where the action
 * succeeds (a test checks the catalogue against those calls).
 */
export const PERIOD_CALENDAR_FEATURES = [
  "period.create",
  "period.update",
  "period.delete",
  "daily_log.create",
  "daily_log.update",
  "daily_log.delete",
  "calendar.change_month",
  "calendar.select_day",
  "calendar.day_log_period",
  "calendar.day_log_daily",
  "home.log_period",
  "home.log_today",
  "prediction_card.dismiss",
  "history.open_period",
  "profile.save",
  "settings.theme_change",
  "onboarding.select_theme",
  "onboarding.skip",
  "onboarding.sign_in",
  "onboarding.start_as_guest",
  "auth.sign_in",
  "auth.sign_up",
  "auth.forgot_password",
  "auth.update_password",
  "auth.sign_out",
  "pwa.update_apply",
  "pwa.update_dismiss",
] as const;
