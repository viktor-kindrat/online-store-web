import type { Metadata } from 'next';
import {
  PRIVACY_POLICY_INTRO,
  PRIVACY_POLICY_SECTIONS,
  PRIVACY_POLICY_UPDATED_AT,
  type PolicySection,
} from '@/features/legal/privacy-policy-content';

export const metadata: Metadata = {
  title: 'Політика конфіденційності',
  description: 'Які дані збирає M&H, навіщо та з ким ними ділиться.',
};

function PolicySectionBlock({ section }: { section: PolicySection }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-xl font-semibold tracking-tight">{section.title}</h2>
      {section.paragraphs?.map((paragraph) => (
        <p key={paragraph} className="leading-relaxed text-muted">
          {paragraph}
        </p>
      ))}
      {section.items ? (
        <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-muted marker:text-border">
          {section.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {section.contactEmail ? (
        <p className="leading-relaxed text-muted">
          Запити щодо ваших даних надсилайте на{' '}
          <a
            href={`mailto:${section.contactEmail}`}
            className="font-medium text-foreground underline underline-offset-2"
          >
            {section.contactEmail}
          </a>
          .
        </p>
      ) : null}
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Політика конфіденційності
        </h1>
        <p className="text-sm text-muted">Оновлено {PRIVACY_POLICY_UPDATED_AT}</p>
        <p className="leading-relaxed">{PRIVACY_POLICY_INTRO}</p>
      </header>
      {PRIVACY_POLICY_SECTIONS.map((section) => (
        <PolicySectionBlock key={section.title} section={section} />
      ))}
    </article>
  );
}
