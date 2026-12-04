import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/demos/relax/components/app-shell";
import { Button } from "@/demos/relax/components/ui/button";
import { Input } from "@/demos/relax/components/ui/input";
import { Label } from "@/demos/relax/components/ui/label";
import { Textarea } from "@/demos/relax/components/ui/textarea";
import {
  ANSWER_LABEL,
  INTAKE_QUESTIONS,
  type Answer,
} from "@/demos/relax/lib/catalog";
import { evaluateIntakeFn, getService } from "@/demos/relax/lib/studio";
import { useDraft } from "@/demos/relax/store/draft";
import { haptic } from "@/demos/relax/lib/telegram";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/relax/intake/$id")({
  loader: ({ params }) => getService({ data: { id: params.id } }),
  component: IntakePage,
});

function IntakePage() {
  const service = Route.useLoaderData();
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const draft = useDraft((s) => s.draft);
  const setDraft = useDraft((s) => s.setDraft);
  const patchDraft = useDraft((s) => s.patchDraft);

  const [answers, setAnswers] = useState<Record<string, Answer>>(
    draft?.serviceId === id ? draft.answers : {},
  );
  const [comment, setComment] = useState(
    draft?.serviceId === id ? draft.intakeComment : "",
  );
  const [allergyDetail, setAllergyDetail] = useState(
    draft?.serviceId === id ? (draft.allergyDetail ?? "") : "",
  );
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (!service || !service.active) {
    return (
      <AppShell title="Опрос" backTo="/relax/services">
        <p className="text-muted">Эта услуга сейчас недоступна.</p>
      </AppShell>
    );
  }

  const allergy = answers.allergy;
  const complete =
    INTAKE_QUESTIONS.every((q) => answers[q.id]) &&
    (allergy === "yes" || allergy === "no") &&
    (allergy !== "yes" || allergyDetail.trim().length > 0);

  return (
    <AppShell title="Самочувствие" backTo={`/relax/service/${id}`}>
      <h1 className="font-display text-3xl font-medium tracking-tight">Короткий опрос</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Ответы Да / Нет / Не уверен. Нужны мастеру, не для диагноза.
      </p>

      <div className="mt-6 flex flex-col gap-6">
        {INTAKE_QUESTIONS.map((q) => (
          <fieldset key={q.id}>
            <legend className="mb-3 text-base leading-snug text-fg">{q.text}</legend>
            <div className="grid grid-cols-3 gap-2">
              {(["yes", "no", "unsure"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={answers[q.id] === value}
                  onClick={() => {
                    haptic("light");
                    setAnswers((prev) => ({ ...prev, [q.id]: value }));
                  }}
                  className={cn(
                    "choice btn-press h-11 rounded-xl text-sm font-medium",
                  )}
                >
                  {ANSWER_LABEL[value]}
                </button>
              ))}
            </div>
          </fieldset>
        ))}

        <fieldset>
          <legend className="mb-3 text-base leading-snug text-fg">
            Есть ли аллергия на масла, ароматы, мёд или другие компоненты?
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {(["no", "yes"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={allergy === value}
                onClick={() => {
                  haptic("light");
                  setAnswers((prev) => ({ ...prev, allergy: value }));
                  if (value === "no") setAllergyDetail("");
                }}
                className={cn(
                  "choice btn-press h-11 rounded-xl text-sm font-medium",
                )}
              >
                {ANSWER_LABEL[value]}
              </button>
            ))}
          </div>
          {allergy === "yes" ? (
            <div className="mt-3 space-y-2">
              <Label htmlFor="allergy-detail">Укажите, на что именно</Label>
              <Input
                id="allergy-detail"
                value={allergyDetail}
                onChange={(e) => setAllergyDetail(e.target.value)}
                maxLength={200}
                required
              />
            </div>
          ) : null}
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="intake-comment">Есть ли комментарий своими словами?</Label>
          <Textarea
            id="intake-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Необязательно"
            maxLength={1000}
          />
        </div>
      </div>

      <p className="mt-6 text-xs leading-relaxed text-subtle">
        Это не диагноз. Ответы нужны мастеру, чтобы понять, можно ли делать выбранный
        массаж.
      </p>

      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}

      <div className="mt-6">
        <Button
          disabled={!complete || pending}
          onClick={async () => {
            setError("");
            setPending(true);
            try {
              const result = await evaluateIntakeFn({
                data: {
                  serviceId: service.id,
                  answers,
                  intakeComment: comment,
                  allergyDetail,
                },
              });
              const variant =
                draft?.serviceId === service.id
                  ? {
                      durationMin: draft.durationMin,
                      price: draft.price,
                    }
                  : service.variants[0];
              setDraft({
                serviceId: service.id,
                serviceName: service.name,
                durationMin: variant.durationMin,
                price: variant.price,
                answers,
                intakeComment: comment,
                allergyDetail,
                admission: result.admission,
              });
              haptic(result.admission === "red" ? "warning" : "success");
              navigate({ to: "/relax/book/$id", params: { id: service.id } });
            } catch (err) {
              setError(err instanceof Error ? err.message : "Не получилось проверить ответы.");
              haptic("error");
            } finally {
              setPending(false);
              patchDraft({ answers, intakeComment: comment, allergyDetail });
            }
          }}
        >
          {pending ? "Проверяем…" : "Продолжить"}
        </Button>
      </div>
    </AppShell>
  );
}
