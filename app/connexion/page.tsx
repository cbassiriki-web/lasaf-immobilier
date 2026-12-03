
"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Connexion() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);

  async function connecter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setChargement(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: motDePasse,
    });

    if (error) {
      setMessage("Erreur : " + error.message);
      setChargement(false);
      return;
    }

    const role = data.user.app_metadata?.role;

    setMessage("Connexion réussie !");

    if (role === "admin") {
      router.replace("/admin");
    } else {
      router.replace("/espace-membre");
    }

    router.refresh();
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
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}>
      <div style={{
        width: "100%",
        maxWidth: 480,
        background: "#fff",
        borderRadius: 18,
        padding: 30,
        boxShadow: "0 12px 40px rgba(20, 45, 80, 0.10)",
        boxSizing: "border-box",
      }}>

        <div style={{ textAlign: "center", marginBottom: 30 }}>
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
            fontSize: 27,
            margin: "12px 0 8px",
          }}>
            Bienvenue chez LASAF
          </h1>

          <p style={{ color: "#64748b", fontSize: 14 }}>
            Connectez-vous à votre espace membre.
          </p>

          <p style={{
            color: "#c49419",
            fontWeight: 600,
            fontSize: 13,
          }}>
            Rêver grand, investir malin !
          </p>
        </div>

        <form onSubmit={connecter}>
          <div style={{ marginBottom: 20 }}>
            <label style={etiquette}>Adresse e-mail</label>
            <input
              type="email"
              placeholder="exemple@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={champ}
            />
          </div>

          <div style={{ marginBottom: 25 }}>
            <label style={etiquette}>Mot de passe</label>
            <input
              type="password"
              placeholder="Votre mot de passe"
              value={motDePasse}
              onChange={e => setMotDePasse(e.target.value)}
              required
              style={champ}
            />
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
            {chargement ? "Connexion en cours..." : "Se connecter"}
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
          color: "#64748b",
          fontSize: 14,
        }}>
          Vous n'avez pas encore de compte ?
          <br />
          <Link
            href="/inscription"
            style={{
              display: "inline-block",
              marginTop: 9,
              color: "#bd8d17",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Créer un compte
          </Link>
        </div>

        <div style={{
          textAlign: "center",
          marginTop: 20,
          fontSize: 12,
        }}>
          <Link href="/" style={{
            color: "#64748b",
            textDecoration: "none",
          }}>
            ← Retour à l'accueil
          </Link>
        </div>

      </div>
    </main>
  );
}
