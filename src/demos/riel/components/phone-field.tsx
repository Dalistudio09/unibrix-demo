import { Input } from "@/demos/riel/components/ui/input";
import { Label } from "@/demos/riel/components/ui/label";
import { copy } from "@/demos/riel/lib/content";
import { formatPhoneMask } from "@/demos/riel/lib/format";

type PhoneFieldProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

export function PhoneField({ value, onChange, error }: PhoneFieldProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="phone">{copy.phone}</Label>
      <Input
        id="phone"
        name="phone"
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        enterKeyHint="next"
        placeholder="+7 (700) 000-00-00"
        value={value}
        onChange={(event) => onChange(formatPhoneMask(event.target.value))}
        aria-invalid={Boolean(error)}
      />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
