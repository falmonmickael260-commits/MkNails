"use client";
import { Simulation } from "./simulation";
const demo = process.env.NEXT_PUBLIC_PAGES === "yes";
import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Menu,
  X,
  Plus,
  Minus,
  MapPin,
} from "lucide-react";
import { FaInstagram, FaWhatsapp, FaFacebookF } from "react-icons/fa";
import { initial, cats, styles, days, money, address, maps } from "./data";
import { Modal, Booking, Review, api } from "./ui";
const nav = [
    "Accueil",
    "Le salon",
    "Prestations",
    "Galerie",
    "Avis",
    "Contact",
  ],
  ids = ["accueil", "salon", "prestations", "galerie", "avis", "contact"];
function Logo() {
  return (
    <span className="logo">
      MK<sup>✦</sup>
      <em>NAIL’S</em>
    </span>
  );
}
export default function Home() {
  const [c, C] = useState(initial),
    [reviews, R] = useState<any[]>([]),
    [ri, V] = useState(0),
    [menu, U] = useState(false),
    [active, H] = useState(0),
    [modal, M] = useState(""),
    [index, I] = useState(-1),
    [key, K] = useState(""),
    [slide, S] = useState(0),
    [cat, A] = useState(0),
    [filter, F] = useState("Toutes"),
    [photo, P] = useState(0);
  const photos = c.photos.filter(
      (p) => filter === "Toutes" || filter === p.style,
    ),
    r = reviews[ri];
  function book(i = -1) {
    I(i);
    K("");
    U(false);
    M("booking");
  }
  useEffect(() => {
    if (demo) return;
    api("public").then((x) => {
      if (x.config) {
        C(x.config);
        R(x.reviews);
      }
    });
    if (location.hash.startsWith("#rdv=")) {
      K(location.hash.slice(5));
      M("booking");
    }
    const media = gsap.matchMedia();
    media.add(
      "(hover:hover) and (prefers-reduced-motion:no-preference)",
      () => {
        const move = (e: PointerEvent) => {
          const target = (e.target as Element).closest(".btn") as HTMLElement;
          if (!target) return;
          const rect = target.getBoundingClientRect();
          gsap.to(target, {
            x: (e.clientX - rect.left - rect.width / 2) * 0.05,
            y: (e.clientY - rect.top - rect.height / 2) * 0.12,
            duration: 0.3,
            overwrite: true,
          });
          target.onpointerleave = () => {
            gsap.to(target, { x: 0, y: 0, overwrite: true });
          };
        };
        document.addEventListener("pointermove", move);
        return () => document.removeEventListener("pointermove", move);
      },
    );
    media.add("(prefers-reduced-motion:no-preference)", () => {
      gsap.registerPlugin(ScrollTrigger);
      gsap.to(".stage", {
        yPercent: 9,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      document
        .querySelectorAll("section:not(.hero) h2,.editor img,details")
        .forEach((el) =>
          gsap.from(el, {
            opacity: 0,
            y: 26,
            clipPath: "inset(0 0 25% 0)",
            duration: 1,
            scrollTrigger: { trigger: el, start: "top 96%", once: true },
          }),
        );
    });
    const scroll = () =>
      H(
        ids.reduce(
          (v, id, i) =>
            (document.getElementById(id)?.getBoundingClientRect().top ?? 1000) <
            innerHeight * 0.42
              ? i
              : v,
          0,
        ),
      );
    window.addEventListener("scroll", scroll);
    return () => {
      media.revert();
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  useEffect(() => {
    if (
      reviews.length < 2 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const id = setInterval(() => V((v) => (v + 1) % reviews.length), 8000);
    return () => clearInterval(id);
  }, [reviews]);
  const reserve = (
    <button className="btn" onClick={() => book()}>
      <CalendarDays size={17} />
      Prendre rendez-vous
    </button>
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className="intro" aria-hidden>
        <svg viewBox="0 0 220 120">
          <text x="12" y="100">
            MK
          </text>
        </svg>
        <span>MK NAIL’S</span>
      </div>
      <header>
        <a href="#accueil" aria-label="MK Nail’s">
          <Logo />
        </a>
        <nav className={menu ? "open" : ""}>
          {nav.map((n, i) => (
            <a
              key={n}
              className={active === i ? "active" : ""}
              onClick={() => U(false)}
              href={"#" + ids[i]}
            >
              {n}
            </a>
          ))}
        </nav>
        {reserve}
        <button
          aria-label="Menu"
          aria-expanded={menu}
          className="hamb"
          onClick={() => U(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <main>
        <section className="hero" id="accueil">
          <div className="stage">
            {["hero", "3", "4"].map((s, i) => (
              <img
                key={s}
                className={slide === i ? "shown" : ""}
                src={(demo ? "/MkNails/" : "/") + s + ".webp"}
                alt={
                  [
                    "Manucure nude sur satin rose",
                    "Fleurs dorées",
                    "Rose pastel",
                  ][i]
                }
              />
            ))}
          </div>
          <div className="copy">
            <small>
              <i />
              Prothésiste ongulaire à Valence
            </small>
            <h1>MK Nail’s</h1>
            <h2>L’élégance jusqu’au bout des doigts.</h2>
            <p>Votre parenthèse beauté au cœur de Valence.</p>
            <div className="actions">
              {reserve}
              <a className="btn outlineBtn" href="#prestations">
                Découvrir les prestations <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
          <div className="base">
            <a href="#salon">
              <span className="circle">
                <ArrowDown />
              </span>
              Défiler
            </a>
            <div className="slider">
              <b>0{slide + 1}</b>
              <div>
                <i style={{ left: slide * 33.33 + "%" }} />
              </div>
              03
              <button
                className="circle"
                aria-label="Précédente"
                onClick={() => S((slide + 2) % 3)}
              >
                <ArrowLeft />
              </button>
              <button
                className="circle"
                aria-label="Suivante"
                onClick={() => S((slide + 1) % 3)}
              >
                <ArrowRight />
              </button>
            </div>
          </div>
        </section>
        <section id="salon" className="editor">
          <div>
            <img
              src={(demo ? "/MkNails" : "") + "/7.webp"}
              alt="Illustration du salon"
            />
            <img
              src={(demo ? "/MkNails" : "") + "/8.webp"}
              alt="Pose de vernis"
            />
          </div>
          <article>
            <small>01 &nbsp; / &nbsp; Le salon</small>
            <h2>
              Un moment <em>à vous</em>
            </h2>
            <p>
              Au 143 avenue Victor Hugo, chaque rendez-vous commence par une
              conversation. Une forme amande, un rose presque transparent ou
              quelques touches d’or ? Nous choisissons ensemble la longueur, la
              nuance et le fini qui vous ressemblent.
            </p>
            <p>
              Du soin des cuticules au dernier trait de pinceau, chaque geste
              compte. Installez-vous, nous prenons le temps.
            </p>
            <a href="#contact" className="link">
              Venir au salon ↗
            </a>
          </article>
        </section>
        <section id="prestations">
          <small>02 &nbsp; / &nbsp; La carte</small>
          <h2>
            Prestations <em>& tarifs</em>
          </h2>
          {cats.map((n, j) => (
            <details key={n} open={j === cat}>
              <summary
                onClick={(e) => {
                  e.preventDefault();
                  A(cat === j ? -1 : j);
                }}
              >
                {n}
                {cat === j ? <Minus /> : <Plus />}
              </summary>
              {c.services.map(
                (p, i) =>
                  p.cat === n && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      key={i}
                      className="line"
                    >
                      <span className="grow">
                        {p.name}
                        <sub>{p.minutes} min</sub>
                      </span>
                      <b>{money(i, p.price)}</b>
                      <button className="link" onClick={() => book(i)}>
                        Réserver ↗
                      </button>
                    </motion.div>
                  ),
              )}
            </details>
          ))}
        </section>
        <section id="galerie">
          <small>03 &nbsp; / &nbsp; Inspirations</small>
          <h2>
            La <em>galerie</em>
          </h2>
          <div className="filters">
            {["Toutes", ...styles].map((n) => (
              <button
                className={"chip " + (filter === n ? "on" : "")}
                key={n}
                onClick={() => F(n)}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="gridpics" key={filter}>
            {photos.map((p, i) => (
              <button
                key={i}
                onClick={() => {
                  P(i);
                  M("photo");
                }}
              >
                <img
                  loading="lazy"
                  src={demo ? "/MkNails" + p.url : p.url}
                  alt={p.style}
                />
              </button>
            ))}
          </div>
          <p>
            {photos.length
              ? "Visuels d’inspiration · Site de démonstration"
              : "Aucune photo dans cette sélection."}
          </p>
        </section>
        <section id="avis">
          <small>04 &nbsp; / &nbsp; Vos témoignages</small>
          <h2>
            Les mots <em>des clientes</em>
          </h2>
          {demo ? (
            <p>
              Les premiers témoignages seront publiés ici après validation du
              salon.
            </p>
          ) : r ? (
            <article key={ri}>
              <div>{"★".repeat(r.stars)}</div>
              <h3>« {r.text} »</h3>
              {r.first} · {r.day.split("-").reverse().join("/")}
              {reviews.length > 1 && (
                <button
                  className="mx-4"
                  onClick={() => V((ri + 1) % reviews.length)}
                  aria-label="Avis suivant"
                >
                  <ArrowRight />
                </button>
              )}
            </article>
          ) : (
            <p>
              Votre première visite chez MK Nail’s ? Partagez votre expérience
              ici.
            </p>
          )}
          {!demo && (
            <button className="btn outlineBtn" onClick={() => M("review")}>
              Déposer un avis
            </button>
          )}
        </section>
        <section id="contact">
          <article>
            <small>05 &nbsp; / &nbsp; Contact</small>
            <h2>MK Nail’s</h2>
            {address}
            <p>
              <a href={maps} target="_blank" className="link">
                <MapPin size={16} /> Obtenir l’itinéraire ↗
              </a>
            </p>
            {days.map((n, i) => (
              <div className="flex justify-between max-w-sm" key={i}>
                {n}
                <span>{c.hours[i] || "Fermé"}</span>
              </div>
            ))}
            <p>
              <a href={"tel:" + c.phone}>{c.phone}</a>{" "}
              <a href={"mailto:" + c.email}>{c.email}</a>
            </p>
            {reserve}
            <div className="social">
              {[
                [c.instagram, <FaInstagram />, "Instagram"],
                [c.facebook, <FaFacebookF />, "Facebook"],
                [
                  c.whatsapp
                    ? "https://wa.me/" +
                      c.whatsapp +
                      "?text=" +
                      encodeURIComponent(
                        "Bonjour MK Nail's, je souhaiterais prendre rendez-vous pour une prestation.",
                      )
                    : "",
                  <FaWhatsapp />,
                  "WhatsApp",
                ],
              ].map(([url, icon, name], i) =>
                url ? (
                  <a
                    key={i}
                    aria-label={String(name)}
                    className="circle"
                    href={String(url)}
                  >
                    {icon}
                  </a>
                ) : (
                  <span
                    title={name + " à renseigner"}
                    className="circle opacity-40"
                    key={i}
                  >
                    {icon}
                  </span>
                ),
              )}
            </div>
          </article>
          <iframe
            title="Plan de Valence"
            loading="lazy"
            src={maps + "&output=embed"}
          />
        </section>
      </main>
      <footer>
        © MK Nail’s · Démonstration{" "}
        <button onClick={() => M("legal")}>
          Mentions légales & confidentialité
        </button>
        {!demo && <a href="/admin">Administration</a>}
      </footer>
      <div className="mobile">{reserve}</div>
      {modal && (
        <Modal close={() => M("")} wide={modal === "photo"}>
          {modal === "booking" ? (
            demo ? (
              <Simulation c={c} index={index} />
            ) : (
              <Booking c={c} index={index} code={key} />
            )
          ) : modal === "review" ? (
            <Review />
          ) : modal === "photo" ? (
            <div className="light">
              <img
                src={demo ? "/MkNails" + photos[photo].url : photos[photo].url}
                alt={photos[photo].style}
              />
              <div className="line">
                <button
                  aria-label="Précédente"
                  onClick={() => P((photo + photos.length - 1) % photos.length)}
                >
                  <ArrowLeft />
                </button>
                {photos[photo].style}
                <button
                  aria-label="Suivante"
                  onClick={() => P((photo + 1) % photos.length)}
                >
                  <ArrowRight />
                </button>
              </div>
            </div>
          ) : (
            <>
              <h3>Mentions légales</h3>MK Nail’s · {address}. Site exemple, sans
              prise de rendez-vous réelle. Visuels générés à titre illustratif.
              Identité de l’éditeur, immatriculation, responsable de publication
              et hébergeur à compléter avant diffusion.<h3>Confidentialité</h3>
              {demo ? (
                <p>
                  Site de démonstration hébergé par GitHub Pages. Aucune
                  coordonnée n’est demandée. La carte intégrée transmet votre
                  adresse IP à Google.
                </p>
              ) : (
                <>
                  Utilisez des données fictives. Les coordonnées et commentaires
                  sont enregistrés pour gérer les réservations. Seul le salon y
                  accède avec les personnes disposant du lien privé concerné.
                  Les avis validés sont publics. Les données de test sont à
                  supprimer après démonstration. La carte intégrée transmet
                  votre adresse IP à Google. Un cookie de session protège
                  l’administration. Pour exercer vos droits d’accès, de
                  rectification ou d’effacement, écrivez à l’adresse du salon.
                  Vous pouvez saisir la CNIL.
                </>
              )}
            </>
          )}
        </Modal>
      )}
    </MotionConfig>
  );
}
