import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

// @sito/dashboard-app
import { Button, useNotification } from "@sito/dashboard-app";
import { SelectInput, State, TextInput } from "@sito/dashboard";

// hooks
import {
  useCanGoBack,
  useEscapeBack,
  useProfileSettings,
  useUpdateProfileSettings,
} from "hooks";

// providers
import { useTrackFeature } from "providers";

// components
import { PageHeader } from "components";
import { AppearanceSettings, PrivacySettings } from "./components";

// lib
import {
  PROFILE_PARTNER_NAME_MAX_LENGTH,
  PROFILE_NAME_MAX_LENGTH,
} from "./constants";
import type { ProfileFormType } from "./types";
import {
  getErrorMessage,
  getPartnerNameLabel,
  getLanguageOptions,
  getThemeOptions,
  mapThemeValue,
  normalizeProfileLanguage,
  validatePartnerName,
  validateProfileName,
} from "./utils";

// lib
import {
  getAppliedPeriodTheme,
  getStoredPeriodTheme,
  getThemedLanguage,
  setPeriodTheme,
} from "lib";

export function Profile() {
  const { t, i18n } = useTranslation();
  const { showSuccessNotification, showErrorNotification } = useNotification();

  const navigate = useNavigate();
  const canGoBack = useCanGoBack();

  useEscapeBack(canGoBack ? () => navigate(-1) : undefined);

  const profileQuery = useProfileSettings();
  const updateProfile = useUpdateProfileSettings();
  const track = useTrackFeature();

  const { control, formState, handleSubmit, reset } = useForm<ProfileFormType>({
    defaultValues: {
      name: "",
      partnerName: "",
      language: normalizeProfileLanguage(
        i18n.resolvedLanguage ?? i18n.language,
      ),
      theme: getStoredPeriodTheme(),
    },
  });

  useEffect(() => {
    if (!profileQuery.data) return;
    const hasPersistedProfileSettings = Boolean(profileQuery.data.updatedAt);

    const fallbackLanguage = normalizeProfileLanguage(
      i18n.resolvedLanguage ?? i18n.language,
    );
    const profileLanguage = hasPersistedProfileSettings
      ? normalizeProfileLanguage(profileQuery.data.language)
      : fallbackLanguage;
    const profileTheme = hasPersistedProfileSettings
      ? profileQuery.data.theme
      : getStoredPeriodTheme();
    const themedLanguage = getThemedLanguage(profileLanguage, profileTheme);

    if (getAppliedPeriodTheme() !== profileTheme) {
      setPeriodTheme(profileTheme);
    }
    if (i18n.language !== themedLanguage) {
      void i18n.changeLanguage(themedLanguage);
    }

    reset({
      name: profileQuery.data.name ?? "",
      partnerName: profileQuery.data.partnerName ?? "",
      language: profileLanguage,
      theme: profileTheme,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i18n.language, i18n.resolvedLanguage, profileQuery.data, reset]);

  const languageOptions = useMemo(() => getLanguageOptions(t), [t]);
  const themeOptions = useMemo(() => getThemeOptions(t), [t]);

  const currentName = useWatch({ control, name: "name" }) ?? "";
  const currentPartnerName = useWatch({ control, name: "partnerName" }) ?? "";
  const currentTheme =
    useWatch({ control, name: "theme" }) ?? getStoredPeriodTheme();
  const normalizedName = currentName.trim();
  const normalizedPartnerName = currentPartnerName.trim();
  const isPartnerNameTooLong =
    normalizedPartnerName.length > PROFILE_PARTNER_NAME_MAX_LENGTH;
  const formDisabled = profileQuery.isLoading || updateProfile.isPending;
  const saveDisabled =
    formDisabled ||
    !formState.isDirty ||
    !normalizedName.length ||
    normalizedName.length > PROFILE_NAME_MAX_LENGTH ||
    isPartnerNameTooLong;

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      name: values.name.trim(),
      partnerName: values.partnerName.trim(),
      language: normalizeProfileLanguage(values.language),
      theme: values.theme,
    };

    try {
      await updateProfile.mutateAsync(payload);

      setPeriodTheme(values.theme);
      const themedLanguage = getThemedLanguage(payload.language, values.theme);
      if (i18n.language !== themedLanguage) {
        await i18n.changeLanguage(themedLanguage);
      }

      reset({ ...payload, theme: values.theme });
      track("profile.save");
      showSuccessNotification({
        message: t("_pages:profile.messages.updated"),
      });
    } catch (error) {
      showErrorNotification({
        message: getErrorMessage(
          error,
          t("_pages:profile.messages.updateError"),
        ),
      });
    }
  });

  return (
    <main className="page-content">
      <PageHeader
        title={t("_pages:profile.title")}
        onBack={canGoBack ? () => navigate(-1) : undefined}
      />

      <div className="profile-card">
        <form
          className="profile-form form-motion-stagger"
          onSubmit={(event) => {
            event.preventDefault();
            void onSubmit(event);
          }}
        >
          <section id="personal" className="form-section-spacious">
            <div className="form-section-header">
              <h3 className="form-section-title">
                {t("_pages:profile.sections.personal")}
              </h3>
            </div>

            <Controller
              control={control}
              name="name"
              disabled={formDisabled}
              rules={{
                validate: (value: string) => validateProfileName(value, t),
              }}
              render={({ field, fieldState }) => (
                <TextInput
                  id="profile-name"
                  required
                  maxLength={PROFILE_NAME_MAX_LENGTH}
                  label={t("_pages:profile.labels.name")}
                  value={field.value ?? ""}
                  helperText={
                    typeof fieldState.error?.message === "string"
                      ? fieldState.error.message
                      : ""
                  }
                  state={fieldState.error ? State.error : State.default}
                  disabled={formDisabled}
                  onBlur={field.onBlur}
                  onChange={(event) =>
                    field.onChange((event.target as HTMLInputElement).value)
                  }
                />
              )}
            />

            <Controller
              control={control}
              name="partnerName"
              disabled={formDisabled}
              rules={{
                validate: (value: string) => validatePartnerName(value, t),
              }}
              render={({ field, fieldState }) => (
                <TextInput
                  id="profile-partner-name"
                  maxLength={PROFILE_PARTNER_NAME_MAX_LENGTH}
                  label={getPartnerNameLabel(currentTheme, t)}
                  value={field.value ?? ""}
                  helperText={
                    typeof fieldState.error?.message === "string"
                      ? fieldState.error.message
                      : ""
                  }
                  state={fieldState.error ? State.error : State.default}
                  disabled={formDisabled}
                  onBlur={field.onBlur}
                  onChange={(event) =>
                    field.onChange((event.target as HTMLInputElement).value)
                  }
                />
              )}
            />

            <Controller
              control={control}
              name="theme"
              disabled={formDisabled}
              render={({ field }) => (
                <SelectInput
                  id="profile-theme"
                  required
                  label={t("_pages:profile.labels.theme")}
                  options={themeOptions}
                  value={field.value}
                  disabled={formDisabled}
                  onBlur={field.onBlur}
                  onChange={(event) =>
                    field.onChange(
                      mapThemeValue((event.target as HTMLSelectElement).value),
                    )
                  }
                />
              )}
            />
            <p className="helper-text">{t("_pages:profile.helper.theme")}</p>

            <Controller
              control={control}
              name="language"
              disabled={formDisabled}
              render={({ field }) => (
                <SelectInput
                  id="profile-language"
                  required
                  label={t("_pages:profile.labels.language")}
                  options={languageOptions}
                  value={normalizeProfileLanguage(field.value)}
                  disabled={formDisabled}
                  onBlur={field.onBlur}
                  onChange={(event) =>
                    field.onChange(
                      normalizeProfileLanguage(
                        (event.target as HTMLSelectElement).value,
                      ),
                    )
                  }
                />
              )}
            />
            <p className="helper-text">{t("_pages:profile.helper.language")}</p>
          </section>

          <div className="form-submit-row">
            <Button
              type="submit"
              variant="submit"
              color="primary"
              className="responsive-full-button"
              disabled={saveDisabled}
            >
              {t("_pages:profile.actions.save")}
            </Button>
          </div>
        </form>
      </div>

      <AppearanceSettings />
      <PrivacySettings />
    </main>
  );
}
