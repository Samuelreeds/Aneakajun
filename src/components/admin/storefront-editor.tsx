"use client";

import { useState } from "react";
import { STOREFRONT_GROUPS, storefrontDefault, type StorefrontContent } from "@/lib/storefront";
import { Checkbox, TextArea, TextInput } from "./controls";
import { SectionPreview } from "./section-preview";

/**
 * Per-area controls for the public storefront: show/hide switches and text
 * overrides (English + Khmer). Empty text keeps the built-in wording, which is
 * shown greyed out in each field. Each open area shows a live preview of itself.
 */
export function StorefrontEditor({
  value,
  onChange,
  sectionEnabled,
}: {
  value: StorefrontContent;
  onChange: (next: StorefrontContent) => void;
  /** Whether each homepage section is switched on (from the Sections list). */
  sectionEnabled: Record<string, boolean>;
}) {
  // Previews load only for open areas.
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const setShow = (key: string, on: boolean) => onChange({ ...value, show: { ...value.show, [key]: on } });
  const setText = (key: string, locale: "en" | "km", text: string) =>
    onChange({
      ...value,
      text: { ...value.text, [key]: { ...(value.text[key] ?? { en: "", km: "" }), [locale]: text } },
    });
  const editedCount = (keys: string[]) =>
    keys.filter((k) => value.text[k]?.en.trim() || value.text[k]?.km.trim()).length;

  return (
    <div className="divide-y divide-line border border-line">
      {STOREFRONT_GROUPS.map((g) => {
        const off = g.section ? sectionEnabled[g.section] === false : false;
        const hidden = g.toggles.filter((t) => value.show[t.key] === false).length;
        const edited = editedCount(g.texts.map((t) => t.key));
        return (
          <details
            key={g.id}
            className="group bg-white"
            data-testid={`storefront-${g.id}`}
            onToggle={(e) => {
              const isOpen = e.currentTarget.open;
              setOpen((o) => ({ ...o, [g.id]: isOpen }));
            }}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 hover:bg-canvas [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <span className="block font-semibold text-ink">{g.title}</span>
                {g.description && <span className="block text-xs text-muted">{g.description}</span>}
              </span>
              <span className="flex shrink-0 items-center gap-2 text-xs">
                {off && <span className="border border-ink bg-ink px-2 py-0.5 text-white">Section off</span>}
                {hidden > 0 && <span className="border border-line px-2 py-0.5 text-ink-soft">{hidden} hidden</span>}
                {edited > 0 && <span className="border border-line px-2 py-0.5 text-ink-soft">{edited} edited</span>}
                <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180">
                  ▾
                </span>
              </span>
            </summary>

            <div className="space-y-6 border-t border-line px-4 py-5">
              {off && (
                <p className="border border-ink px-3 py-2 text-sm">
                  This section is switched off in “Sections” above, so none of it shows on the site.
                </p>
              )}

              {g.toggles.length > 0 && (
                <fieldset>
                  <legend className="mb-2 text-xs font-semibold tracking-wider text-muted uppercase">Show</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {g.toggles.map((t) => (
                      <Checkbox
                        key={t.key}
                        label={t.label}
                        checked={value.show[t.key] !== false}
                        onChange={(on) => setShow(t.key, on)}
                      />
                    ))}
                  </div>
                </fieldset>
              )}

              {g.texts.length > 0 && (
                <fieldset className="space-y-4">
                  <legend className="mb-2 text-xs font-semibold tracking-wider text-muted uppercase">
                    Text{" "}
                    <span className="font-normal tracking-normal normal-case">— leave empty to keep the default</span>
                  </legend>
                  {g.texts.map((t) => {
                    const v = value.text[t.key] ?? { en: "", km: "" };
                    const Field = t.multiline ? TextArea : TextInput;
                    const extra = t.multiline ? { rows: 2 } : {};
                    return (
                      <div key={t.key} className="grid gap-3 sm:grid-cols-2">
                        <Field
                          label={t.label}
                          value={v.en}
                          placeholder={storefrontDefault(t.key, "en")}
                          onChange={(x: string) => setText(t.key, "en", x)}
                          {...extra}
                        />
                        <Field
                          label={`${t.label} (Khmer)`}
                          lang="km"
                          value={v.km}
                          placeholder={storefrontDefault(t.key, "km")}
                          onChange={(x: string) => setText(t.key, "km", x)}
                          {...extra}
                        />
                      </div>
                    );
                  })}
                </fieldset>
              )}

              {open[g.id] && (
                <SectionPreview
                  section={g.id}
                  note={off ? "Switched off: visitors won’t see this. The preview shows how it would look." : undefined}
                />
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
}
