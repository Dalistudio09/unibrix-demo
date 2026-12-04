import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/showcase/button";
import { getNiche, nicheOptions, site } from "@/content/site";

export function LeadForm({ nicheId }: { nicheId?: string }) {
  const preset = nicheId ? getNiche(nicheId) : undefined;
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [niche, setNiche] = useState(preset?.id ?? "");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();
    if (trimmedName.length < 2) {
      setError("Напишите, как к вам обращаться");
      return;
    }
    if (trimmedContact.length < 3) {
      setError("Укажите Telegram или телефон");
      return;
    }
    if (!niche) {
      setError("Выберите нишу");
      return;
    }
    setPending(true);
    setError("");
    const label = nicheOptions.find((item) => item.value === niche)?.label ?? niche;
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          demo: niche === "other" ? "unibrix" : niche,
          text: [
            `Имя: ${trimmedName}`,
            `Контакт: ${trimmedContact}`,
            `Ниша: ${label}`,
            `Комментарий: ${comment.trim() || "—"}`,
          ].join("\n"),
        }),
      });
      if (!response.ok) throw new Error("lead failed");
      setDone(true);
    } catch {
      setError("Не удалось отправить заявку. Попробуйте ещё раз.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="rise-in rounded-xl bg-surface p-6 text-center shadow-card">
        <CheckCircle2 className="mx-auto size-12 text-success" strokeWidth={1.75} />
        <h1 className="font-display mt-4 text-2xl font-semibold tracking-tight">
          {site.lead.successTitle}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted">{site.lead.successText}</p>
        <Button className="mt-6" variant="outline" asChild>
          <Link to="/">На главную</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <h1 className="font-display text-2xl font-semibold leading-tight tracking-tight">
        {site.lead.title}
      </h1>
      {preset ? (
        <div className="rounded-lg bg-tint px-3.5 py-3 text-sm">
          <p className="font-medium text-fg">Вы смотрели демо</p>
          <p className="mt-0.5 text-muted">
            {preset.title} · {preset.line}
          </p>
        </div>
      ) : null}
      <Field label="Имя" id="name">
        <input
          id="name"
          autoComplete="name"
          placeholder="Анна"
          value={name}
          disabled={pending}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
          className="field"
        />
      </Field>
      <Field label="Telegram или телефон" id="contact">
        <input
          id="contact"
          autoComplete="tel"
          placeholder="@anna или +7…"
          value={contact}
          disabled={pending}
          onChange={(event) => {
            setContact(event.target.value);
            setError("");
          }}
          className="field"
        />
      </Field>
      <Field label="Ниша" id="niche">
        <select
          id="niche"
          value={niche}
          disabled={pending}
          onChange={(event) => {
            setNiche(event.target.value);
            setError("");
          }}
          className="field"
        >
          <option value="">Выберите нишу</option>
          {nicheOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Комментарий · необязательно" id="comment">
        <textarea
          id="comment"
          placeholder="Коротко о задаче"
          value={comment}
          disabled={pending}
          onChange={(event) => setComment(event.target.value)}
          className="field min-h-28 resize-none py-3"
        />
      </Field>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" className="h-16 text-lg" disabled={pending}>
        {pending ? "Отправляем…" : site.lead.submit}
      </Button>
    </form>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-fg">
        {label}
      </label>
      {children}
    </div>
  );
}
