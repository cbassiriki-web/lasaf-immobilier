
"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function Inscription() {
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [type, setType] = useState("proprietaire");
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);

  async function inscrire(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setChargement(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password: motDePasse,
      options: {
        data: {
          nom_complet: nom,
          telephone,
          type_utilisateur: type,
        },
      },
    });

    setChargement(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      "Inscription réussie ! Vérifiez votre adresse e-mail pour confirmer votre compte."
    );
  }

  const champ: React.CSSProperties = {
    width: "100%",
    padding: "13px 14px",
    border: "1px solid #d8dfeb",
    borderRadius: 8,
    fontSize: 15,
    boxSizing: "border-box",
    background: "#fff",
    color: "#172b4d",
    outlineColor: "#d9a928",
  };

  const etiquette: React.CSSProperties = {
    display: "block",
    marginBottom: 7,
    fontWeight: 600,
    fontSize: 14,
    color: "#17345b",
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f3f6fb",
      padding: "35px 16px",
      boxSizing: "border-box",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{
        maxWidth: 520,
        margin: "0 auto",
        background: "#fff",
        borderRadius: 18,
        padding: "30px",
        boxShadow: "0 12px 40px rgba(20, 45, 80, 0.10)",
        boxSizing: "border-box",
      }}>
        <div style={{ textAlign: "center", marginBottom: 25 }}>
          <Link href="/">
            <img
              src="/logo-lasaf.jpeg"
              alt="Logo LASAF IMMOBILIER"
              style={{
                width: 100,
                height: 85,
                objectFit: "contain",
              }}
            />
          </Link>

          <h1 style={{
            color: "#17345b",
            fontSize: 26,
            margin: "12px 0 8px",
          }}>
            Créer votre compte
          </h1>

          <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>
            Rejoignez LASAF IMMOBILIER et développez vos opportunités.
          </p>

          <p style={{
            color: "#c49419",
            fontWeight: 600,
            fontSize: 13,
            marginTop: 12,
          }}>
            Rêver grand, investir malin !
          </p>
        </div>

        <form onSubmit={inscrire}>
          <div style={{ marginBottom: 17 }}>
            <label style={etiquette}>Nom et prénom</label>
            <input
              style={champ}
              type="text"
              placeholder="Votre nom complet"
              required
              value={nom}
              onChange={e => setNom(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 17 }}>
            <label style={etiquette}>Téléphone</label>
            <input
              style={champ}
              type="tel"
              placeholder="Ex : 0700000000"
              required
              value={telephone}
              onChange={e => setTelephone(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 17 }}>
            <label style={etiquette}>Adresse e-mail</label>
            <input
              style={champ}
              type="email"
              placeholder="exemple@email.com"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 17 }}>
            <label style={etiquette}>Mot de passe</label>
            <input
              style={champ}
              type="password"
              placeholder="6 caractères minimum"
              minLength={6}
              required
              value={motDePasse}
              onChange={e => setMotDePasse(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 22 }}>
            <label style={etiquette}>Type de compte</label>
            <select
              style={champ}
              value={type}
              onChange={e => setType(e.target.value)}
            >
              <option value="proprietaire">Propriétaire</option>
              <option value="demarcheur">Démarcheur</option>
              <option value="apporteur">Apporteur d'affaires</option>
              <option value="agence">Agence immobilière</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={chargement}
            style={{
              width: "100%",
              padding: 15,
              background: chargement ? "#8795a9" : "#17345b",
              color: "#fff",
              border: "none",
              borderRadius: 9,
              fontSize: 16,
              fontWeight: 700,
              cursor: chargement ? "not-allowed" : "pointer",
            }}
          >
            {chargement ? "Inscription en cours..." : "Créer mon compte"}
          </button>
        </form>

        {message && (
          <p style={{
            marginTop: 20,
            padding: 13,
            borderRadius: 8,
            background: "#f0f5fb",
            color: "#17345b",
            fontSize: 14,
            lineHeight: 1.6,
          }}>
            {message}
          </p>
        )}

        <div style={{
          textAlign: "center",
          marginTop: 25,
          borderTop: "1px solid #e5eaf1",
          paddingTop: 20,
          fontSize: 14,
          color: "#64748b",
        }}>
          Vous avez déjà un compte ?
          <br />
          <Link
            href="/connexion"
            style={{
              display: "inline-block",
              marginTop: 9,
              color: "#bd8d17",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Se connecter
          </Link>
        </div>

        <div style={{
          textAlign: "center",
          marginTop: 20,
          fontSize: 12,
        }}>
          <Link href="/" style={{ color: "#64748b", textDecoration: "none" }}>
            ← Retour à l'accueil
          </Link>
        </div>
      </div>
    </main>
  );
}
