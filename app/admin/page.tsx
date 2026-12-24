"use client";
import { useEffect, useState } from "react";
import { api } from "../ui";
import { Config, days, styles } from "../data";
export default function Admin() {
  const [data, D] = useState<any>(),
    [tab, T] = useState("Agenda"),
    [message, M] = useState(""),
    [day, Y] = useState(""),
    [style, S] = useState(styles[0]);
  async function refresh() {
    let x = await api("admin");
    D(x.error ? null : x);
  }
  useEffect(() => {
    refresh();
  }, []);
  async function act(a: string, p: any = {}) {
    const x = await api(a, p);
    if (x.error) return M(x.error);
    await refresh();
    M(a === "save" ? "Modifications enregistrées." : "");
  }
  const c: Config = data?.config;
  function update(p: Partial<Config>) {
    D({ ...data, config: { ...c, ...p } });
    M("Modifications à enregistrer");
  }
  const list: any[] =
      data?.bookings.sort((a: any, b: any) =>
        (a.day + a.time).localeCompare(b.day + b.time),
      ) || [],
    live = list.filter((b) => !b.cancelled);
  return (
    <main className="max-w-4xl mx-auto p-6">
      <a href="/">← MK Nail’s</a>
      <h2>Espace salon</h2>
      {!c ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            act("login", Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          <label>
            Mot de passe
            <input name="password" type="password" required />
          </label>
          <button className="btn">Se connecter</button>
        </form>
      ) : (
        <>
          <div className="line flex-wrap">
            <b>
              {live.length} rendez-vous ·{" "}
              {live.reduce((v, b) => v + b.total, 0)} € estimés
            </b>
            <button onClick={() => act("logout")}>Déconnexion</button>
          </div>
          <div className="filters">
            {[
              "Agenda",
              "Clientes",
              "Avis",
              "Prestations",
              "Disponibilités",
              "Contact",
              "Photos",
            ].map((t) => (
              <button
                key={t}
                className={"chip " + (t === tab ? "on" : "")}
                onClick={() => T(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === "Agenda" && (
            <>
              <label>
                Filtrer par date
                <input
                  type="date"
                  value={day}
                  onChange={(e) => Y(e.target.value)}
                />
              </label>
              <button onClick={refresh}>Actualiser</button>
              {!list.filter((b) => !day || b.day === day).length && (
                <p>Aucun rendez-vous.</p>
              )}
              {list
                .filter((b) => !day || b.day === day)
                .map((b) => (
                  <div className="line flex-wrap" key={b.id}>
                    <div>
                      <b>
                        {b.day} · {b.time} · {b.first} {b.last}
                      </b>
                      <br />
                      {b.phone} · {b.email}
                      <br />
                      {b.title} · {b.total} €<br />
                      {b.note}
                    </div>
                    {b.cancelled ? (
                      "Annulé"
                    ) : (
                      <button
                        onClick={() =>
                          confirm("Annuler ?") && act("cancel", { id: b.id })
                        }
                      >
                        Annuler
                      </button>
                    )}
                  </div>
                ))}
            </>
          )}
          {tab === "Clientes" && (
            <>
              {!list.length && "Aucune cliente."}
              {Array.from(new Set(list.map((b) => b.email))).map((email) => {
                const visits = list.filter((b) => b.email === email),
                  b = visits.at(-1);
                return (
                  <details key={email}>
                    <summary>
                      {b.first} {b.last}
                    </summary>
                    {email} · {b.phone}
                    {visits.map((v) => (
                      <p key={v.id}>
                        {v.day} · {v.title} {v.cancelled ? "(annulé)" : ""}
                      </p>
                    ))}
                  </details>
                );
              })}
            </>
          )}
          {tab === "Avis" && (
            <>
              {!data.reviews.length && "Aucun avis."}
              {data.reviews.map((r: any) => (
                <div className="line flex-wrap" key={r.id}>
                  {r.first} · {r.stars}/5 · {r.text}
                  {!r.approved && (
                    <button onClick={() => act("approve", { id: r.id })}>
                      Publier
                    </button>
                  )}
                  <button onClick={() => act("remove", { id: r.id })}>
                    Supprimer
                  </button>
                </div>
              ))}
            </>
          )}
          {tab === "Prestations" &&
            c.services.map((p, i) => (
              <div key={i} className="grid gap-3 grid-cols-2 sm:grid-cols-4">
                <label className="col-span-2">
                  {p.cat}
                  <input
                    value={p.name}
                    onChange={(e) => {
                      p.name = e.target.value;
                      update({});
                    }}
                  />
                </label>
                {(["price", "minutes"] as const).map((k) => (
                  <label key={k}>
                    {k === "price" ? "Prix (€)" : "Minutes"}
                    <input
                      type="number"
                      value={p[k]}
                      onChange={(e) => {
                        p[k] = Number(e.target.value);
                        update({});
                      }}
                    />
                  </label>
                ))}
              </div>
            ))}
          {tab === "Disponibilités" && (
            <>
              Horaires au format 09:00-18:00. Laisser vide les jours de
              fermeture.
              {days.map((n, i) => (
                <label key={n}>
                  {n}
                  <input
                    value={c.hours[i]}
                    onChange={(e) => {
                      c.hours[i] = e.target.value;
                      update({});
                    }}
                  />
                </label>
              ))}
              <label>
                Fermetures et vacances · ajouter chaque date
                <input
                  type="date"
                  onChange={(e) =>
                    update({ closed: c.closed + " " + e.target.value })
                  }
                />
                <textarea
                  value={c.closed}
                  onChange={(e) => update({ closed: e.target.value })}
                />
              </label>
              <label>
                Préavis de modification ou annulation (heures)
                <input
                  type="number"
                  value={c.notice}
                  onChange={(e) =>
                    update({ notice: Math.max(0, +e.target.value) })
                  }
                />
              </label>
            </>
          )}
          {tab === "Contact" &&
            (
              ["phone", "email", "instagram", "facebook", "whatsapp"] as const
            ).map((k, i) => (
              <label key={k}>
                {
                  [
                    "Téléphone",
                    "E-mail",
                    "Instagram (https://…)",
                    "Facebook (https://…)",
                    "WhatsApp (336…)",
                  ][i]
                }
                <input
                  value={c[k]}
                  onChange={(e) => update({ [k]: e.target.value })}
                />
              </label>
            ))}
          {tab === "Photos" && (
            <>
              <select onChange={(e) => S(e.target.value)}>
                {styles.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    const img = await createImageBitmap(f),
                      canvas = document.createElement("canvas"),
                      ratio = Math.min(
                        1,
                        1080 / Math.max(img.width, img.height),
                      );
                    canvas.width = img.width * ratio;
                    canvas.height = img.height * ratio;
                    canvas
                      .getContext("2d")!
                      .drawImage(img, 0, 0, canvas.width, canvas.height);
                    update({
                      photos: [
                        { style, url: canvas.toDataURL("image/webp", 0.84) },
                        ...c.photos,
                      ],
                    });
                  } catch {
                    M("Image non lisible");
                  }
                }}
              />
              {c.photos.map((p, i) => (
                <div className="line" key={i}>
                  <img width="80" src={p.url} alt="" />
                  {p.style}
                  <button
                    onClick={() =>
                      update({ photos: c.photos.filter((_, j) => i !== j) })
                    }
                  >
                    Retirer
                  </button>
                </div>
              ))}
            </>
          )}
          {!["Agenda", "Clientes", "Avis"].includes(tab) && (
            <button
              className="btn"
              onClick={() => act("save", { config: c, version: data.version })}
            >
              Enregistrer
            </button>
          )}
        </>
      )}
      <p role="status">{message}</p>
    </main>
  );
}
