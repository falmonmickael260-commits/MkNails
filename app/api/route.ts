import { createClient } from "@supabase/supabase-js";
import { DateTime } from "luxon";
import { z } from "zod";
import fs from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { initial, Config, address } from "../data";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
const env = process.env,
  file = ".mk.json",
  hash = (s: string) => createHash("sha256").update(s).digest("hex");
const db = env.SUPABASE_URL
  ? createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;
const local = () =>
  fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : { version: 0 };
const now = () => DateTime.now().setZone("Europe/Paris");
const date = (d: string) => DateTime.fromISO(d, { zone: "Europe/Paris" });
const small = z.string().trim().min(1).max(80);
const person = z.object({
  first: small,
  last: small,
  phone: z.string().regex(/^\+?[\d .()-]{8,22}$/),
  email: z.email().max(200),
  note: z.string().max(600).default(""),
});
type Booking = z.infer<typeof person> & {
  id: string;
  key: string;
  day: string;
  time: string;
  start: number;
  end: number;
  title: string;
  total: number;
  items: number[];
  cancelled: boolean;
};
type State = {
  config: Config;
  bookings: Booking[];
  reviews: {
    first: string;
    text: string;
    stars: number;
    id: string;
    approved: boolean;
    day: string;
  }[];
};
const limits = new Map<string, number>();
export async function POST(req: NextRequest) {
  const out = (v: unknown) =>
    Response.json(v, { headers: { "Cache-Control": "no-store" } });
  const fail = (error: string) => out({ error });
  try {
    if (
      !req.headers.get("content-type")?.startsWith("application/json") ||
      Number(req.headers.get("content-length")) > 3500000
    )
      return fail("Requête invalide");
    if (!db && env.VERCEL) return fail("Base à configurer");
    const b = await req.json(),
      a = b.action,
      jar = await cookies(),
      token = jar.get("mk")?.value;
    const ip = req.headers.get("x-real-ip") || "local";
    if (!["public", "slots", "admin"].includes(a)) {
      const k = ip + ":" + Math.floor(Date.now() / 60000);
      if (limits.size > 10000) limits.clear();
      limits.set(k, (limits.get(k) || 0) + 1);
      if (limits.get(k)! > 25) return fail("Réessayez dans une minute.");
    }
    const secret = env.DEMO_PASSWORD,
      session = secret ? hash("session" + secret) : "";
    if (a === "logout") {
      jar.delete("mk");
      return out({});
    }
    if (a === "login") {
      let value = "";
      if (db) {
        const auth = createClient(env.SUPABASE_URL!, env.SUPABASE_ANON_KEY!, {
          auth: { persistSession: false },
        });
        const { data } = await auth.auth.signInWithPassword({
          email: env.ADMIN_EMAIL!,
          password: b.password,
        });
        value = data.session?.access_token || "";
      } else if (secret && b.password === secret) value = session;
      if (!value) return fail("Accès refusé");
      jar.set("mk", value, {
        httpOnly: true,
        sameSite: "strict",
        secure: !!env.VERCEL,
        maxAge: 3600,
        path: "/",
      });
      return out({});
    }
    const admin =
      !!token &&
      (db
        ? !!env.ADMIN_EMAIL &&
          (await db.auth.getUser(token)).data.user?.email === env.ADMIN_EMAIL
        : token === session);
    const row = db
      ? (
          await db
            .from("mk_salon")
            .select("*")
            .eq("id", 1)
            .single()
            .throwOnError()
        ).data
      : local();
    const s: State = row.body || { config: initial, bookings: [], reviews: [] },
      c = s.config,
      t = now();
    let result: any = {},
      mail: Booking | undefined;
    if (a === "public")
      return out({ config: c, reviews: s.reviews.filter((r) => r.approved) });
    const old = s.bookings.find(
      (x) =>
        !x.cancelled &&
        ((b.key && x.key === hash(b.key)) || (admin && x.id === b.id)),
    );
    if (a === "lookup")
      return old ? out(old) : fail("Lien invalide ou rendez-vous annulé");
    if (["cancel", "book", "slots"].includes(a)) {
      if ((b.key || a === "cancel") && !old)
        return fail("Rendez-vous introuvable");
      if (
        old &&
        !admin &&
        date(old.day + "T" + old.time).diff(t, "hours").hours < c.notice
      )
        return fail("Délai dépassé. Contactez le salon.");
      if (a === "cancel") {
        old!.cancelled = true;
        mail = old;
      } else {
        const items = z
          .array(z.int().min(0).max(13))
          .min(1)
          .max(14)
          .parse(b.items);
        if (new Set(items).size !== items.length)
          return fail("Sélection invalide");
        const services = items.map((i) => c.services[i]),
          duration = services.reduce((v, p) => v + p.minutes, 0),
          total = services.reduce((v, p) => v + p.price, 0);
        const d = date(z.iso.date().parse(b.day)),
          hours = c.hours[d.weekday % 7],
          slots: string[] = [];
        if (
          hours &&
          !c.closed.includes(b.day) &&
          d.diff(t, "days").days <= 180
        ) {
          const [from, to] = hours.split("-").map((x) => date(b.day + "T" + x));
          for (
            let cur = from;
            cur.plus({ minutes: duration }) <= to;
            cur = cur.plus({ minutes: 15 })
          ) {
            const start = cur.hour * 60 + cur.minute;
            if (
              cur > t &&
              !s.bookings.some(
                (x) =>
                  x !== old &&
                  !x.cancelled &&
                  x.day === b.day &&
                  x.start < start + duration &&
                  x.end > start,
              )
            )
              slots.push(cur.toFormat("HH:mm"));
          }
        }
        if (a === "slots") return out({ slots });
        if (
          !slots.includes(b.time) ||
          total !== b.total ||
          duration !== b.duration
        )
          return fail(
            "Disponibilité ou tarif modifié. Vérifiez votre sélection.",
          );
        const key = randomUUID(),
          start = Number(b.time.slice(0, 2)) * 60 + Number(b.time.slice(3));
        mail = {
          ...person.parse(b),
          id: old?.id || randomUUID(),
          key: hash(key),
          day: b.day,
          time: b.time,
          start,
          end: start + duration,
          title: services.map((p) => p.name).join(", "),
          total,
          items,
          cancelled: false,
        };
        if (old) Object.assign(old, mail);
        else s.bookings.push(mail);
        result = { key };
      }
    } else if (a === "review")
      s.reviews.unshift({
        ...z
          .object({
            first: small,
            text: z.string().trim().min(2).max(600),
            stars: z.int().min(1).max(5),
          })
          .parse(b),
        day: t.toISODate()!,
        approved: false,
        id: randomUUID(),
      });
    else if (!admin) return fail("Connexion requise");
    else if (a === "admin") return out({ ...s, version: row.version });
    else if (a === "save") {
      if (b.version !== row.version)
        return fail("Données modifiées, rechargez la page.");
      const config: Config = b.config;
      if (
        !/^\d*$/.test(config.whatsapp) ||
        [config.instagram, config.facebook].some(
          (x) => x && !x.startsWith("https://"),
        ) ||
        config.services.length !== 14 ||
        config.services.some(
          (x) =>
            !Number.isInteger(x.minutes) || x.minutes < 1 || !(x.price >= 0),
        ) ||
        config.hours.length !== 7 ||
        config.hours.some(
          (x) =>
            x &&
            (!/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/.test(x) ||
              x.slice(0, 5) >= x.slice(6)),
        ) ||
        config.photos.some(
          (p) => !/^([/]\d.webp|data:image\/webp;base64,)/.test(p.url),
        )
      )
        return fail("Vérifiez les tarifs, horaires et liens.");
      s.config = config;
    } else if (a === "approve")
      s.reviews.forEach((r) => {
        if (r.id === b.id) r.approved = true;
      });
    else if (a === "remove") s.reviews = s.reviews.filter((r) => r.id !== b.id);
    else return fail("Action inconnue");
    const update = { body: s, version: row.version + 1 };
    if (db) {
      const { data } = await db
        .from("mk_salon")
        .update(update)
        .eq("id", 1)
        .eq("version", row.version)
        .select("id")
        .throwOnError();
      if (!data.length) return fail("Agenda actualisé, réessayez.");
    } else {
      if (local().version !== row.version)
        return fail("Actualisez votre sélection");
      fs.writeFileSync(file + ".tmp", JSON.stringify(update), { mode: 0o600 });
      fs.renameSync(file + ".tmp", file);
    }
    if (mail && env.RESEND_API_KEY && env.SITE_URL && env.MAIL_FROM) {
      result.sent = await fetch("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(6000),
        headers: {
          Authorization: "Bearer " + env.RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.MAIL_FROM,
          to: mail.email,
          subject:
            "MK Nail’s — Rendez-vous " +
            (mail.cancelled ? "annulé" : "confirmé"),
          text: [
            mail.title,
            mail.day,
            mail.time,
            mail.total + " €",
            address,
            result.key ? env.SITE_URL + "/#rdv=" + result.key : "",
          ].join("\n"),
        }),
      })
        .then((r) => r.ok)
        .catch(() => false);
    }
    return out(result);
  } catch (e) {
    return fail(
      e instanceof z.ZodError
        ? "Vérifiez les champs du formulaire."
        : "Opération impossible. Vérifiez la configuration.",
    );
  }
}
