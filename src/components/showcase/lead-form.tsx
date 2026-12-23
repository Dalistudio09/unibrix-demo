import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/showcase/button";
import {
  budgets,
  contacts,
  getNiche,
  lead,
  projectTypeForNiche,
  projectTypes,
} from "@/content/site";

export function LeadForm({ nicheId }: { nicheId?: string }) {
  const preset = nicheId ? getNiche(nicheId) : undefined;
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [projectType, setProjectType] = useState(preset ? projectTypeForNiche(preset.id) : "");
  const [budget, setBudget] = useState("");
  const [comment, setComment] = useState(
    preset ? `${preset.title}. ${preset.line}` : "",
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = lead.errors.name;
    if (contact.trim().length < 3) next.contact = lead.errors.contact;
    if (!projectType) next.project = lead.errors.project;
    if (!budget) next.budget = lead.errors.budget;
    setErrors(next);
    setSubmitError("");
    if (Object.keys(next).length) return;

    setPending(true);
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          demo: preset?.id ?? "unibrix",
          text: [
            "Новая заявка из Unibrix Mini App",
            `Имя: ${name.trim()}`,
            `Контакт: ${contact.trim()}`,
            `Тип: ${projectType}`,
            `Бюджет: ${budget}`,
            preset ? `Демо: ${preset.title}` : null,
            `Комментарий: ${comment.trim() || "—"}`,
          ]
            .filter(Boolean)
            .join("\n"),
        }),
      });
      const payload = (await response.json().catch(() => ({ ok: false }))) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || lead.fail);
      }
      setDone(true);
    } catch (error) {
      setSubmitError(error instanceof Error && error.message ? error.message : lead.fail);
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="rise-in rounded-2xl border border-line bg-paper-elevated p-6" role="status">
        <div className="flex size-12 items-center justify-center rounded-md bg-brand-soft text-success">
          <Check className="size-6" />
        </div>
        <h1 className="font-display mt-5 text-2xl font-bold tracking-tight">{lead.success}</h1>
        <Button className="mt-6" variant="outline" asChild>
          <Link to="/">На главную</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div>
        <h1 className="font-display text-2xl font-bold leading-tight tracking-tight">{lead.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{lead.body}</p>
      </div>
      {preset ? (
        <div className="rounded-xl border border-[#6B5B00] bg-brand-soft px-3.5 py-3 text-sm">
          <p className="font-medium text-fg">Вы смотрели демо</p>
          <p className="mt-0.5 text-muted">
            {preset.title} · {preset.line}
          </p>
        </div>
      ) : null}
      <Field label={lead.fields.name.label} id="name" error={errors.name}>
        <input
          id="name"
          autoComplete="name"
          placeholder={lead.fields.name.placeholder}
          value={name}
          disabled={pending}
          onChange={(event) => {
            setName(event.target.value);
            setErrors((prev) => ({ ...prev, name: "" }));
          }}
          className="field"
        />
      </Field>
      <Field label={lead.fields.contact.label} id="contact" error={errors.contact}>
        <input
          id="contact"
          autoComplete="tel"
          placeholder={lead.fields.contact.placeholder}
          value={contact}
          disabled={pending}
          onChange={(event) => {
            setContact(event.target.value);
            setErrors((prev) => ({ ...prev, contact: "" }));
          }}
          className="field"
        />
      </Field>
      <Field label={lead.fields.project.label} id="project" error={errors.project}>
        <select
          id="project"
          value={projectType}
          disabled={pending}
          onChange={(event) => {
            setProjectType(event.target.value);
            setErrors((prev) => ({ ...prev, project: "" }));
          }}
          className="field"
        >
          <option value="">Выберите</option>
          {projectTypes.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </Field>
      <Field label={lead.fields.budget.label} id="budget" error={errors.budget}>
        <select
          id="budget"
          value={budget}
          disabled={pending}
          onChange={(event) => {
            setBudget(event.target.value);
            setErrors((prev) => ({ ...prev, budget: "" }));
          }}
          className="field"
        >
          <option value="">Выберите</option>
          {budgets.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </Field>
      <Field label={lead.fields.comment.label} id="comment">
        <textarea
          id="comment"
          placeholder={lead.fields.comment.placeholder}
          value={comment}
          disabled={pending}
          onChange={(event) => setComment(event.target.value)}
          className="field min-h-28 resize-none py-3"
        />
      </Field>
      {submitError ? (
        <p className="text-sm text-danger" role="alert">
          {submitError}{" "}
          <a className="underline" href={contacts.telegram.href} target="_blank" rel="noreferrer">
            {contacts.telegram.text}
          </a>
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? lead.sending : lead.submit}
      </Button>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-fg">
        {label}
      </label>
      {children}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
