import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ChoiceGroup } from "@/demos/riel/components/choice-group";
import { PhoneField } from "@/demos/riel/components/phone-field";
import { Button } from "@/demos/riel/components/ui/button";
import { Input } from "@/demos/riel/components/ui/input";
import { Label } from "@/demos/riel/components/ui/label";
import { Textarea } from "@/demos/riel/components/ui/textarea";
import {
  copy,
  dailyDurations,
  longDurations,
  pets as petLabels,
  propertyTypes,
  rooms,
  stays,
} from "@/demos/riel/lib/content";
import { formatPhoneMask, isValidKzPhone, phoneToE164 } from "@/demos/riel/lib/format";
import { submitLead } from "@/demos/riel/lib/leads.functions";
import type { Listing } from "@/demos/riel/lib/listings";
import { hapticTap } from "@/demos/riel/lib/telegram";
import type { PropertyType, StayKind } from "@/demos/riel/lib/types";
import { PROPERTY_TYPES, ROOM_OPTIONS } from "@/demos/riel/lib/types";
import { useTelegramSession } from "./telegram-provider";

const typeOptions = PROPERTY_TYPES.map((id) => ({
  id,
  label: propertyTypes[id],
}));
const roomOptions = ROOM_OPTIONS.map((id) => ({
  id,
  label: rooms[id],
}));
const petOptions = [
  { id: "yes", label: petLabels.yes },
  { id: "no", label: petLabels.no },
];
const legalOptions = [
  { id: "yes", label: "Да" },
  { id: "no", label: "Нет" },
];

type LeadFormProps = {
  stay: StayKind;
  type?: PropertyType;
  listing?: Listing;
  mode?: "want" | "match";
  defaults?: {
    district?: string;
    budget?: string;
    checkIn?: string;
  };
};

export function LeadForm({
  stay,
  type,
  listing,
  mode = "match",
  defaults,
}: LeadFormProps) {
  const navigate = useNavigate();
  const { initData, user } = useTelegramSession();

  const [propertyType, setPropertyType] = useState<PropertyType>(
    listing?.type ?? type ?? "apartment",
  );
  const [room, setRoom] = useState(listing?.rooms ?? "2");
  const [district, setDistrict] = useState(
    listing?.district ?? defaults?.district ?? "",
  );
  const [budget, setBudget] = useState(
    listing?.priceNote ?? defaults?.budget ?? "",
  );
  const [checkIn, setCheckIn] = useState(defaults?.checkIn ?? "");
  const [duration, setDuration] = useState(stay === "daily" ? "1-3" : "6m");
  const [guests, setGuests] = useState("2");
  const [pet, setPet] = useState("no");
  const [officePeople, setOfficePeople] = useState("");
  const [legal, setLegal] = useState("no");
  const [name, setName] = useState(user?.first_name ?? "");
  const [phone, setPhone] = useState(formatPhoneMask("+7"));
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const durations = stay === "daily" ? dailyDurations : longDurations;
  const office = propertyType === "office";

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setNameError(copy.errorName);
      document.getElementById("name")?.scrollIntoView({ block: "center" });
      return;
    }
    setNameError("");
    if (!isValidKzPhone(phone)) {
      setPhoneError(copy.errorPhone);
      document.getElementById("phone")?.scrollIntoView({ block: "center" });
      return;
    }
    setPhoneError("");
    if (!checkIn || !duration || !guests || !pet) {
      toast.error(copy.errorRequired);
      return;
    }
    if (office && (!officePeople.trim() || !legal)) {
      toast.error(copy.errorRequired);
      return;
    }

    setBusy(true);
    hapticTap();
    try {
      await submitLead({
        data: {
          stay,
          propertyType,
          rooms: office ? "" : room,
          budget: budget.trim() || (listing ? listing.priceNote : ""),
          district: district.trim(),
          checkIn,
          duration,
          guests: guests.trim(),
          pets: pet,
          officePeople: office ? officePeople.trim() : "",
          legalAddress: office ? legal : "",
          name: trimmedName,
          phone: phoneToE164(phone),
          comment: comment.trim(),
          listingId: mode === "want" ? (listing?.id ?? "") : "",
          initData,
        },
      });
      await navigate({ to: "/riel/thanks", search: { stay } });
    } catch {
      toast.error(copy.errorGeneric);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-7 pb-28">
      <section className="grid gap-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted">
            {mode === "want" ? copy.wantThis : copy.matchMe}
          </p>
          <h1 className="mt-1 font-display text-4xl font-medium leading-none text-sand">
            {stays[stay].label}
          </h1>
          {listing && mode === "want" ? (
            <p className="mt-2 text-sm text-sand-2">
              {listing.title} · {listing.district}
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted">{stays[stay].lead}</p>
          )}
        </div>
        <ChoiceGroup
          label={copy.type}
          value={propertyType}
          onChange={(value) => setPropertyType(value as PropertyType)}
          options={typeOptions}
          columns={3}
        />
        {!office ? (
          <ChoiceGroup
            label={copy.rooms}
            value={room}
            onChange={(value) => setRoom(value as typeof room)}
            options={roomOptions}
            columns={4}
          />
        ) : null}
        <div className="grid gap-2">
          <Label htmlFor="district">{copy.district}</Label>
          <Input
            id="district"
            name="district"
            autoComplete="address-level2"
            enterKeyHint="next"
            placeholder={copy.districtPlaceholder}
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="budget">{copy.budget}</Label>
          <Input
            id="budget"
            inputMode="decimal"
            placeholder={copy.budgetCustom}
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="checkIn">{copy.checkIn}</Label>
          <Input
            id="checkIn"
            type="date"
            value={checkIn}
            onChange={(event) => setCheckIn(event.target.value)}
          />
        </div>
        <ChoiceGroup
          label={copy.duration}
          value={duration}
          onChange={setDuration}
          options={durations}
          columns={3}
        />
        <div className="grid gap-2">
          <Label htmlFor="guests">{copy.guests}</Label>
          <Input
            id="guests"
            inputMode="numeric"
            value={guests}
            onChange={(event) => setGuests(event.target.value)}
          />
        </div>
        <ChoiceGroup
          label={copy.pets}
          value={pet}
          onChange={setPet}
          options={petOptions}
          columns={2}
        />
        {office ? (
          <>
            <div className="grid gap-2">
              <Label htmlFor="officePeople">{copy.officePeople}</Label>
              <Input
                id="officePeople"
                inputMode="numeric"
                value={officePeople}
                onChange={(event) => setOfficePeople(event.target.value)}
              />
            </div>
            <ChoiceGroup
              label={copy.legalAddress}
              value={legal}
              onChange={setLegal}
              options={legalOptions}
              columns={2}
            />
          </>
        ) : null}
      </section>

      <section className="grid gap-5">
        <h2 className="font-display text-3xl font-medium text-sand">{copy.contacts}</h2>
        <div className="grid gap-2">
          <Label htmlFor="name">{copy.name}</Label>
          <Input
            id="name"
            name="name"
            autoComplete="given-name"
            autoCorrect="off"
            autoCapitalize="words"
            spellCheck={false}
            enterKeyHint="next"
            placeholder={copy.namePlaceholder}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (nameError) setNameError("");
            }}
            aria-invalid={Boolean(nameError)}
          />
          {nameError ? <p className="text-sm text-danger">{nameError}</p> : null}
        </div>
        <PhoneField
          value={phone}
          onChange={(value) => {
            setPhone(value);
            if (phoneError) setPhoneError("");
          }}
          error={phoneError}
        />
        <div className="grid gap-2">
          <Label htmlFor="comment">{copy.comment}</Label>
          <Textarea
            id="comment"
            name="comment"
            placeholder={copy.commentPlaceholder}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            maxLength={800}
          />
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-xl bg-graphite/95 px-5 pt-3 backdrop-blur-sm pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button type="submit" block disabled={busy}>
          {busy ? copy.sending : copy.send}
        </Button>
        <p className="mt-2 text-center text-xs text-muted">{copy.legal}</p>
      </div>
    </form>
  );
}
