"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { isLowStock, type RegisterItem, type RegisterSlug } from "@/lib/types";

/** Manager-only form to add an item to a register. */
export function AddItemForm({
  registerId,
  profileId,
}: {
  registerId: string;
  profileId: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const item_name = String(form.get("item_name") ?? "").trim();
    const unit = String(form.get("unit") ?? "").trim() || "unit";
    const lowRaw = String(form.get("low_stock_at") ?? "").trim();
    if (!item_name) {
      setError("The item needs a name.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: dbError } = await supabase.from("register_items").insert({
      register_id: registerId,
      item_name,
      unit,
      low_stock_at: lowRaw ? Number(lowRaw) : null,
      created_by: profileId,
      updated_by: profileId,
    });
    setBusy(false);
    if (dbError) {
      setError(
        dbError.code === "23505"
          ? "This register already has an item with that name."
          : `Could not add: ${dbError.message}`
      );
      return;
    }
    formEl.reset();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="rounded-lg border border-line bg-paper-panel p-5">
      <p className="field-label">Add an item</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-[1fr_8rem_8rem_auto]">
        <input className="field-input" name="item_name" placeholder="Item — e.g. Rice"
          aria-label="Item name" required />
        <input className="field-input" name="unit" placeholder="Unit (kg…)"
          aria-label="Unit" />
        <input className="field-input" name="low_stock_at" type="number" step="any" min={0}
          placeholder="Warn below…" aria-label="Low-stock threshold (optional)" />
        <button type="submit" disabled={busy}
          className="rounded-md bg-ochre px-5 py-2.5 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60">
          Add
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 font-ui text-sm text-kumkum">{error}</p>
      )}
    </form>
  );
}

/**
 * One item row: stock, low-stock flag, history link, and (for the
 * register's manager) the In / Out entry form.
 */
export function ItemRow({
  item,
  slug,
  canManage,
}: {
  item: RegisterItem;
  slug: RegisterSlug;
  canManage: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState<"in" | "out" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const low = isLowStock(item);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!open) return;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const qty = Number(form.get("qty") ?? 0);
    const donor_name = String(form.get("donor_name") ?? "").trim();
    const notes = String(form.get("notes") ?? "").trim();
    const entry_date = String(form.get("entry_date") ?? "").trim();
    if (!Number.isFinite(qty) || qty <= 0) {
      setError("Quantity must be more than zero.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: dbError } = await supabase.from("register_entries").insert({
      item_id: item.id,
      type: open,
      qty,
      donor_name: donor_name || null,
      notes: notes || null,
      ...(entry_date ? { entry_date } : {}),
    });
    setBusy(false);
    if (dbError) {
      // Surface the database's own honest messages (donor required,
      // stock below zero) in the form's voice.
      setError(dbError.message.replace(/^.*?: /, ""));
      return;
    }
    setOpen(null);
    router.refresh();
  }

  return (
    <li className="bg-paper-panel px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-lg text-ink">
            {item.item_name}
            {low && (
              <span className="ml-2 rounded bg-kumkum/10 px-1.5 py-0.5 font-ui text-xs font-semibold text-kumkum">
                low stock
              </span>
            )}
          </p>
          <p className="font-ui text-sm tabular-nums text-ink-soft">
            {Number(item.current_qty)} {item.unit}
            {item.low_stock_at !== null && ` · warns below ${Number(item.low_stock_at)}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/app/registers/${slug}/item/${item.id}`}
            className="rounded-md border border-line px-3 py-1.5 font-ui text-xs font-medium text-ink-soft transition-colors hover:border-ochre hover:text-ink"
          >
            History
          </Link>
          {canManage && (
            <>
              <button type="button"
                onClick={() => setOpen(open === "in" ? null : "in")}
                className={`rounded-md px-3 py-1.5 font-ui text-xs font-semibold transition-colors ${
                  open === "in"
                    ? "bg-ochre text-night"
                    : "border border-line text-ink-soft hover:border-ochre hover:text-ink"
                }`}>
                + In
              </button>
              <button type="button"
                onClick={() => setOpen(open === "out" ? null : "out")}
                className={`rounded-md px-3 py-1.5 font-ui text-xs font-semibold transition-colors ${
                  open === "out"
                    ? "bg-ochre text-night"
                    : "border border-line text-ink-soft hover:border-ochre hover:text-ink"
                }`}>
                − Out
              </button>
            </>
          )}
        </div>
      </div>

      {canManage && open && (
        <form onSubmit={onSubmit} className="mt-4 grid gap-3 rounded-md bg-paper-shade/60 p-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor={`qty-${item.id}`}>
              Quantity {open === "in" ? "received" : "taken out"} ({item.unit}) *
            </label>
            <input className="field-input" id={`qty-${item.id}`} name="qty" type="number"
              step="any" min={0} required autoFocus />
          </div>
          <div>
            <label className="field-label" htmlFor={`date-${item.id}`}>Date</label>
            <input className="field-input" id={`date-${item.id}`} name="entry_date" type="date"
              defaultValue={new Date().toLocaleDateString("en-CA")} />
          </div>
          {slug === "donated" && open === "in" && (
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor={`donor-${item.id}`}>Donor name *</label>
              <input className="field-input" id={`donor-${item.id}`} name="donor_name" required
                placeholder="Who gave this to the Home" />
            </div>
          )}
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor={`notes-${item.id}`}>Notes</label>
            <input className="field-input" id={`notes-${item.id}`} name="notes"
              placeholder="Optional — e.g. for the annual day" />
          </div>
          {error && (
            <p role="alert" className="font-ui text-sm text-kumkum sm:col-span-2">{error}</p>
          )}
          <div className="sm:col-span-2">
            <button type="submit" disabled={busy}
              className="rounded-md bg-ochre px-5 py-2.5 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60">
              {busy ? "Saving…" : `Record ${open === "in" ? "in" : "out"}`}
            </button>
          </div>
        </form>
      )}
    </li>
  );
}

/** Downloads every entry of this register as a CSV file. */
export function ExportCsvButton({
  registerName,
  items,
}: {
  registerName: string;
  items: Pick<RegisterItem, "id" | "item_name" | "unit">[];
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onExport() {
    const supabase = getBrowserSupabase();
    if (!supabase || items.length === 0) return;
    setBusy(true);
    setError(null);
    const { data, error: dbError } = await supabase
      .from("register_entries")
      .select("entry_date, type, qty, donor_name, notes, item_id, entered_by_profile:profiles(full_name)")
      .in("item_id", items.map((i) => i.id))
      .order("entry_date", { ascending: false })
      .limit(5000);
    setBusy(false);
    if (dbError || !data) {
      setError("Could not fetch the entries.");
      return;
    }
    const itemById = new Map(items.map((i) => [i.id, i]));
    const esc = (v: string | number | null | undefined) => {
      const s = String(v ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = [
      ["Date", "Item", "In/Out", "Quantity", "Unit", "Donor", "Notes", "Entered by"],
      ...data.map((e) => {
        const item = itemById.get(e.item_id);
        const enteredBy = (e as unknown as {
          entered_by_profile: { full_name: string } | null;
        }).entered_by_profile;
        return [
          e.entry_date,
          item?.item_name ?? "",
          e.type,
          e.qty,
          item?.unit ?? "",
          e.donor_name ?? "",
          e.notes ?? "",
          enteredBy?.full_name ?? "",
        ];
      }),
    ];
    const csv = rows.map((r) => r.map(esc).join(",")).join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${registerName.toLowerCase().replace(/\s+/g, "-")}-register.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" disabled={busy || items.length === 0} onClick={onExport}
        className="label rounded-md border border-night-line px-4 py-2.5 text-moon/80 transition-colors hover:text-moon disabled:opacity-50">
        {busy ? "Preparing…" : "Export CSV"}
      </button>
      {error && <span role="alert" className="font-ui text-xs text-kumkum">{error}</span>}
    </span>
  );
}
