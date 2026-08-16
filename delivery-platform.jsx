import React, { useState } from "react";
import {
  Package, Truck, MapPin, CheckCircle2, Clock, User, Users, ShieldCheck,
  Search, Plus, X, ChevronRight, PhoneCall, MessageCircle, Copy, AlertCircle,
  Building2, Home, ArrowRight, ClipboardList, Navigation
} from "lucide-react";

/* ---------------------------------------------------------------
   TOKENS
--------------------------------------------------------------- */
const C = {
  ink: "#14171F",
  inkSoft: "#2B2F3A",
  paper: "#F7F5EF",
  paperDim: "#ECE8DC",
  card: "#FFFFFF",
  amber: "#FFB020",
  amberDeep: "#B9760A",
  teal: "#1F9D6E",
  tealDeep: "#146B4C",
  red: "#D2483C",
  slate: "#70706A",
  line: "#D9D4C4",
};

const FONTS = (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Mono:wght@500;600&family=Inter:wght@400;500;600;700&display=swap');
    .f-display{font-family:'Space Grotesk',sans-serif;}
    .f-body{font-family:'Inter',sans-serif;}
    .f-mono{font-family:'IBM Plex Mono',monospace;}
  `}</style>
);

/* ---------------------------------------------------------------
   DOMAIN DATA
--------------------------------------------------------------- */
const AGENTS = ["James Otieno", "Grace Wanjiru", "Peter Kamau"];
const CENTRES = [
  "Nairobi CBD Drop-Off Centre",
  "Westlands Drop-Off Centre",
  "Kisumu CBD Pickup Centre",
  "Mombasa Nyali Pickup Centre",
];

const FLOW = [
  { key: "PENDING_APPROVAL", label: "Order placed" },
  { key: "APPROVED", label: "Approved" },
  { key: "AGENT_ASSIGNED", label: "Agent assigned" },
  { key: "COLLECTED", label: "Parcel collected" },
  { key: "IN_TRANSIT", label: "In transit" },
  { key: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { key: "DELIVERED", label: "Delivered" },
];
const flowIndex = (status) => FLOW.findIndex((s) => s.key === status);

const genTracking = (() => {
  let n = 184;
  return () => `DLV-KEN-2026-${String(n++).padStart(6, "0")}`;
})();
const genTicket = (() => {
  let n = 172;
  return () => `TKT-2026-${String(n++).padStart(5, "0")}`;
})();
const genOtp = () => String(Math.floor(100000 + Math.random() * 900000));
const now = () => new Date();
const fmtTime = (d) =>
  d.toLocaleString("en-KE", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

const pushEvent = (order, status, actor, note) => ({
  ...order,
  status,
  events: [...order.events, { ts: now(), status, actor, note }],
});

/* ---------------------------------------------------------------
   SEED DATA — a few orders in different states so every role has
   something to look at immediately
--------------------------------------------------------------- */
function seedOrders() {
  const mk = (over) => {
    const base = {
      id: crypto.randomUUID(),
      tracking: genTracking(),
      createdAt: now(),
      sender: { name: "You", phone: "0722 000 111" },
      recipient: { name: "John Mwangi", phone: "0733 445 566", pref: null, prefCentre: null },
      pickup: { type: "collect", address: "ABC Plaza, Ngong Road, Nairobi" },
      destination: { type: "doorstep", address: "Milimani Estate, Kisumu" },
      parcel: { category: "Electronics", description: "Mobile phone", weight: 1.2, value: 30000, fragile: true },
      price: 950,
      status: "PENDING_APPROVAL",
      agent: null,
      otp: genOtp(),
      events: [{ ts: now(), status: "CREATED", actor: "Sender", note: "Order created" }],
    };
    return { ...base, ...over };
  };

  const o1 = mk({});
  let o2 = mk({
    recipient: { name: "Faith Achieng", phone: "0711 223 344", pref: "doorstep", prefCentre: null },
    destination: { type: "doorstep", address: "Milimani Estate, Kisumu" },
    parcel: { category: "Documents", description: "Signed contract", weight: 0.3, value: 0, fragile: false },
    price: 400,
  });
  o2 = pushEvent(o2, "PENDING_APPROVAL", "System", "Awaiting admin approval");
  o2 = pushEvent(o2, "APPROVED", "Admin", "Order approved");
  o2 = pushEvent(o2, "AGENT_ASSIGNED", "Admin", "Assigned to James Otieno");
  o2 = pushEvent(o2, "COLLECTED", "James Otieno", "Parcel collected from sender");
  o2 = pushEvent(o2, "IN_TRANSIT", "Nairobi Hub", "Dispatched toward Kisumu");
  o2.agent = "James Otieno";

  let o3 = mk({
    recipient: { name: "Dennis Kiptoo", phone: "0700 998 877", pref: "pickup_centre", prefCentre: "Kisumu CBD Pickup Centre" },
    destination: { type: "pickup_centre", address: "Kisumu CBD Pickup Centre" },
    parcel: { category: "Clothing", description: "2 jackets", weight: 2, value: 8000, fragile: false },
    price: 600,
  });
  o3 = pushEvent(o3, "PENDING_APPROVAL", "System", "Awaiting admin approval");
  o3 = pushEvent(o3, "APPROVED", "Admin", "Order approved");
  o3 = pushEvent(o3, "AGENT_ASSIGNED", "Admin", "Assigned to Grace Wanjiru");
  o3 = pushEvent(o3, "COLLECTED", "Grace Wanjiru", "Parcel collected from sender");
  o3 = pushEvent(o3, "IN_TRANSIT", "Nairobi Hub", "Dispatched toward Kisumu");
  o3 = pushEvent(o3, "OUT_FOR_DELIVERY", "Grace Wanjiru", "Agent en route with parcel");
  o3.agent = "Grace Wanjiru";

  return [o1, o2, o3];
}

/* ---------------------------------------------------------------
   SMALL PRESENTATIONAL PIECES
--------------------------------------------------------------- */
function Pill({ children, tone = "slate" }) {
  const map = {
    slate: { bg: "#EEEBE1", fg: C.inkSoft },
    amber: { bg: "#FFF1D6", fg: C.amberDeep },
    teal: { bg: "#DFF3EA", fg: C.tealDeep },
    red: { bg: "#FBE3E0", fg: C.red },
  };
  const s = map[tone];
  return (
    <span
      className="f-mono inline-flex items-center px-2 py-0.5 text-xs font-medium tracking-wide"
      style={{ background: s.bg, color: s.fg, borderRadius: 3 }}
    >
      {children}
    </span>
  );
}

function statusTone(status) {
  if (status === "DELIVERED" || status === "COMPLETED") return "teal";
  if (status === "CANCELLED") return "red";
  if (status === "PENDING_APPROVAL") return "amber";
  return "slate";
}

function Card({ children, style, className = "" }) {
  return (
    <div
      className={className}
      style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 4, ...style }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div
      className="f-mono text-xs uppercase tracking-widest mb-2"
      style={{ color: C.slate, letterSpacing: "0.12em" }}
    >
      {children}
    </div>
  );
}

/* The signature element: a manifest-style event ledger, styled like a
   perforated waybill stub with stamped nodes. Used on Track / Admin / Agent. */
function Manifest({ order }) {
  const idx = flowIndex(order.status);
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="f-mono text-sm" style={{ color: C.slate }}>Tracking</div>
        <div className="flex items-center gap-1">
          <span className="f-mono font-semibold text-sm" style={{ color: C.ink }}>{order.tracking}</span>
          <button
            onClick={() => navigator.clipboard?.writeText(order.tracking)}
            className="p-1"
            title="Copy tracking number"
          >
            <Copy size={13} color={C.slate} />
          </button>
        </div>
      </div>

      <div style={{ borderLeft: `2px dashed ${C.line}`, marginLeft: 6 }}>
        {FLOW.map((step, i) => {
          const reached = order.status !== "CANCELLED" && i <= idx;
          const current = i === idx && order.status !== "CANCELLED";
          const ev = order.events.filter((e) => e.status === step.key).slice(-1)[0];
          return (
            <div key={step.key} className="relative pl-5 pb-5 last:pb-0">
              <div
                className="absolute rounded-full"
                style={{
                  left: -7,
                  top: 2,
                  width: 12,
                  height: 12,
                  background: reached ? (current ? C.amber : C.teal) : C.paper,
                  border: `2px solid ${reached ? (current ? C.amber : C.teal) : C.line}`,
                  boxShadow: current ? `0 0 0 4px ${C.paperDim}` : "none",
                }}
              />
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className="f-body text-sm"
                  style={{ color: reached ? C.ink : C.slate, fontWeight: current ? 600 : 500 }}
                >
                  {step.label}
                </span>
                {ev && (
                  <span className="f-mono text-xs" style={{ color: C.slate }}>{fmtTime(ev.ts)}</span>
                )}
              </div>
              {ev?.note && <div className="f-body text-xs mt-0.5" style={{ color: C.slate }}>{ev.note}</div>}
            </div>
          );
        })}
      </div>
      {order.status === "CANCELLED" && (
        <div className="mt-2"><Pill tone="red">Cancelled</Pill></div>
      )}
    </div>
  );
}

function RoleTabs({ role, setRole }) {
  const tabs = [
    { key: "sender", label: "Sender", icon: Package },
    { key: "recipient", label: "Recipient", icon: Home },
    { key: "admin", label: "Admin", icon: ShieldCheck },
    { key: "agent", label: "Agent", icon: Truck },
    { key: "track", label: "Track", icon: Search },
  ];
  return (
    <div className="flex overflow-x-auto no-scrollbar" style={{ borderBottom: `1px solid ${C.line}` }}>
      {tabs.map((t) => {
        const active = role === t.key;
        const Icon = t.icon;
        return (
          <button
            key={t.key}
            onClick={() => setRole(t.key)}
            className="flex items-center gap-1.5 px-3.5 py-3 text-sm whitespace-nowrap f-body"
            style={{
              color: active ? C.ink : C.slate,
              fontWeight: active ? 600 : 500,
              borderBottom: active ? `2px solid ${C.amber}` : "2px solid transparent",
            }}
          >
            <Icon size={15} />
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------
   SENDER VIEW
--------------------------------------------------------------- */
function NewDeliveryForm({ onCancel, onCreate }) {
  const [step, setStep] = useState(1);
  const [pickupType, setPickupType] = useState("collect");
  const [pickupAddr, setPickupAddr] = useState("");
  const [pickupCentre, setPickupCentre] = useState(CENTRES[0]);
  const [destType, setDestType] = useState("doorstep");
  const [destAddr, setDestAddr] = useState("");
  const [destCentre, setDestCentre] = useState(CENTRES[2]);
  const [recName, setRecName] = useState("");
  const [recPhone, setRecPhone] = useState("");
  const [category, setCategory] = useState("Documents");
  const [description, setDescription] = useState("");
  const [weight, setWeight] = useState("1");
  const [fragile, setFragile] = useState(false);

  const price = Math.round(300 + Number(weight || 0) * 150 + (fragile ? 200 : 0));

  const steps = ["Pickup", "Destination", "Recipient", "Parcel", "Review"];

  const canNext = () => {
    if (step === 1) return pickupType === "dropoff" || pickupAddr.trim().length > 3;
    if (step === 2) return destType === "pickup_centre" || destAddr.trim().length > 3;
    if (step === 3) return recName.trim() && recPhone.trim();
    if (step === 4) return description.trim() && Number(weight) > 0;
    return true;
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <span className="f-display font-semibold text-base" style={{ color: C.ink }}>Send a parcel</span>
        <button onClick={onCancel}><X size={18} color={C.slate} /></button>
      </div>

      <div className="flex items-center gap-1 mb-5">
        {steps.map((s, i) => (
          <React.Fragment key={s}>
            <div
              className="f-mono text-xs px-1.5 py-0.5"
              style={{
                color: i + 1 === step ? C.ink : i + 1 < step ? C.teal : C.slate,
                fontWeight: i + 1 === step ? 700 : 500,
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </div>
            {i < steps.length - 1 && <div style={{ flex: 1, height: 1, background: C.line }} />}
          </React.Fragment>
        ))}
      </div>
      <div className="f-body text-sm font-semibold mb-3" style={{ color: C.ink }}>{steps[step - 1]}</div>

      {step === 1 && (
        <div className="space-y-3">
          <div className="flex gap-2">
            {[["collect", "Collect from me", Home], ["dropoff", "I'll drop it off", Building2]].map(([val, label, Icon]) => (
              <button
                key={val}
                onClick={() => setPickupType(val)}
                className="flex-1 flex flex-col items-start gap-1 p-3 text-left"
                style={{
                  border: `1px solid ${pickupType === val ? C.ink : C.line}`,
                  background: pickupType === val ? C.paperDim : "transparent",
                  borderRadius: 4,
                }}
              >
                <Icon size={16} color={C.ink} />
                <span className="f-body text-xs font-medium" style={{ color: C.ink }}>{label}</span>
              </button>
            ))}
          </div>
          {pickupType === "collect" ? (
            <div>
              <SectionLabel>Pickup address</SectionLabel>
              <input
                value={pickupAddr}
                onChange={(e) => setPickupAddr(e.target.value)}
                placeholder="e.g. ABC Plaza, Ngong Road, Nairobi"
                className="f-body w-full px-3 py-2 text-sm outline-none"
                style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.paper }}
              />
              <div className="f-body text-xs mt-1.5 flex items-center gap-1" style={{ color: C.slate }}>
                <MapPin size={12} /> Pin drop / current location would open here (Google Maps)
              </div>
            </div>
          ) : (
            <div>
              <SectionLabel>Choose a drop-off centre</SectionLabel>
              <select
                value={pickupCentre}
                onChange={(e) => setPickupCentre(e.target.value)}
                className="f-body w-full px-3 py-2 text-sm outline-none"
                style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.paper }}
              >
                {CENTRES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <div className="flex gap-2">
            {[["doorstep", "Doorstep delivery", Home], ["pickup_centre", "Pickup centre", Building2]].map(([val, label, Icon]) => (
              <button
                key={val}
                onClick={() => setDestType(val)}
                className="flex-1 flex flex-col items-start gap-1 p-3 text-left"
                style={{
                  border: `1px solid ${destType === val ? C.ink : C.line}`,
                  background: destType === val ? C.paperDim : "transparent",
                  borderRadius: 4,
                }}
              >
                <Icon size={16} color={C.ink} />
                <span className="f-body text-xs font-medium" style={{ color: C.ink }}>{label}</span>
              </button>
            ))}
          </div>
          {destType === "doorstep" ? (
            <div>
              <SectionLabel>Delivery address</SectionLabel>
              <input
                value={destAddr}
                onChange={(e) => setDestAddr(e.target.value)}
                placeholder="e.g. Milimani Estate, Kisumu"
                className="f-body w-full px-3 py-2 text-sm outline-none"
                style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.paper }}
              />
            </div>
          ) : (
            <div>
              <SectionLabel>Choose a pickup centre</SectionLabel>
              <select
                value={destCentre}
                onChange={(e) => setDestCentre(e.target.value)}
                className="f-body w-full px-3 py-2 text-sm outline-none"
                style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.paper }}
              >
                {CENTRES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <div>
            <SectionLabel>Recipient name</SectionLabel>
            <input value={recName} onChange={(e) => setRecName(e.target.value)}
              className="f-body w-full px-3 py-2 text-sm outline-none" placeholder="Full name"
              style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.paper }} />
          </div>
          <div>
            <SectionLabel>Recipient phone</SectionLabel>
            <input value={recPhone} onChange={(e) => setRecPhone(e.target.value)}
              className="f-body w-full px-3 py-2 text-sm outline-none" placeholder="07xx xxx xxx"
              style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.paper }} />
          </div>
          <div className="f-body text-xs" style={{ color: C.slate }}>
            No account needed yet — they'll get a tracking link by SMS/WhatsApp and can verify later.
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-3">
          <div>
            <SectionLabel>Category</SectionLabel>
            <select value={category} onChange={(e) => setCategory(e.target.value)}
              className="f-body w-full px-3 py-2 text-sm outline-none"
              style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.paper }}>
              {["Documents", "Electronics", "Clothing", "Food (non-perishable)", "Other"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <SectionLabel>Description</SectionLabel>
            <input value={description} onChange={(e) => setDescription(e.target.value)}
              className="f-body w-full px-3 py-2 text-sm outline-none" placeholder="e.g. Mobile phone"
              style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.paper }} />
          </div>
          <div>
            <SectionLabel>Approx. weight (kg)</SectionLabel>
            <input value={weight} onChange={(e) => setWeight(e.target.value)} type="number" min="0.1" step="0.1"
              className="f-body w-full px-3 py-2 text-sm outline-none"
              style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.paper }} />
          </div>
          <label className="flex items-center gap-2 f-body text-sm" style={{ color: C.ink }}>
            <input type="checkbox" checked={fragile} onChange={(e) => setFragile(e.target.checked)} />
            Fragile — handle with care
          </label>
        </div>
      )}

      {step === 5 && (
        <div className="space-y-3">
          <Card style={{ background: C.paper }} className="p-3 space-y-2">
            <div className="flex justify-between f-body text-sm"><span style={{ color: C.slate }}>Pickup</span><span style={{ color: C.ink, textAlign: "right" }}>{pickupType === "collect" ? pickupAddr : pickupCentre}</span></div>
            <div className="flex justify-between f-body text-sm"><span style={{ color: C.slate }}>Destination</span><span style={{ color: C.ink, textAlign: "right" }}>{destType === "doorstep" ? destAddr : destCentre}</span></div>
            <div className="flex justify-between f-body text-sm"><span style={{ color: C.slate }}>Recipient</span><span style={{ color: C.ink }}>{recName} · {recPhone}</span></div>
            <div className="flex justify-between f-body text-sm"><span style={{ color: C.slate }}>Parcel</span><span style={{ color: C.ink }}>{description} ({weight}kg{fragile ? ", fragile" : ""})</span></div>
          </Card>
          <div className="flex justify-between items-center p-3" style={{ background: C.paperDim, borderRadius: 4 }}>
            <span className="f-body text-sm font-medium" style={{ color: C.ink }}>Delivery fee</span>
            <span className="f-mono text-lg font-semibold" style={{ color: C.ink }}>KES {price.toLocaleString()}</span>
          </div>
        </div>
      )}

      <div className="flex gap-2 mt-5">
        {step > 1 && (
          <button onClick={() => setStep(step - 1)} className="f-body text-sm px-4 py-2"
            style={{ border: `1px solid ${C.line}`, borderRadius: 4, color: C.ink }}>Back</button>
        )}
        {step < 5 ? (
          <button
            disabled={!canNext()}
            onClick={() => setStep(step + 1)}
            className="f-body text-sm px-4 py-2 font-medium flex-1 flex items-center justify-center gap-1"
            style={{ background: canNext() ? C.ink : C.line, color: C.paper, borderRadius: 4, opacity: canNext() ? 1 : 0.6 }}
          >
            Continue <ChevronRight size={14} />
          </button>
        ) : (
          <button
            onClick={() =>
              onCreate({
                pickup: { type: pickupType, address: pickupType === "collect" ? pickupAddr : pickupCentre },
                destination: { type: destType, address: destType === "doorstep" ? destAddr : destCentre },
                recipient: { name: recName, phone: recPhone, pref: null, prefCentre: null },
                parcel: { category, description, weight: Number(weight), fragile, value: 0 },
                price,
              })
            }
            className="f-body text-sm px-4 py-2 font-medium flex-1"
            style={{ background: C.amber, color: C.ink, borderRadius: 4 }}
          >
            Book delivery
          </button>
        )}
      </div>
    </Card>
  );
}

function OrderRow({ order, onOpen }) {
  return (
    <button onClick={() => onOpen(order.id)} className="w-full text-left">
      <Card className="p-3 mb-2 flex items-center justify-between">
        <div>
          <div className="f-mono text-xs font-semibold mb-1" style={{ color: C.ink }}>{order.tracking}</div>
          <div className="f-body text-xs" style={{ color: C.slate }}>
            {order.pickup.address.split(",")[0]} <ArrowRight size={10} style={{ display: "inline", margin: "0 2px" }} /> {order.destination.address.split(",")[0]}
          </div>
        </div>
        <Pill tone={statusTone(order.status)}>{FLOW.find((f) => f.key === order.status)?.label || order.status}</Pill>
      </Card>
    </button>
  );
}

function SenderView({ orders, dispatch, openId, setOpenId }) {
  const [showForm, setShowForm] = useState(false);
  const mine = orders.filter((o) => o.sender.name === "You");
  const open = orders.find((o) => o.id === openId);

  if (open) {
    return (
      <div className="p-4">
        <button onClick={() => setOpenId(null)} className="f-body text-sm mb-3" style={{ color: C.slate }}>&larr; Back to my deliveries</button>
        <Card className="p-4">
          <Manifest order={open} />
        </Card>
        <Card className="p-4 mt-3">
          <SectionLabel>Recipient</SectionLabel>
          <div className="f-body text-sm mb-3" style={{ color: C.ink }}>{open.recipient.name} · {open.recipient.phone}</div>
          <div className="flex gap-2">
            <a href="tel:" className="flex-1 flex items-center justify-center gap-1.5 py-2 f-body text-xs font-medium" style={{ border: `1px solid ${C.line}`, borderRadius: 4, color: C.ink }}><PhoneCall size={13} /> Call recipient</a>
            <a href="#" className="flex-1 flex items-center justify-center gap-1.5 py-2 f-body text-xs font-medium" style={{ border: `1px solid ${C.line}`, borderRadius: 4, color: C.ink }}><MessageCircle size={13} /> WhatsApp</a>
          </div>
        </Card>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="p-4">
        <NewDeliveryForm
          onCancel={() => setShowForm(false)}
          onCreate={(payload) => {
            const id = crypto.randomUUID();
            let order = {
              id,
              tracking: genTracking(),
              createdAt: now(),
              sender: { name: "You", phone: "0722 000 111" },
              status: "PENDING_APPROVAL",
              agent: null,
              otp: genOtp(),
              events: [{ ts: now(), status: "CREATED", actor: "Sender", note: "Order created" }],
              ...payload,
            };
            order = pushEvent(order, "PENDING_APPROVAL", "System", "Awaiting admin approval");
            dispatch({ type: "ADD_ORDER", order });
            setShowForm(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="p-4">
      <button
        onClick={() => setShowForm(true)}
        className="w-full flex items-center justify-center gap-2 py-3 mb-4 f-body font-semibold text-sm"
        style={{ background: C.ink, color: C.paper, borderRadius: 4 }}
      >
        <Plus size={16} /> Send a parcel
      </button>
      <SectionLabel>My deliveries ({mine.length})</SectionLabel>
      {mine.length === 0 && <div className="f-body text-sm" style={{ color: C.slate }}>No deliveries yet.</div>}
      {mine.map((o) => <OrderRow key={o.id} order={o} onOpen={setOpenId} />)}
    </div>
  );
}

/* ---------------------------------------------------------------
   RECIPIENT VIEW — pick which "you" you are among mock recipients
--------------------------------------------------------------- */
function RecipientView({ orders, dispatch }) {
  const recipients = [...new Set(orders.map((o) => o.recipient.phone))];
  const [asPhone, setAsPhone] = useState(recipients[0]);
  const mine = orders.filter((o) => o.recipient.phone === asPhone);

  return (
    <div className="p-4">
      <SectionLabel>Viewing as recipient</SectionLabel>
      <select
        value={asPhone}
        onChange={(e) => setAsPhone(e.target.value)}
        className="f-body w-full px-3 py-2 text-sm outline-none mb-4"
        style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.card }}
      >
        {recipients.map((p) => {
          const o = orders.find((o) => o.recipient.phone === p);
          return <option key={p} value={p}>{o.recipient.name} · {p}</option>;
        })}
      </select>

      {mine.length === 0 && <div className="f-body text-sm" style={{ color: C.slate }}>No incoming parcels.</div>}

      {mine.map((o) => (
        <Card key={o.id} className="p-4 mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="f-mono text-xs font-semibold" style={{ color: C.ink }}>{o.tracking}</span>
            <Pill tone={statusTone(o.status)}>{FLOW.find((f) => f.key === o.status)?.label}</Pill>
          </div>
          <div className="f-body text-xs mb-3" style={{ color: C.slate }}>
            From {o.sender.name} · {o.pickup.address.split(",").pop().trim()}
          </div>

          {!o.recipient.pref && flowIndex(o.status) < flowIndex("OUT_FOR_DELIVERY") && (
            <div>
              <SectionLabel>How would you like to receive it?</SectionLabel>
              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => dispatch({ type: "SET_RECIPIENT_PREF", id: o.id, pref: "doorstep" })}
                  className="flex-1 py-2 f-body text-xs font-medium"
                  style={{ border: `1px solid ${C.line}`, borderRadius: 4, color: C.ink }}
                >Deliver to my address</button>
                <button
                  onClick={() => dispatch({ type: "SET_RECIPIENT_PREF", id: o.id, pref: "pickup_centre", centre: CENTRES[2] })}
                  className="flex-1 py-2 f-body text-xs font-medium"
                  style={{ border: `1px solid ${C.line}`, borderRadius: 4, color: C.ink }}
                >I'll collect from a centre</button>
              </div>
            </div>
          )}
          {o.recipient.pref && (
            <div className="f-body text-xs mb-2" style={{ color: C.slate }}>
              Preference: {o.recipient.pref === "doorstep" ? "Doorstep delivery" : `Pickup at ${o.recipient.prefCentre}`}
            </div>
          )}

          {flowIndex(o.status) >= flowIndex("OUT_FOR_DELIVERY") && o.status !== "DELIVERED" && (
            <div className="p-2.5 flex items-center justify-between" style={{ background: C.paperDim, borderRadius: 4 }}>
              <span className="f-body text-xs" style={{ color: C.ink }}>Your delivery code — give this to the agent</span>
              <span className="f-mono font-semibold text-sm" style={{ color: C.ink }}>{o.otp}</span>
            </div>
          )}
          {o.status === "DELIVERED" && (
            <div className="flex items-center gap-1.5 f-body text-xs font-medium" style={{ color: C.teal }}>
              <CheckCircle2 size={14} /> Delivered — thank you
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------
   ADMIN VIEW
--------------------------------------------------------------- */
function AdminView({ orders, dispatch }) {
  const [agentPick, setAgentPick] = useState({});
  const pending = orders.filter((o) => o.status === "PENDING_APPROVAL");
  const active = orders.filter((o) => !["PENDING_APPROVAL", "DELIVERED", "CANCELLED"].includes(o.status));
  const delivered = orders.filter((o) => o.status === "DELIVERED");
  const revenue = orders.filter((o) => o.status !== "CANCELLED").reduce((s, o) => s + o.price, 0);

  const stat = (label, value, tone) => (
    <Card className="p-3 flex-1">
      <div className="f-mono text-2xl font-semibold" style={{ color: tone || C.ink }}>{value}</div>
      <div className="f-body text-xs mt-0.5" style={{ color: C.slate }}>{label}</div>
    </Card>
  );

  return (
    <div className="p-4">
      <div className="flex gap-2 mb-4">
        {stat("Pending approval", pending.length, C.amberDeep)}
        {stat("Active", active.length, C.ink)}
        {stat("Delivered", delivered.length, C.teal)}
        {stat("Revenue (KES)", revenue.toLocaleString(), C.ink)}
      </div>

      {pending.length > 0 && (
        <>
          <SectionLabel>Pending approval</SectionLabel>
          {pending.map((o) => (
            <Card key={o.id} className="p-3 mb-2">
              <div className="flex items-center justify-between mb-1.5">
                <span className="f-mono text-xs font-semibold" style={{ color: C.ink }}>{o.tracking}</span>
                <span className="f-mono text-xs" style={{ color: C.slate }}>KES {o.price}</span>
              </div>
              <div className="f-body text-xs mb-2" style={{ color: C.slate }}>
                {o.sender.name} &rarr; {o.recipient.name} · {o.parcel.description}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => dispatch({ type: "ADMIN_APPROVE", id: o.id })}
                  className="flex-1 py-1.5 f-body text-xs font-medium"
                  style={{ background: C.ink, color: C.paper, borderRadius: 4 }}
                >Approve</button>
                <button
                  onClick={() => dispatch({ type: "ADMIN_CANCEL", id: o.id })}
                  className="flex-1 py-1.5 f-body text-xs font-medium"
                  style={{ border: `1px solid ${C.line}`, borderRadius: 4, color: C.red }}
                >Reject</button>
              </div>
            </Card>
          ))}
        </>
      )}

      <SectionLabel>Operations</SectionLabel>
      {active.map((o) => (
        <Card key={o.id} className="p-3 mb-2">
          <div className="flex items-center justify-between mb-1.5">
            <span className="f-mono text-xs font-semibold" style={{ color: C.ink }}>{o.tracking}</span>
            <Pill tone={statusTone(o.status)}>{FLOW.find((f) => f.key === o.status)?.label}</Pill>
          </div>
          <div className="f-body text-xs mb-2" style={{ color: C.slate }}>
            {o.sender.name} &rarr; {o.recipient.name} · {o.agent ? `Agent: ${o.agent}` : "No agent assigned"}
          </div>
          {o.status === "APPROVED" && (
            <div className="flex gap-2">
              <select
                value={agentPick[o.id] || AGENTS[0]}
                onChange={(e) => setAgentPick({ ...agentPick, [o.id]: e.target.value })}
                className="f-body flex-1 px-2 py-1.5 text-xs outline-none"
                style={{ border: `1px solid ${C.line}`, borderRadius: 4 }}
              >
                {AGENTS.map((a) => <option key={a}>{a}</option>)}
              </select>
              <button
                onClick={() => dispatch({ type: "ADMIN_ASSIGN", id: o.id, agent: agentPick[o.id] || AGENTS[0] })}
                className="px-3 py-1.5 f-body text-xs font-medium"
                style={{ background: C.amber, color: C.ink, borderRadius: 4 }}
              >Assign</button>
            </div>
          )}
        </Card>
      ))}
      {active.length === 0 && <div className="f-body text-sm" style={{ color: C.slate }}>Nothing in progress.</div>}
    </div>
  );
}

/* ---------------------------------------------------------------
   AGENT VIEW
--------------------------------------------------------------- */
function AgentView({ orders, dispatch }) {
  const [agent, setAgent] = useState(AGENTS[0]);
  const [otpInput, setOtpInput] = useState({});
  const [err, setErr] = useState({});
  const jobs = orders.filter((o) => o.agent === agent && !["DELIVERED", "CANCELLED"].includes(o.status));

  const nextAction = (o) => {
    switch (o.status) {
      case "AGENT_ASSIGNED": return { label: "Confirm parcel collected", next: "COLLECTED", note: "Parcel collected from sender" };
      case "COLLECTED": return { label: "Mark in transit", next: "IN_TRANSIT", note: "Dispatched toward destination" };
      case "IN_TRANSIT": return { label: "Start delivery", next: "OUT_FOR_DELIVERY", note: "Agent en route with parcel" };
      default: return null;
    }
  };

  return (
    <div className="p-4">
      <SectionLabel>Logged in as</SectionLabel>
      <select
        value={agent}
        onChange={(e) => setAgent(e.target.value)}
        className="f-body w-full px-3 py-2 text-sm outline-none mb-4"
        style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.card }}
      >
        {AGENTS.map((a) => <option key={a}>{a}</option>)}
      </select>

      <SectionLabel>Today's jobs ({jobs.length})</SectionLabel>
      {jobs.length === 0 && <div className="f-body text-sm" style={{ color: C.slate }}>No jobs assigned.</div>}

      {jobs.map((o) => {
        const action = nextAction(o);
        return (
          <Card key={o.id} className="p-3 mb-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="f-mono text-xs font-semibold" style={{ color: C.ink }}>{o.tracking}</span>
              <Pill tone={statusTone(o.status)}>{FLOW.find((f) => f.key === o.status)?.label}</Pill>
            </div>
            <div className="f-body text-xs mb-2 flex items-center gap-1" style={{ color: C.slate }}>
              <Navigation size={11} />
              {flowIndex(o.status) < flowIndex("COLLECTED") ? o.pickup.address : o.destination.address}
            </div>
            <div className="flex gap-2 mb-2">
              <a href="tel:" className="flex-1 flex items-center justify-center gap-1 py-1.5 f-body text-xs" style={{ border: `1px solid ${C.line}`, borderRadius: 4, color: C.ink }}><PhoneCall size={12} /> Call</a>
              <a href="#" className="flex-1 flex items-center justify-center gap-1 py-1.5 f-body text-xs" style={{ border: `1px solid ${C.line}`, borderRadius: 4, color: C.ink }}><MessageCircle size={12} /> WhatsApp</a>
            </div>

            {action && (
              <button
                onClick={() => dispatch({ type: "AGENT_ADVANCE", id: o.id, status: action.next, actor: agent, note: action.note })}
                className="w-full py-2 f-body text-xs font-medium"
                style={{ background: C.ink, color: C.paper, borderRadius: 4 }}
              >{action.label}</button>
            )}

            {o.status === "OUT_FOR_DELIVERY" && (
              <div className="mt-2">
                <div className="flex gap-2">
                  <input
                    value={otpInput[o.id] || ""}
                    onChange={(e) => setOtpInput({ ...otpInput, [o.id]: e.target.value })}
                    placeholder="Enter recipient's 6-digit code"
                    className="f-mono flex-1 px-2 py-1.5 text-xs outline-none"
                    style={{ border: `1px solid ${C.line}`, borderRadius: 4 }}
                  />
                  <button
                    onClick={() => {
                      if ((otpInput[o.id] || "") === o.otp) {
                        setErr({ ...err, [o.id]: null });
                        dispatch({ type: "AGENT_DELIVER", id: o.id, actor: agent });
                      } else {
                        setErr({ ...err, [o.id]: "Code doesn't match" });
                      }
                    }}
                    className="px-3 py-1.5 f-body text-xs font-medium"
                    style={{ background: C.teal, color: "#fff", borderRadius: 4 }}
                  >Confirm</button>
                </div>
                {err[o.id] && <div className="f-body text-xs mt-1 flex items-center gap-1" style={{ color: C.red }}><AlertCircle size={11} /> {err[o.id]}</div>}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------
   PUBLIC TRACK VIEW
--------------------------------------------------------------- */
function TrackView({ orders }) {
  const [query, setQuery] = useState("");
  const found = orders.find((o) => o.tracking.toLowerCase() === query.trim().toLowerCase());

  return (
    <div className="p-4">
      <SectionLabel>Track a parcel</SectionLabel>
      <div className="flex gap-2 mb-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="DLV-KEN-2026-000184"
          className="f-mono flex-1 px-3 py-2 text-sm outline-none"
          style={{ border: `1px solid ${C.line}`, borderRadius: 4, background: C.card }}
        />
        <button className="px-3 f-body text-sm font-medium" style={{ background: C.ink, color: C.paper, borderRadius: 4 }}>
          <Search size={15} />
        </button>
      </div>

      {query && !found && (
        <div className="f-body text-sm" style={{ color: C.slate }}>No order found for that tracking number.</div>
      )}

      {found && (
        <Card className="p-4">
          <Manifest order={found} />
        </Card>
      )}

      {!query && (
        <div className="f-body text-xs" style={{ color: C.slate }}>
          Try one of the seeded numbers, e.g. <span className="f-mono">{orders[1]?.tracking}</span>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------
   REDUCER
--------------------------------------------------------------- */
function reducer(orders, action) {
  const upd = (id, fn) => orders.map((o) => (o.id === id ? fn(o) : o));
  switch (action.type) {
    case "ADD_ORDER":
      return [action.order, ...orders];
    case "ADMIN_APPROVE":
      return upd(action.id, (o) => pushEvent(o, "APPROVED", "Admin", "Order approved"));
    case "ADMIN_CANCEL":
      return upd(action.id, (o) => pushEvent(o, "CANCELLED", "Admin", "Order rejected"));
    case "ADMIN_ASSIGN":
      return upd(action.id, (o) => ({ ...pushEvent(o, "AGENT_ASSIGNED", "Admin", `Assigned to ${action.agent}`), agent: action.agent }));
    case "AGENT_ADVANCE":
      return upd(action.id, (o) => pushEvent(o, action.status, action.actor, action.note));
    case "AGENT_DELIVER":
      return upd(action.id, (o) => pushEvent(pushEvent(o, "DELIVERED", action.actor, "Confirmed with recipient code"), "COMPLETED", "System", "Transaction closed"));
    case "SET_RECIPIENT_PREF":
      return upd(action.id, (o) => ({
        ...o,
        recipient: { ...o.recipient, pref: action.pref, prefCentre: action.centre || null },
        destination: action.pref === "pickup_centre"
          ? { type: "pickup_centre", address: action.centre }
          : o.destination,
      }));
    default:
      return orders;
  }
}

/* ---------------------------------------------------------------
   APP
--------------------------------------------------------------- */
export default function App() {
  const [orders, setOrders] = useState(() => seedOrders());
  const [role, setRole] = useState("sender");
  const [openId, setOpenId] = useState(null);
  const dispatch = (action) => setOrders((prev) => reducer(prev, action));

  return (
    <div className="min-h-screen f-body" style={{ background: C.paper }}>
      {FONTS}
      <div className="max-w-md mx-auto" style={{ minHeight: "100vh", background: C.paper }}>
        <div className="px-4 pt-5 pb-3" style={{ borderBottom: `1px solid ${C.line}` }}>
          <div className="flex items-baseline gap-2">
            <span className="f-display font-bold text-xl tracking-tight" style={{ color: C.ink }}>TUMA</span>
            <span className="f-mono text-xs" style={{ color: C.amberDeep }}>PROTOTYPE</span>
          </div>
          <div className="f-body text-xs mt-0.5" style={{ color: C.slate }}>Delivery operations platform</div>
        </div>

        <RoleTabs role={role} setRole={(r) => { setRole(r); setOpenId(null); }} />

        {role === "sender" && <SenderView orders={orders} dispatch={dispatch} openId={openId} setOpenId={setOpenId} />}
        {role === "recipient" && <RecipientView orders={orders} dispatch={dispatch} />}
        {role === "admin" && <AdminView orders={orders} dispatch={dispatch} />}
        {role === "agent" && <AgentView orders={orders} dispatch={dispatch} />}
        {role === "track" && <TrackView orders={orders} />}
      </div>
    </div>
  );
}
