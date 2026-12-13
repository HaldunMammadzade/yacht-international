"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, Download, FileCheck2, MessageCircle, Printer } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button, Emblem, Field, LinkButton, Modal, TelegramIcon, cx, inputClass, isEmail } from "@/components/ui";
import { useContact } from "@/components/providers/CatalogProvider";
import { submitInquiry } from "@/lib/inquiries";
import type { Configuration, Quote } from "@/lib/data";
import { buildOffer, createOfferMeta, downloadOffer, offerWhatsappMessage, type Client, type OfferMeta, type OfferRow } from "./offer";

export function OfferModal({
  open,
  onClose,
  config,
  quote,
}: {
  open: boolean;
  onClose: () => void;
  config: Configuration;
  quote: Quote;
}) {
  const { t, lang } = useLang();
  const contact = useContact();
  const [client, setClient] = useState<Client>({ name: "", email: "", contact: "" });
  const [meta, setMeta] = useState<OfferMeta | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!client.name.trim() || !client.email.trim() || !client.contact.trim()) {
      setError(t.offer.required);
      return;
    }
    if (!isEmail(client.email)) {
      setError(t.offer.invalidEmail);
      return;
    }
    setError(null);
    const offerMeta = createOfferMeta();
    setMeta(offerMeta);
    // Fire-and-forget: the visitor always gets their offer, even if the lead cannot be stored.
    void submitInquiry({
      source: "configurator",
      name: client.name,
      email: client.email,
      phone: client.contact,
      yacht: `${quote.model.code} ${quote.model.name}`,
      total: quote.landed,
      summary: {
        reference: offerMeta.reference,
        language: lang,
        configuration: config,
        vessel: quote.vessel,
        freight: quote.freight,
        logistics: quote.logistics,
        euEquivalent: quote.euEquivalent,
        saving: quote.saving,
        port: quote.port.id,
      },
    }).catch(() => undefined);
  };

  const doc = meta ? buildOffer(quote, client, meta, t, lang, contact.display) : null;
  const offerMsg = doc ? offerWhatsappMessage(doc, t.offer.waIntro, t.offer.waClient) : "";

  return (
    <Modal open={open} onClose={onClose} title={doc ? t.offer.sheetTitle : t.offer.title} size={doc ? "xl" : "md"}>
      {!doc ? (
        <form onSubmit={submit} className="space-y-5 p-6 sm:p-8" noValidate>
          <div className="flex items-start gap-4 rounded-2xl border border-gold/20 bg-gold/[0.04] p-5">
            <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <div>
              <p className="text-sm leading-relaxed text-alabaster/75">{t.offer.subtitle}</p>
              <p className="mt-2 font-serif text-sm tracking-[0.06em] text-champagne">
                {quote.model.code} {quote.model.name}
              </p>
            </div>
          </div>
          <Field label={t.offer.name}>
            <input
              className={inputClass}
              value={client.name}
              onChange={(e) => setClient({ ...client, name: e.target.value })}
              autoComplete="name"
              required
            />
          </Field>
          <Field label={t.offer.email}>
            <input
              type="email"
              className={inputClass}
              value={client.email}
              onChange={(e) => setClient({ ...client, email: e.target.value })}
              autoComplete="email"
              dir="ltr"
              required
            />
          </Field>
          <Field label={t.offer.contact}>
            <input
              className={inputClass}
              value={client.contact}
              onChange={(e) => setClient({ ...client, contact: e.target.value })}
              placeholder={t.offer.contactPlaceholder}
              autoComplete="tel"
              required
            />
          </Field>
          {error && (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full">
            {t.offer.submit}
          </Button>
          <p className="text-center text-xs text-alabaster/40">{t.offer.privacy}</p>
        </form>
      ) : (
        <div className="p-4 sm:p-8">
          <div
            id="offer-sheet"
            dir={doc.dir}
            className="mx-auto max-w-3xl rounded-lg border-t-4 border-gold bg-[#fbf8f1] px-6 py-8 text-[#0b1220] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] sm:px-12 sm:py-12"
          >
            <header className="flex flex-wrap items-end justify-between gap-6 border-b border-gold pb-6">
              <div className="flex items-center gap-3" dir="ltr">
                <Emblem className="h-11 w-11" />
                <div>
                  <div className="font-serif text-lg tracking-[0.26em]">YACHT INTERNATIONAL</div>
                  <div className="mt-1 text-[9px] tracking-[0.45em] text-gold-deep">BESPOKE MARITIME BROKERAGE</div>
                </div>
              </div>
              <div className="text-end">
                <div className="font-serif text-base tracking-[0.12em]">{doc.title}</div>
                <div className="mt-1 text-[10px] font-semibold tracking-[0.3em] text-gold-deep uppercase">{doc.indicative}</div>
              </div>
            </header>

            <div className="mt-5 flex flex-wrap gap-x-10 gap-y-3 text-xs text-[#4a5468]">
              {doc.meta.map((m) => (
                <div key={m.label}>
                  {m.label}
                  <div className="mt-0.5 text-[13px] font-semibold text-[#0b1220]">{m.value}</div>
                </div>
              ))}
            </div>

            <SheetSection title={doc.headings.client} rows={doc.client} />
            <SheetSection title={doc.headings.vessel} rows={doc.vessel} />
            <SheetSection title={doc.headings.pricing} rows={doc.pricing} />
            <SheetSection title={doc.headings.delivery} rows={doc.delivery} />

            <p className="mt-8 text-[11px] leading-relaxed text-[#5b6478]">{doc.terms}</p>

            <footer className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-[#ebe4d2] pt-5 text-xs">
              <div>
                {doc.headings.consultant}
                <div className="font-serif text-xl tracking-[0.1em]">{doc.consultant.name}</div>
                <div className="text-[#4a5468]">{doc.consultant.role}</div>
              </div>
              <div dir="ltr" className="space-y-0.5 text-end font-semibold">
                <div>WhatsApp {doc.consultant.phone}</div>
                <div>Telegram {doc.consultant.phone}</div>
              </div>
            </footer>
          </div>

          <div className="no-print mx-auto mt-6 flex max-w-3xl flex-col gap-3">
            <LinkButton href={contact.whatsapp(offerMsg)} className="w-full py-4">
              <MessageCircle className="h-4 w-4" />
              {t.offer.sendWhatsapp} <span dir="ltr">({contact.display})</span>
            </LinkButton>
            <LinkButton href={contact.telegram(offerMsg)} variant="ghost" className="w-full py-4">
              <TelegramIcon className="h-4 w-4" />
              {t.offer.sendTelegram} <span dir="ltr">({contact.display})</span>
            </LinkButton>
            <div className="grid gap-3 sm:grid-cols-3">
              <Button variant="glass" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                {t.offer.print}
              </Button>
              <Button variant="glass" onClick={() => downloadOffer(doc)}>
                <Download className="h-4 w-4" />
                {t.offer.download}
              </Button>
              <Button variant="glass" onClick={() => setMeta(null)}>
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                {t.offer.back}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

function SheetSection({ title, rows }: { title: string; rows: OfferRow[] }) {
  return (
    <section className="mt-8">
      <h4 className="font-serif text-[11px] tracking-[0.3em] text-gold-deep uppercase">{title}</h4>
      <table className="mt-2 w-full border-collapse text-[13px]">
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.label}
              className={cx(
                "border-b border-[#ebe4d2]",
                r.emphasis === "subtotal" && "border-t border-t-[#c9b77a] font-bold",
                r.emphasis === "total" && "border-y-2 border-gold font-serif text-base",
                r.emphasis === "saving" && "font-bold text-gold-deep",
              )}
            >
              <td className={cx("py-2.5 align-top", r.emphasis === "total" && "py-3.5")}>{r.label}</td>
              <td className={cx("py-2.5 ps-6 text-end align-top font-semibold", r.emphasis === "total" && "py-3.5")}>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
