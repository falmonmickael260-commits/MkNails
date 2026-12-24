"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Config, money, address } from "./data";
export async function api(action: string, body: any = {}) {
  try {
    return await (
      await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, action }),
      })
    ).json();
  } catch {
    return { error: "Connexion interrompue" };
  }
}
export function Modal({
  close,
  children,
  wide = false,
}: {
  close: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      className={wide ? "wide" : ""}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="panel">
        <button aria-label="Fermer" className="close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
const today = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
export function Booking({
  c,
  index,
  code,
}: {
  c: Config;
  index: number;
  code: string;
}) {
  const [step, S] = useState(code ? 5 : 0),
    [items, I] = useState<number[]>(index < 0 ? [] : [index]),
    [day, D] = useState(today()),
    [time, T] = useState(""),
    [slots, A] = useState<string[] | null>(null),
    [info, F] = useState<any>({ note: "" }),
    [error, E] = useState(""),
    [key, K] = useState(code),
    [busy, B] = useState(false),
    [sent, M] = useState(false);
  const services = items.map((i) => c.services[i]),
    total = services.reduce((v, p) => v + p.price, 0),
    duration = services.reduce((v, p) => v + p.minutes, 0);
  useEffect(() => {
    if (code)
      api("lookup", { key: code }).then((x) => {
        if (x.error) return E(x.error);
        F(x);
        I(x.items);
        T(x.time);
        D(x.day);
      });
  }, [code]);
  useEffect(() => {
    if (step !== 1 || !day) return;
    let live = true;
    const refresh = () =>
      api("slots", { items, day, key }).then((x) => {
        if (live) {
          A(x.slots || []);
          E(x.error || "");
          T((v) => (x.slots?.includes(v) ? v : ""));
        }
      });
    refresh();
    const id = setInterval(refresh, 6000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [step, day, items, key]);
  function go(n: number) {
    E("");
    S(n);
    document.querySelector("dialog")?.scrollTo(0, 0);
  }
  async function submit(cancel = false) {
    B(true);
    const x = await api(cancel ? "cancel" : "book", {
      ...info,
      key,
      items,
      day,
      time,
      total,
      duration,
    });
    B(false);
    if (x.error) return E(x.error);
    if (cancel) {
      history.replaceState(null, "", "/");
      go(6);
    } else {
      K(x.key);
      M(x.sent);
      history.replaceState(null, "", "/#rdv=" + x.key);
      go(4);
    }
  }
  return (
    <>
      <small>
        MK Nail’s · {step < 4 ? "Étape " + (step + 1) + " / 4" : "Valence"}
      </small>
      <h3>
        {
          [
            "Vos prestations",
            "Date et heure",
            "Vos coordonnées",
            "Votre rendez-vous",
            "Rendez-vous confirmé",
            "Gérer mon rendez-vous",
            "Rendez-vous annulé",
          ][step]
        }
      </h3>
      {step === 0 &&
        c.services.map((p, i) => (
          <label className="line" key={i}>
            <input
              type="checkbox"
              checked={items.includes(i)}
              onChange={() =>
                I(
                  items.includes(i)
                    ? items.filter((j) => j !== i)
                    : [...items, i],
                )
              }
            />
            <span className="grow">
              {p.name} · {p.minutes} min
            </span>
            {money(i, p.price)}
          </label>
        ))}
      {step === 1 && (
        <>
          <label>
            Date souhaitée
            <input
              type="date"
              min={today()}
              value={day}
              onChange={(e) => {
                D(e.target.value);
                A(null);
                T("");
              }}
            />
          </label>
          <div className="flex flex-wrap gap-2 my-5">
            {!day
              ? "Choisissez une date"
              : !slots
                ? "Recherche…"
                : !slots.length
                  ? "Aucun créneau disponible. Choisissez un autre jour."
                  : slots.map((v) => (
                      <button
                        key={v}
                        className={"chip " + (time === v ? "on" : "")}
                        onClick={() => T(v)}
                      >
                        {v}
                      </button>
                    ))}
          </div>
        </>
      )}
      {step === 2 && (
        <form
          id="customer"
          onSubmit={(e) => {
            e.preventDefault();
            go(3);
          }}
        >
          {Object.entries({
            first: "Prénom",
            last: "Nom",
            phone: "Téléphone",
            email: "E-mail",
            note: "Commentaire (facultatif)",
          }).map(([k, label]) => (
            <label key={k}>
              {label}
              <input
                required={k !== "note"}
                type={k === "email" ? "email" : k === "phone" ? "tel" : "text"}
                pattern={k === "phone" ? "[+0-9 .\\(\\)\\-]{8,22}" : undefined}
                maxLength={k === "note" ? 600 : 80}
                value={info[k] || ""}
                onChange={(e) => F({ ...info, [k]: e.target.value })}
              />
            </label>
          ))}
        </form>
      )}
      {step >= 3 && step < 6 && items.length > 0 && (
        <div className="my-5">
          <b>
            {day.split("-").reverse().join("/")} à {time}
          </b>
          <p>
            {step === 5 ? info.title : services.map((p) => p.name).join(", ")}
          </p>
          {info.first} {info.last}
          <br />
          {info.phone} · {info.email}
          <p>{info.note}</p>
          {address}
          <p>
            Modification et annulation jusqu’à {c.notice} h avant la séance.
          </p>
        </div>
      )}
      {step < 6 && (
        <div className="line">
          Total · {step === 5 ? info.end - info.start : duration} min{" "}
          <b>{step === 5 ? info.total : total} €</b>
        </div>
      )}
      {items.includes(11) && step < 4 && (
        <p>
          Nail Art calculé pour un ongle. Motif et supplément éventuel à
          convenir au salon.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="flex gap-4 mt-4 flex-wrap">
        {step > 0 && step < 4 && (
          <button onClick={() => go(step - 1)}>Retour</button>
        )}
        {step < 4 &&
          (step === 2 ? (
            <button className="btn" type="submit" form="customer">
              Continuer
            </button>
          ) : (
            <button
              className="btn"
              disabled={busy || !items.length || (step === 1 && !time)}
              onClick={() => (step === 3 ? submit() : go(step + 1))}
            >
              {step === 3 ? "Confirmer le rendez-vous" : "Continuer"}
            </button>
          ))}
        {step === 4 && (
          <>
            <span className="check">✓</span>
            {sent ? "E-mail envoyé." : "Aucun e-mail envoyé."} Conservez ce lien
            privé pour gérer votre rendez-vous.
            <input
              readOnly
              onFocus={(e) => e.target.select()}
              value={location.origin + "/#rdv=" + key}
            />
            <button
              onClick={() =>
                navigator.clipboard
                  .writeText(location.origin + "/#rdv=" + key)
                  .then((e) => E("Lien copié"))
                  .catch(() => E("Copiez le lien ci-dessus"))
              }
            >
              Copier le lien
            </button>
            <button
              onClick={() => {
                F({
                  ...info,
                  title: services.map((p) => p.name).join(", "),
                  start: 0,
                  end: duration,
                  total,
                });
                go(5);
              }}
            >
              Gérer
            </button>
          </>
        )}
        {step === 5 && info.first && (
          <>
            <button className="btn" onClick={() => go(0)}>
              Modifier
            </button>
            <button
              disabled={busy}
              onClick={() =>
                confirm("Annuler ce rendez-vous ?") && submit(true)
              }
            >
              Annuler le rendez-vous
            </button>
          </>
        )}
      </div>
    </>
  );
}
export function Review() {
  const [stars, R] = useState(5),
    [message, M] = useState("");
  return (
    <>
      <h3>Votre avis</h3>
      {message === "Merci ! Votre avis attend la validation du salon." ? (
        message
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const x = await api("review", {
              stars,
              ...Object.fromEntries(new FormData(e.currentTarget)),
            });
            M(x.error || "Merci ! Votre avis attend la validation du salon.");
          }}
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              className="text-3xl"
              aria-label={i + " sur 5"}
              onClick={() => R(i)}
            >
              {i <= stars ? "★" : "☆"}
            </button>
          ))}
          <input name="first" placeholder="Prénom" required />
          <textarea
            name="text"
            placeholder="Votre expérience"
            required
            maxLength={600}
          />
          <button className="btn">Envoyer mon avis</button>
          {message}
        </form>
      )}
    </>
  );
}
