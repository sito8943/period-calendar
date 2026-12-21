import { Trans, useTranslation } from "react-i18next";

import {
  LegalPage,
  LegalSection,
  richTextComponents,
  type LegalContentSectionType,
} from "@sito/dashboard-app";

import type { InfoPageProps } from "./types";

export function InfoPage({ namespace, values, children }: InfoPageProps) {
  const { t } = useTranslation();

  const sections = t(`_pages:${namespace}.sections`, {
    returnObjects: true,
  }) as LegalContentSectionType[];

  return (
    <LegalPage
      title={t(`_pages:${namespace}.title`)}
      intro={
        <Trans
          i18nKey={`_pages:${namespace}.body`}
          components={richTextComponents}
        />
      }
    >
      <section className="legal-section-spaced">
        {sections.map((section, index) => (
          <LegalSection key={index} title={section.title}>
            <Trans
              i18nKey={`_pages:${namespace}.sections.${index}.body`}
              values={values}
              components={richTextComponents}
            />
          </LegalSection>
        ))}
      </section>
      {children}
    </LegalPage>
  );
}
