import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/demos/bloom/lib/cart";
import { formatPrice } from "@/demos/bloom/lib/format";
import { listProducts } from "@/demos/bloom/lib/server/catalog";
import { placeOrder } from "@/demos/bloom/lib/server/orders";
import { useSession } from "@/demos/bloom/lib/telegram";
import { Button } from "@/demos/bloom/components/ui/button";
import { Input } from "@/demos/bloom/components/ui/input";
import { Label } from "@/demos/bloom/components/ui/label";
import { Textarea } from "@/demos/bloom/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bloom/checkout")({ component: CheckoutPage });

function CheckoutPage() {
  const navigate = useNavigate();
  const { userId, firstName, notify } = useSession();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const products = useQuery({
    queryKey: ["products"],
    queryFn: () => listProducts({ data: {} }),
  });

  const [name, setName] = useState(firstName);
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("12:00");
  const [deliveryType, setDeliveryType] = useState<"delivery" | "pickup">("delivery");
  const [address, setAddress] = useState("");
  const [postcardText, setPostcardText] = useState("");
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState(false);

  const byId = new Map((products.data ?? []).map((p) => [p.id, p]));
  const lines = items
    .map((line) => {
      const product = byId.get(line.productId);
      return product ? { ...line, product } : null;
    })
    .filter((x) => x !== null);
  const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  const digits = phone.replace(/\D/g, "");
  const valid =
    name.trim().length > 1 &&
    digits.length >= 10 &&
    date.length > 0 &&
    time.length > 0 &&
    (deliveryType === "pickup" || address.trim().length > 5) &&
    lines.length > 0;

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted">Сначала добавьте товары в корзину</p>
        <Button asChild className="mt-4">
          <Link to="/bloom/cart">К корзине</Link>
        </Button>
      </div>
    );
  }

  async function submit() {
    if (!valid) return;
    setPending(true);
    try {
      const order = await placeOrder({
        data: {
          userId,
          customerName: name.trim(),
          phone: phone.trim(),
          deliveryDate: `${date} ${time}`,
          address:
            deliveryType === "pickup"
              ? "Самовывоз, адрес согласуем в Telegram"
              : address.trim(),
          deliveryType,
          postcardText: postcardText.trim(),
          comment: comment.trim(),
          items: lines.map((l) => ({ productId: l.productId, qty: l.qty })),
        },
      });
      clear();
      notify("success");
      await navigate({ to: "/bloom/success/$id", params: { id: String(order.id) } });
    } catch (err) {
      notify("error");
      toast.error(err instanceof Error ? err.message : "Не удалось оформить заказ");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-5 pt-1">
      <h1 className="font-display text-2xl font-medium">Оформление заказа</h1>

      <div className="flex rounded-2xl bg-surface p-1 shadow-(--shadow-border)">
        <button
          type="button"
          className={cn(
            "h-11 flex-1 rounded-xl text-sm font-medium",
            deliveryType === "delivery" && "bg-primary text-primary-fg",
          )}
          onClick={() => setDeliveryType("delivery")}
        >
          Доставка
        </button>
        <button
          type="button"
          className={cn(
            "h-11 flex-1 rounded-xl text-sm font-medium",
            deliveryType === "pickup" && "bg-primary text-primary-fg",
          )}
          onClick={() => setDeliveryType("pickup")}
        >
          Самовывоз
        </button>
      </div>

      <label className="flex flex-col gap-1.5">
        <Label htmlFor="name">Имя</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </label>

      <label className="flex flex-col gap-1.5">
        <Label htmlFor="phone">Телефон</Label>
        <Input
          id="phone"
          type="tel"
          inputMode="tel"
          placeholder="+7 700 000 00 00"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <Label htmlFor="date">Дата</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1.5">
          <Label htmlFor="time">Время</Label>
          <Input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
      </div>

      {deliveryType === "delivery" ? (
        <label className="flex flex-col gap-1.5">
          <Label htmlFor="address">Адрес доставки</Label>
          <Textarea
            id="address"
            rows={3}
            placeholder="Город, улица, дом, квартира"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
      ) : (
        <p className="rounded-2xl bg-surface px-4 py-3 text-sm text-muted shadow-(--shadow-border)">
          Самовывоз согласуем в Telegram после подтверждения заказа.
        </p>
      )}

      <label className="flex flex-col gap-1.5">
        <Label htmlFor="card">Текст на открытке</Label>
        <Textarea
          id="card"
          rows={3}
          placeholder="Необязательно"
          value={postcardText}
          onChange={(e) => setPostcardText(e.target.value)}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <Label htmlFor="comment">Комментарий</Label>
        <Textarea
          id="comment"
          rows={3}
          placeholder="Позвонить за час, код домофона…"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </label>

      <div className="rounded-2xl bg-surface p-4 shadow-(--shadow-border)">
        <div className="flex items-center justify-between">
          <span className="text-muted">Итого</span>
          <span className="text-xl font-semibold tabular-nums">{formatPrice(total)}</span>
        </div>
      </div>

      <Button size="lg" className="w-full" disabled={!valid || pending} onClick={submit}>
        {pending ? "Отправляем…" : "Подтвердить заказ"}
      </Button>
    </div>
  );
}
