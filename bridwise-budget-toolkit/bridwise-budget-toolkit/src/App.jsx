import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Heart, Wallet, Plus, Trash2, AlertTriangle, CheckCircle2,
  RotateCcw, Users, ChevronDown, ChevronUp, Info
} from "lucide-react";

/* ---------------- DESIGN TOKENS ---------------- */
const COLORS = {
  ink: "#0B0A0C",
  panel: "#161315",
  panelHi: "#201B1D",
  line: "#2C2624",
  gold: "#C9A876",
  goldSoft: "#E7D5AC",
  wine: "#8A2540",
  wineText: "#E48A9C",
  amber: "#C99A4A",
  green: "#7FBF8F",
  ivory: "#F2EBE1",
  ash: "#9E958B",
};

const FONTS = (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Manrope:wght@400;500;600;700;800&display=swap');
    .font-display { font-family: 'Cormorant Garamond', serif; }
    .font-body { font-family: 'Manrope', sans-serif; }
    ::selection { background: ${COLORS.gold}; color: ${COLORS.ink}; }
    input::placeholder { color: #6B635B; }
    @keyframes fadeUp { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
    .reveal { animation: fadeUp .4s ease both; }
    @media (prefers-reduced-motion: reduce) { .reveal { animation: none; } }
  `}</style>
);

const uid = () => Math.random().toString(36).slice(2, 10);
const peso = (n) => "\u20B1" + (Number(n) || 0).toLocaleString("en-PH", { maximumFractionDigits: 0 });

/* Real PH wedding line-item categories: default % split of total budget
   + typical peso ranges (2025-2026 Metro Manila / provincial blended reference) */
const CATEGORY_DEFS = [
  { id: "venue", name: "Venue", percent: 18, low: 60000, high: 350000, note: "Garden, hotel, or function hall rental" },
  { id: "catering", name: "Catering", percent: 28, low: 800, high: 2500, perHead: true, note: "Per head — buffet standard package" },
  { id: "church", name: "Church & Sponsors", percent: 5, low: 15000, high: 55000, note: "Church fee + ninong/ninang gifts" },
  { id: "attire", name: "Attire", percent: 9, low: 30000, high: 150000, note: "Gown, barong, entourage outfits" },
  { id: "hmu", name: "Hair & Makeup", percent: 5, low: 15000, high: 50000, note: "Bride, entourage, mothers" },
  { id: "photo", name: "Photo & Video", percent: 12, low: 40000, high: 150000, note: "Prenup, OTD, full coverage + SDE" },
  { id: "flowers", name: "Flowers & Styling", percent: 5, low: 30000, high: 120000, note: "Bouquet, arch, centerpieces, backdrop" },
  { id: "sounds", name: "Sounds, Lights & Emcee", percent: 4, low: 20000, high: 80000, note: "PA system, lighting, host/emcee" },
  { id: "docs", name: "Documents & Legal", percent: 1, low: 3000, high: 15000, note: "CENOMAR, license, seminar fees" },
  { id: "gifts", name: "Entourage Gifts", percent: 3, low: 10000, high: 40000, note: "Ninong/ninang tokens, bridal party gifts" },
  { id: "invites", name: "Invitations & Printables", percent: 1, low: 5000, high: 25000, note: "Invites, seating cards, signage" },
  { id: "transport", name: "Transportation", percent: 3, low: 10000, high: 50000, note: "Bridal car, guest shuttle" },
  { id: "cake", name: "Cake & Sweets", percent: 2, low: 8000, high: 30000, note: "Wedding cake, dessert table" },
  { id: "buffer", name: "Buffer / Contingency", percent: 4, low: 0, high: 0, note: "For price surges & surprises — don't skip this" },
  { id: "others", name: "Others", percent: 0, low: 0, high: 0, note: "Anything that doesn't fit above" },
];

// Real browser localStorage — persists per-device, per-browser.
// (Swapped out from the Claude-artifact-only window.storage API so this
// works standalone once deployed to Vercel or any other host.)
function useStorage(key, fallback) {
  const storageKey = `bridwise:${key}`;
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  });
  const ready = true; // localStorage is synchronous, so data is available immediately

  const save = useCallback((next) => {
    setValue(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // localStorage can fail in private/incognito mode with storage disabled — fail silently
    }
  }, [storageKey]);

  return [value, save, ready];
}

function defaultAllocations(totalBudget) {
  const map = {};
  CATEGORY_DEFS.forEach((c) => { map[c.id] = Math.round((totalBudget * c.percent) / 100); });
  return map;
}

/* ---------------- SHARED UI ---------------- */

function TextInput(props) {
  return (
    <input
      {...props}
      className={`font-body text-sm rounded-lg px-3 py-2 outline-none w-full ${props.className || ""}`}
      style={{ background: COLORS.ink, border: `1px solid ${COLORS.line}`, color: COLORS.ivory, ...(props.style || {}) }}
    />
  );
}

function GoldButton({ onClick, children, full, outline }) {
  return (
    <button
      onClick={onClick}
      className={`font-body text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-transform active:scale-[0.98] ${full ? "w-full" : ""}`}
      style={
        outline
          ? { border: `1px solid ${COLORS.gold}`, color: COLORS.gold, background: "transparent" }
          : { background: `linear-gradient(135deg, ${COLORS.gold}, #A9855A)`, color: "#221A12" }
      }
    >
      {children}
    </button>
  );
}

function IconButton({ onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className="p-2 rounded-lg transition-colors"
      style={{ color: danger ? COLORS.wine : COLORS.gold }}
      onMouseEnter={(e) => (e.currentTarget.style.background = COLORS.panelHi)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      <Trash2 size={15} />
    </button>
  );
}

function StatusBadge({ status }) {
  const map = {
    over: { label: "Over Budget", color: COLORS.wine, text: COLORS.wineText, Icon: AlertTriangle },
    near: { label: "Near Limit", color: COLORS.amber, text: COLORS.amber, Icon: AlertTriangle },
    ok: { label: "On Track", color: COLORS.green, text: COLORS.green, Icon: CheckCircle2 },
  };
  const s = map[status];
  return (
    <span
      className="font-body text-xs px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0"
      style={{ border: `1px solid ${s.color}`, color: s.text }}
    >
      <s.Icon size={12} /> {s.label}
    </span>
  );
}

/* ---------------- CATEGORY CARD ---------------- */

function CategoryCard({ def, allocated, setAllocated, expenses, setExpenses, guestCount }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", amount: "" });

  const spent = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const pct = allocated > 0 ? Math.min(100, Math.round((spent / allocated) * 100)) : spent > 0 ? 100 : 0;
  const status = allocated > 0 && spent > allocated ? "over" : allocated > 0 && spent > allocated * 0.85 ? "near" : "ok";

  const rangeText = def.perHead
    ? `${peso(def.low)}–${peso(def.high)} per pax`
    : def.low || def.high
    ? `${peso(def.low)}–${peso(def.high)} typical`
    : null;

  // for catering: check allocated per-pax realism
  let perHeadWarning = null;
  if (def.perHead && guestCount > 0 && allocated > 0) {
    const perPax = allocated / guestCount;
    if (perPax < def.low) perHeadWarning = `Your allocation is only ${peso(Math.round(perPax))}/pax — below the typical ${peso(def.low)} minimum. Caterers may push back.`;
    else if (perPax > def.high) perHeadWarning = `Your allocation is ${peso(Math.round(perPax))}/pax — above typical range. You may be overpaying.`;
  }

  const addExpense = () => {
    if (!form.name.trim()) return;
    setExpenses([...expenses, { id: uid(), name: form.name, amount: Number(form.amount) || 0 }]);
    setForm({ name: "", amount: "" });
  };
  const removeExpense = (id) => setExpenses(expenses.filter((e) => e.id !== id));

  return (
    <div className="rounded-xl reveal" style={{ background: COLORS.panel, border: `1px solid ${status === "over" ? COLORS.wine : COLORS.line}` }}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <div className="font-body text-sm font-semibold" style={{ color: COLORS.ivory }}>{def.name}</div>
            <div className="font-body text-xs" style={{ color: COLORS.ash }}>{def.note}</div>
          </div>
          <StatusBadge status={status} />
        </div>

        {rangeText && (
          <div className="font-body text-xs mb-2 flex items-center gap-1" style={{ color: COLORS.gold }}>
            <Info size={11} /> {rangeText}
          </div>
        )}
        {perHeadWarning && (
          <div className="font-body text-xs mb-2 px-2 py-1.5 rounded-lg" style={{ background: COLORS.wineText + "22", color: COLORS.wineText }}>
            {perHeadWarning}
          </div>
        )}

        <div className="flex items-center gap-3 mb-2">
          <div className="flex-1">
            <label className="font-body text-[11px] uppercase tracking-wider" style={{ color: COLORS.ash }}>Allocated</label>
            <TextInput type="number" value={allocated} onChange={(e) => setAllocated(Number(e.target.value) || 0)} />
          </div>
          <div className="flex-1 text-right">
            <div className="font-body text-[11px] uppercase tracking-wider" style={{ color: COLORS.ash }}>Spent</div>
            <div className="font-display text-2xl" style={{ color: status === "over" ? COLORS.wineText : COLORS.ivory }}>{peso(spent)}</div>
          </div>
        </div>

        <div className="h-1.5 rounded-full overflow-hidden mb-3" style={{ background: COLORS.ink }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${pct}%`,
              background: status === "over" ? COLORS.wine : status === "near" ? COLORS.amber : `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldSoft})`,
            }}
          />
        </div>

        <button onClick={() => setOpen(!open)} className="font-body text-xs flex items-center gap-1" style={{ color: COLORS.ash }}>
          {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />} {expenses.length} expense{expenses.length === 1 ? "" : "s"} logged
        </button>
      </div>

      {open && (
        <div className="px-4 pb-4">
          <div className="flex gap-2 mb-2">
            <TextInput placeholder="Expense (e.g. deposit)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextInput type="number" placeholder="₱" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="!w-28" />
            <button onClick={addExpense} className="px-3 rounded-lg" style={{ background: COLORS.ink, border: `1px solid ${COLORS.gold}`, color: COLORS.gold }}>
              <Plus size={16} />
            </button>
          </div>
          {expenses.map((e) => (
            <div key={e.id} className="flex items-center justify-between py-1.5" style={{ borderTop: `1px solid ${COLORS.line}` }}>
              <span className="font-body text-xs" style={{ color: COLORS.ivory }}>{e.name}</span>
              <div className="flex items-center gap-2">
                <span className="font-body text-xs" style={{ color: COLORS.ash }}>{peso(e.amount)}</span>
                <IconButton danger onClick={() => removeExpense(e.id)} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- ROOT APP ---------------- */

export default function BudgetTrackerPH() {
  const [setup, setSetup, setupReady] = useStorage("kwenta-setup", { totalBudget: 500000, guestCount: 150 });
  const [allocations, setAllocations, allocReady] = useStorage("kwenta-allocations", defaultAllocations(500000));
  const [expensesByCategory, setExpensesByCategory, expReady] = useStorage("kwenta-expenses", {});

  const allReady = setupReady && allocReady && expReady;

  const setAllocated = (id, val) => setAllocations({ ...allocations, [id]: val });
  const setExpenses = (id, list) => setExpensesByCategory({ ...expensesByCategory, [id]: list });

  const rebalance = () => setAllocations(defaultAllocations(setup.totalBudget));

  const totals = useMemo(() => {
    let allocated = 0, spent = 0;
    CATEGORY_DEFS.forEach((c) => {
      allocated += Number(allocations[c.id]) || 0;
      spent += (expensesByCategory[c.id] || []).reduce((s, e) => s + (Number(e.amount) || 0), 0);
    });
    return { allocated, spent, remaining: (Number(setup.totalBudget) || 0) - spent };
  }, [allocations, expensesByCategory, setup.totalBudget]);

  const overCategories = CATEGORY_DEFS.filter((c) => {
    const spent = (expensesByCategory[c.id] || []).reduce((s, e) => s + (Number(e.amount) || 0), 0);
    return (Number(allocations[c.id]) || 0) > 0 && spent > Number(allocations[c.id]);
  }).length;

  const allocationMismatch = Math.abs(totals.allocated - (Number(setup.totalBudget) || 0)) > 1000;
  const overallPct = setup.totalBudget ? Math.min(100, Math.round((totals.spent / setup.totalBudget) * 100)) : 0;

  return (
    <div className="min-h-screen font-body" style={{ background: COLORS.ink }}>
      {FONTS}

      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="relative h-56 md:h-64 w-full">
          <img
            src="https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1600&auto=format&fit=crop"
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: "brightness(0.45)" }}
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, rgba(11,10,12,0.3) 0%, ${COLORS.ink} 95%)` }} />
          <div className="relative max-w-4xl mx-auto h-full flex flex-col justify-center px-5">
            <div className="flex items-center gap-2 mb-2">
              <Heart size={16} style={{ color: COLORS.gold }} fill={COLORS.gold} />
              <span className="font-body text-xs tracking-[0.3em] uppercase" style={{ color: COLORS.gold }}>Bridwise</span>
            </div>
            <h1 className="font-display italic text-4xl md:text-5xl" style={{ color: COLORS.ivory }}>
              Wedding Budget Toolkit
            </h1>
            <p className="font-body text-sm mt-1 max-w-lg" style={{ color: COLORS.ash }}>
              Real Philippine price ranges, per category. Know the moment you're overspending — not after you've paid.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-8 relative pb-16">
        {!allReady ? (
          <div className="font-body text-sm py-20 text-center" style={{ color: COLORS.ash }}>Loading your budget…</div>
        ) : (
          <>
            {/* Setup + Overview panel */}
            <div className="rounded-2xl p-5 mb-6 reveal" style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}` }}>
              <div className="grid md:grid-cols-3 gap-4 mb-5">
                <div>
                  <label className="font-body text-xs uppercase tracking-wider" style={{ color: COLORS.ash }}>Total Wedding Budget</label>
                  <TextInput
                    type="number"
                    value={setup.totalBudget}
                    onChange={(e) => setSetup({ ...setup, totalBudget: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-wider flex items-center gap-1" style={{ color: COLORS.ash }}>
                    <Users size={11} /> Guest Count
                  </label>
                  <TextInput
                    type="number"
                    value={setup.guestCount}
                    onChange={(e) => setSetup({ ...setup, guestCount: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
                <div className="flex items-end">
                  <GoldButton outline full onClick={rebalance}><RotateCcw size={14} /> Reset Allocations to Suggested Split</GoldButton>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="rounded-xl p-3" style={{ background: COLORS.ink, border: `1px solid ${COLORS.line}` }}>
                  <div className="font-body text-[11px] uppercase tracking-wider" style={{ color: COLORS.ash }}>Total Spent</div>
                  <div className="font-display text-2xl" style={{ color: COLORS.ivory }}>{peso(totals.spent)}</div>
                </div>
                <div className="rounded-xl p-3" style={{ background: COLORS.ink, border: `1px solid ${COLORS.line}` }}>
                  <div className="font-body text-[11px] uppercase tracking-wider" style={{ color: COLORS.ash }}>Remaining</div>
                  <div className="font-display text-2xl" style={{ color: totals.remaining < 0 ? COLORS.wineText : COLORS.gold }}>{peso(totals.remaining)}</div>
                </div>
                <div className="rounded-xl p-3" style={{ background: COLORS.ink, border: `1px solid ${COLORS.line}` }}>
                  <div className="font-body text-[11px] uppercase tracking-wider" style={{ color: COLORS.ash }}>Categories Over Budget</div>
                  <div className="font-display text-2xl" style={{ color: overCategories > 0 ? COLORS.wineText : COLORS.green }}>{overCategories}</div>
                </div>
              </div>

              <div className="h-2 rounded-full overflow-hidden mb-1" style={{ background: COLORS.ink }}>
                <div
                  className="h-full rounded-full"
                  style={{ width: `${overallPct}%`, background: overallPct > 100 ? COLORS.wine : `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldSoft})` }}
                />
              </div>
              <div className="font-body text-xs" style={{ color: COLORS.ash }}>{overallPct}% of total budget spent</div>

              {allocationMismatch && (
                <div className="mt-3 font-body text-xs px-3 py-2 rounded-lg flex items-center gap-2" style={{ background: COLORS.amber + "22", color: COLORS.amber }}>
                  <AlertTriangle size={13} />
                  Your category allocations total {peso(totals.allocated)}, which doesn't match your {peso(setup.totalBudget)} budget. Adjust categories or tap "Reset Allocations."
                </div>
              )}
            </div>

            {/* Category grid */}
            <div className="grid md:grid-cols-2 gap-3">
              {CATEGORY_DEFS.map((def) => (
                <CategoryCard
                  key={def.id}
                  def={def}
                  allocated={Number(allocations[def.id]) || 0}
                  setAllocated={(val) => setAllocated(def.id, val)}
                  expenses={expensesByCategory[def.id] || []}
                  setExpenses={(list) => setExpenses(def.id, list)}
                  guestCount={Number(setup.guestCount) || 0}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-6 text-center">
        <span className="font-body text-xs" style={{ color: COLORS.ash }}>
          Built for real Philippine wedding costs. <span style={{ color: COLORS.gold }}>₱499</span>
        </span>
      </div>

      <div style={{ borderTop: `1px solid ${COLORS.line}` }}>
        <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col items-center gap-1 text-center">
          <div className="flex items-center gap-2">
            <Heart size={14} style={{ color: COLORS.gold }} fill={COLORS.gold} />
            <span className="font-display italic text-lg" style={{ color: COLORS.ivory }}>Bridwise</span>
          </div>
          <span className="font-body text-xs" style={{ color: COLORS.ash }}>
            Contact us: <a href="mailto:growyourubusiness.local@gmail.com" className="underline" style={{ color: COLORS.gold }}>growyourubusiness.local@gmail.com</a>
          </span>
        </div>
      </div>
    </div>
  );
}
