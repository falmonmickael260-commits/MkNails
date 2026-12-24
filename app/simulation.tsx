"use client";
import { useState } from "react";
import { Config } from "./data";
export function Simulation({ c, index }: { c: Config; index: number }) {
  const [id, setId] = useState(Math.max(0, index)),
    [date, setDate] = useState(""),
    [hour, setHour] = useState("");
  const service = c.services[id];
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Europe/Paris",
  });
  const open = date >= today && c.hours[new Date(date + "T12:00").getDay()];
  return (
    <>
      <small>Démonstration</small>
      <h3>Simuler une réservation</h3>
      <p>Créneaux fictifs. Aucun rendez-vous ne sera enregistré.</p>
      <label>
        Prestation
        <select
          value={id}
          onChange={(e) => {
            setId(Number(e.target.value));
            setHour("");
          }}
        >
          {c.services.map((p, i) => (
            <option key={i} value={i}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Date
        <input
          type="date"
          min={today}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setHour("");
          }}
        />
      </label>
      {date &&
        (open ? (
          <div className="flex flex-wrap gap-2">
            {["09:00", "11:30", "14:00", "16:00"].map((h) => (
              <button
                key={h}
                className={"chip " + (hour === h ? "on" : "")}
                onClick={() => setHour(h)}
              >
                {h}
              </button>
            ))}
          </div>
        ) : (
          "Choisissez un jour d’ouverture à venir."
        ))}
      <p className="line">
        {service.minutes} min{" "}
        <b>
          {service.price} € {id === 11 ? "par ongle" : ""}
        </b>
      </p>
      {hour && (
        <p>
          Simulation du {date.split("-").reverse().join("/")} à {hour} ·{" "}
          {service.name}. Aucune demande envoyée au salon.
        </p>
      )}
    </>
  );
}
