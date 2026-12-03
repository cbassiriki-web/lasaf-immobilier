
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Profil = {
  full_name: string | null;
  user_type: string | null;
  phone: string | null;
};

type Annonce = {
  id: string;
  titre: string;
  ville: string;
  quartier: string | null;
  prix_fcfa: number | null;
  statut: string;
  photos: string[];
};

type Notification = {
  id: string;
  titre: string;
  message: string;
  lu: boolean;
  created_at: string;
};

export default function EspaceMembre() {
  const router = useRouter();

  const [profil, setProfil] = useState<Profil | null>(null);
  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [chargement, setChargement] = useState(true);
  const [editionProfil, setEditionProfil] = useState(false);
const [nomComplet, setNomComplet] = useState("");
const [telephone, setTelephone] = useState("");
const [messageProfil, setMessageProfil] = useState("");
const [editionMotDePasse, setEditionMotDePasse] = useState(false);
const [nouveauMotDePasse, setNouveauMotDePasse] = useState("");
const [confirmationMotDePasse, setConfirmationMotDePasse] = useState("");
const [messageMotDePasse, setMessageMotDePasse] = useState("");
const [annonceEnEdition, setAnnonceEnEdition] = useState<string | null>(null);
const [titreAnnonce, setTitreAnnonce] = useState("");
const [villeAnnonce, setVilleAnnonce] = useState("");
const [quartierAnnonce, setQuartierAnnonce] = useState("");
const [prixAnnonce, setPrixAnnonce] = useState("");
const [messageAnnonce, setMessageAnnonce] = useState("");

  function afficherTypeCompte(type: string | null) {
    const types: Record<string, string> = {
      owner: "Propriétaire",
      agent: "Démarcheur",
      referrer: "Apporteur d'affaires",
      agency: "Agence immobilière",
    };

    return type ? types[type] || type : "Non renseigné";
  }

  function afficherStatut(statut: string) {
    const statuts: Record<string, string> = {
      en_attente: "En attente de validation",
      publie: "Publiée",
      refuse: "Refusée",
      vendu: "Vendue",
    };

    return statuts[statut] || statut;
  }

  useEffect(() => {
    async function chargerDonnees() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/connexion");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, user_type, phone")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Erreur profil :", error.message);
      } else {
  setProfil(data);
  setNomComplet(data.full_name || "");
  setTelephone(data.phone || "");
}

      const { data: mesAnnonces, error: erreurAnnonces } =
        await supabase
          .from("annonces")
          .select("id, titre, ville, quartier, prix_fcfa, statut, photos")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

      if (erreurAnnonces) {
        console.error("Erreur annonces :", erreurAnnonces.message);
      } else {
        setAnnonces(
  (mesAnnonces || []).map((annonce) => ({
    ...annonce,
    photos: annonce.photos || [],
  }))
);
const { data: mesNotifications, error: erreurNotifications } =
  await supabase
    .from("notifications")
    .select("id, titre, message, lu, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

if (erreurNotifications) {
  console.error("Erreur notifications :", erreurNotifications.message);
} else {
  setNotifications(mesNotifications || []);
}
      }

      setChargement(false);
    }

    chargerDonnees();
  }, [router]);

  async function marquerNotificationLue(notificationId: string) {
  const { error } = await supabase
    .from("notifications")
    .update({ lu: true })
    .eq("id", notificationId);

  if (error) {
    console.error("Erreur lors de la lecture :", error.message);
    return;
  }

  setNotifications((anciennes) =>
    anciennes.map((notification) =>
      notification.id === notificationId
        ? { ...notification, lu: true }
        : notification
    )
  );
}

  async function enregistrerProfil() {
  setMessageProfil("");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    setMessageProfil("Vous devez être connecté.");
    return;
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: nomComplet,
      phone: telephone,
    })
    .eq("id", user.id);

  if (error) {
    setMessageProfil("Erreur : " + error.message);
    return;
  }

  setProfil({
    ...profil!,
    full_name: nomComplet,
    phone: telephone,
  });

  setEditionProfil(false);
  setMessageProfil("Profil mis à jour avec succès !");
}

function modifierAnnonce(annonce: Annonce) {
  setAnnonceEnEdition(annonce.id);
  setTitreAnnonce(annonce.titre);
  setVilleAnnonce(annonce.ville);
  setQuartierAnnonce(annonce.quartier || "");
  setPrixAnnonce(
    annonce.prix_fcfa !== null ? String(annonce.prix_fcfa) : ""
  );
  setMessageAnnonce("");
}

async function changerMotDePasse() {
  setMessageMotDePasse("");

  if (nouveauMotDePasse.length < 8) {
    setMessageMotDePasse(
      "Le mot de passe doit contenir au moins 8 caractères."
    );
    return;
  }

  if (nouveauMotDePasse !== confirmationMotDePasse) {
    setMessageMotDePasse("Les deux mots de passe ne correspondent pas.");
    return;
  }

  const { error } = await supabase.auth.updateUser({
    password: nouveauMotDePasse,
  });

  if (error) {
    setMessageMotDePasse("Erreur : " + error.message);
    return;
  }

  setNouveauMotDePasse("");
  setConfirmationMotDePasse("");
  setEditionMotDePasse(false);
  setMessageMotDePasse("Votre mot de passe a été modifié avec succès !");
}

async function enregistrerAnnonce() {
  setMessageAnnonce("");

  if (!annonceEnEdition) return;

  if (!titreAnnonce.trim() || !villeAnnonce.trim()) {
    setMessageAnnonce("Le titre et la ville sont obligatoires.");
    return;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    setMessageAnnonce("Vous devez être connecté.");
    return;
  }

  const { error } = await supabase
    .from("annonces")
    .update({
      titre: titreAnnonce,
      ville: villeAnnonce,
      quartier: quartierAnnonce,
      prix_fcfa: prixAnnonce.trim() ? Number(prixAnnonce) : null,
      statut: "en_attente",
    })
    .eq("id", annonceEnEdition)
    .eq("user_id", user.id);

  if (error) {
    setMessageAnnonce("Erreur : " + error.message);
    return;
  }

  setAnnonces((anciennes) =>
    anciennes.map((annonce) =>
      annonce.id === annonceEnEdition
        ? {
            ...annonce,
            titre: titreAnnonce,
            ville: villeAnnonce,
            quartier: quartierAnnonce || null,
            prix_fcfa: prixAnnonce.trim() ? Number(prixAnnonce) : null,
            statut: "en_attente",
          }
        : annonce
    )
  );

  setAnnonceEnEdition(null);
  setMessageAnnonce("Annonce modifiée ! Elle sera vérifiée par LASAF IMMOBILIER.");
}

async function supprimerAnnonce(annonce: Annonce) {
  if (
    annonce.statut !== "en_attente" &&
    annonce.statut !== "refuse"
  ) {
    return;
  }

  const confirmation = window.confirm(
    "Voulez-vous vraiment supprimer cette annonce ? Cette action est définitive."
  );

  if (!confirmation) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    setMessageAnnonce("Vous devez être connecté.");
    return;
  }

  const { error } = await supabase
    .from("annonces")
    .delete()
    .eq("id", annonce.id)
    .eq("user_id", user.id)
    .in("statut", ["en_attente", "refuse"]);

  if (error) {
    setMessageAnnonce("Erreur : " + error.message);
    return;
  }

  setAnnonces((anciennes) =>
    anciennes.filter((a) => a.id !== annonce.id)
  );

  setMessageAnnonce("Annonce supprimée avec succès.");
}
  async function deconnexion() {
    await supabase.auth.signOut();
    router.push("/connexion");
    router.refresh();
  }

  const nombrePubliees = annonces.filter(
    (annonce) => annonce.statut === "publie"
  ).length;

  const nombreEnAttente = annonces.filter(
    (annonce) => annonce.statut === "en_attente"
  ).length;

  if (chargement) {
    return (
      <main style={styles.loading}>
        <p>Chargement de votre espace LASAF...</p>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div style={styles.logoZone}>
          <img
            src="/logo-lasaf.jpeg"
            alt="LASAF IMMOBILIER"
            style={styles.logo}
          />
          <div>
            <h2 style={styles.brand}>LASAF IMMOBILIER</h2>
            <p style={styles.slogan}>Rêver grand, investir malin !</p>
          </div>
        </div>

        <button onClick={deconnexion} style={styles.logout}>
          Se déconnecter
        </button>
      </header>

      <div style={styles.container}>
        <section style={styles.welcome}>
          <p style={styles.eyebrow}>ESPACE PERSONNEL</p>
          <h1 style={styles.title}>
            Bienvenue, {profil?.full_name || "Membre LASAF"} !
          </h1>
          <p style={styles.welcomeText}>
            Gérez vos annonces et suivez leur évolution depuis votre espace membre.
          </p>
        </section>

        <section style={styles.profile}>
  <h2 style={styles.sectionTitle}>Mon profil</h2>

  {!editionProfil && (
    <button
      onClick={() => {
        setEditionProfil(true);
        setMessageProfil("");
      }}
      style={styles.publishButton}
    >
      Modifier mon profil
    </button>
  )}

  {editionProfil ? (
    <div style={styles.profileGrid}>
      <div>
        <p style={styles.label}>Nom complet</p>
        <input
          type="text"
          value={nomComplet}
          onChange={(e) => setNomComplet(e.target.value)}
          style={styles.profileInput}
        />
      </div>

      <div>
        <p style={styles.label}>Téléphone</p>
        <input
          type="tel"
          value={telephone}
          onChange={(e) => setTelephone(e.target.value)}
          style={styles.profileInput}
        />
      </div>

      <div>
        <p style={styles.label}>Type de compte</p>
        <p style={styles.value}>
          {afficherTypeCompte(profil?.user_type || null)}
        </p>
      </div>

      <div>
        <button onClick={enregistrerProfil} style={styles.publishButton}>
          Enregistrer les modifications
        </button>

        <button
          onClick={() => {
            setEditionProfil(false);
            setNomComplet(profil?.full_name || "");
            setTelephone(profil?.phone || "");
          }}
          style={styles.logout}
        >
          Annuler
        </button>
      </div>
    </div>
  ) : (
    <div style={styles.profileGrid}>
      <div>
        <p style={styles.label}>Nom complet</p>
        <p style={styles.value}>
          {profil?.full_name || "Non renseigné"}
        </p>
      </div>

      <div>
        <p style={styles.label}>Type de compte</p>
        <p style={styles.value}>
          {afficherTypeCompte(profil?.user_type || null)}
        </p>
      </div>

      <div>
        <p style={styles.label}>Téléphone</p>
        <p style={styles.value}>
          {profil?.phone || "Non renseigné"}
        </p>
      </div>
    </div>
  )}

  {messageProfil && (
    <p
      style={{
        marginTop: 15,
        color: messageProfil.startsWith("Erreur") ? "#b42318" : "#187344",
        fontWeight: "bold",
      }}
    >
      {messageProfil}
    </p>
  )}
</section>

        <section style={styles.stats}>
          <article style={styles.statCard}>
            <p style={styles.statNumber}>{annonces.length}</p>
            <p style={styles.statLabel}>Total des annonces</p>
          </article>

          <article style={styles.statCard}>
            <p style={styles.statNumber}>{nombrePubliees}</p>
            <p style={styles.statLabel}>Annonces publiées</p>
          </article>

          <article style={styles.statCard}>
            <p style={styles.statNumber}>{nombreEnAttente}</p>
            <p style={styles.statLabel}>En attente</p>
          </article>
        </section>

        <section style={styles.profile}>
  <h2 style={styles.sectionTitle}>Sécurité du compte</h2>

  {!editionMotDePasse && (
    <button
      onClick={() => {
        setEditionMotDePasse(true);
        setMessageMotDePasse("");
      }}
      style={styles.publishButton}
    >
      Changer mon mot de passe
    </button>
  )}
  {editionMotDePasse && (
  <div style={{ marginTop: 20, maxWidth: 450 }}>
    <p style={styles.label}>Nouveau mot de passe</p>
    <input
      type="password"
      value={nouveauMotDePasse}
      onChange={(e) => setNouveauMotDePasse(e.target.value)}
      style={styles.profileInput}
      placeholder="8 caractères minimum"
    />

    <p style={styles.label}>Confirmer le nouveau mot de passe</p>
    <input
      type="password"
      value={confirmationMotDePasse}
      onChange={(e) => setConfirmationMotDePasse(e.target.value)}
      style={styles.profileInput}
      placeholder="Saisissez à nouveau le mot de passe"
    />

    <button
      onClick={changerMotDePasse}
      style={{ ...styles.publishButton, marginTop: 15 }}
    >
      Enregistrer le nouveau mot de passe
    </button>

    <button
      onClick={() => {
        setEditionMotDePasse(false);
        setNouveauMotDePasse("");
        setConfirmationMotDePasse("");
        setMessageMotDePasse("");
      }}
      style={{ ...styles.logout, marginLeft: 10, color: "#172947", borderColor: "#172947" }}
    >
      Annuler
    </button>
  </div>
)}
{messageMotDePasse && (
  <p
    style={{
      marginTop: 15,
      color: messageMotDePasse.startsWith("Erreur") ? "#b42318" : "#187344",
      fontWeight: "bold",
    }}
  >
    {messageMotDePasse}
  </p>
)}
</section>

<section className="card">
  <h2>Mes notifications</h2>

  <p>
    {notifications.filter((n) => !n.lu).length} notification(s) non lue(s)
  </p>

  {notifications.length === 0 ? (
    <p>Vous n'avez aucune notification pour le moment.</p>
  ) : (
    <div>
      {notifications.map((notification) => (
        <div
          key={notification.id}
          style={{
            padding: "15px",
            marginBottom: "12px",
            borderRadius: "10px",
            background: notification.lu ? "#f6f8fb" : "#fff5d6",
            border: "1px solid #e4eaf1",
          }}
        >
          <strong>{notification.titre}</strong>

          <p>{notification.message}</p>

          <small>
            {new Date(notification.created_at).toLocaleString("fr-FR")}
          </small>
          {!notification.lu && (
  <button
    onClick={() => marquerNotificationLue(notification.id)}
    style={{ marginTop: "10px" }}
  >
    Marquer comme lue
  </button>
)}
        </div>
      ))}
    </div>
  )}
</section>

        <section style={styles.listings}>
          <div style={styles.listingHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Mes annonces immobilières</h2>
              <p style={styles.muted}>
                Retrouvez ici toutes vos annonces.
              </p>
            </div>

            <button
              onClick={() => router.push("/publier")}
              style={styles.publishButton}
            >
              + Publier un bien
            </button>
          </div>

          {messageAnnonce && (
  <p
    style={{
      margin: "15px 0",
      color: messageAnnonce.startsWith("Erreur") ? "#b42318" : "#187344",
      fontWeight: "bold",
    }}
  >
    {messageAnnonce}
  </p>
)}

          {annonces.length === 0 ? (
            <div style={styles.empty}>
              <h3>Aucune annonce pour le moment</h3>
              <p>
                Vous n'avez pas encore publié de bien immobilier.
              </p>
              <button
                onClick={() => router.push("/publier")}
                style={styles.publishButton}
              >
                Publier ma première annonce
              </button>
            </div>
          ) : (
            <div style={styles.annoncesGrid}>
              {annonces.map((annonce) => (
                <article key={annonce.id} style={styles.annonceCard}>
                  <div style={styles.annonceTop}>
                    <span style={styles.annonceTag}>LASAF IMMOBILIER</span>
                    <span
                      style={{
                        ...styles.status,
                        background:
                          annonce.statut === "publie"
                            ? "#e4f5eb"
                            : annonce.statut === "refuse"
                            ? "#fde8e8"
                            : annonce.statut === "vendu"
                            ? "#e8eafa"
                            : "#fff3d8",
                        color:
                          annonce.statut === "publie"
                            ? "#187344"
                            : annonce.statut === "refuse"
                            ? "#b42318"
                            : annonce.statut === "vendu"
                            ? "#3949ab"
                            : "#946200",
                      }}
                    >
                      {afficherStatut(annonce.statut)}
                    </span>
                  </div>

                  {annonce.photos.length > 0 && (
  <div style={{ marginBottom: 15 }}>
    <img
      src={annonce.photos[0]}
      alt={annonce.titre}
      style={{
        width: "100%",
        height: 180,
        objectFit: "cover",
        borderRadius: 8,
      }}
    />

    <p style={{ fontSize: 12, color: "#7a8495" }}>
      {annonce.photos.length} photo(s) disponible(s)
    </p>
  </div>
)}{annonceEnEdition === annonce.id && (
  <div style={{ marginTop: 20, padding: 15, background: "#f4f6fa", borderRadius: 10 }}>
    <h4>Modifier mon annonce</h4>

    <label>Titre de l'annonce</label>
    <input
      value={titreAnnonce}
      onChange={(e) => setTitreAnnonce(e.target.value)}
      style={styles.profileInput}
    />

    <label>Ville</label>
    <input
      value={villeAnnonce}
      onChange={(e) => setVilleAnnonce(e.target.value)}
      style={styles.profileInput}
    />

    <label>Quartier</label>
    <input
      value={quartierAnnonce}
      onChange={(e) => setQuartierAnnonce(e.target.value)}
      style={styles.profileInput}
    />

    <label>Prix en FCFA</label>
    <input
      type="number"
      min="0"
      value={prixAnnonce}
      onChange={(e) => setPrixAnnonce(e.target.value)}
      style={styles.profileInput}
    />

    <button
      onClick={enregistrerAnnonce}
      style={{ ...styles.publishButton, marginTop: 15 }}
    >
      Enregistrer les modifications
    </button>

    <button
      onClick={() => setAnnonceEnEdition(null)}
      style={{ ...styles.logout, marginTop: 10, color: "#172947", borderColor: "#172947" }}
    >
      Annuler
    </button>
  </div>
)}
                  <h3 style={styles.annonceTitle}>{annonce.titre}</h3>

                  <p style={styles.detail}>
                    <strong>Ville :</strong> {annonce.ville}
                  </p>

                  <p style={styles.detail}>
                    <strong>Quartier :</strong>{" "}
                    {annonce.quartier || "Non renseigné"}
                  </p>

                  <p style={styles.price}>
                    {annonce.prix_fcfa !== null
                      ? `${annonce.prix_fcfa.toLocaleString("fr-FR")} FCFA`
                      : "Prix non renseigné"}
                  </p>

                  <button
  onClick={() => modifierAnnonce(annonce)}
  style={styles.publishButton}
>
  Modifier cette annonce
</button>
{(annonce.statut === "en_attente" ||
  annonce.statut === "refuse") && (
  <button
    onClick={() => supprimerAnnonce(annonce)}
    style={{
      ...styles.logout,
      color: "#b42318",
      borderColor: "#b42318",
      marginTop: 10,
    }}
  >
    Supprimer cette annonce
  </button>
)}
                </article>
              ))}
            </div>
          )}
        </section>

        <footer style={styles.footer}>
          © {new Date().getFullYear()} LASAF IMMOBILIER — Tous droits réservés.
        </footer>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f4f6fa",
    color: "#17243b",
    fontFamily: "Arial, sans-serif",
  },
  loading: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "#17243b",
    fontSize: 18,
  },
  header: {
    background: "#101d35",
    color: "white",
    padding: "15px 5%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 15,
  },
  logoZone: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  logo: {
    width: 65,
    height: 65,
    objectFit: "contain",
    borderRadius: 8,
    background: "white",
  },
  brand: {
    margin: 0,
    fontSize: 19,
    color: "#d6b45b",
  },
  slogan: {
    margin: "5px 0 0",
    fontSize: 12,
    color: "#ffffff",
  },
  logout: {
    background: "transparent",
    color: "white",
    border: "1px solid #d6b45b",
    padding: "11px 18px",
    borderRadius: 7,
    cursor: "pointer",
  },
  container: {
    maxWidth: 1100,
    margin: "auto",
    padding: "30px 20px",
  },
  welcome: {
    background: "#172947",
    color: "white",
    padding: "35px",
    borderRadius: 14,
    marginBottom: 25,
  },
  eyebrow: {
    color: "#d6b45b",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  title: {
    fontSize: 29,
    margin: "12px 0",
  },
  welcomeText: {
    color: "#dce3ef",
    lineHeight: 1.6,
  },
  profile: {
    background: "white",
    padding: 25,
    borderRadius: 12,
    marginBottom: 25,
    boxShadow: "0 3px 15px rgba(0,0,0,0.04)",
  },
  sectionTitle: {
    marginTop: 0,
    color: "#172947",
    fontSize: 21,
  },
  profileGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 20,
  },
  label: {
    color: "#7a8495",
    fontSize: 13,
    marginBottom: 5,
  },
  value: {
    fontWeight: "bold",
    fontSize: 16,
  },
  profileInput: {
  width: "100%",
  padding: "12px",
  border: "1px solid #dce2eb",
  borderRadius: 7,
  fontSize: 15,
  outline: "none",
  boxSizing: "border-box",
},
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 15,
    marginBottom: 30,
  },
  statCard: {
    background: "white",
    padding: 22,
    borderRadius: 12,
    borderBottom: "4px solid #d6b45b",
    textAlign: "center",
  },
  statNumber: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#172947",
    margin: 0,
  },
  statLabel: {
    color: "#69758a",
    marginBottom: 0,
  },
  listings: {
    background: "white",
    padding: 25,
    borderRadius: 12,
    boxShadow: "0 3px 15px rgba(0,0,0,0.04)",
  },
  listingHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 15,
    marginBottom: 20,
  },
  muted: {
    color: "#7a8495",
    fontSize: 14,
  },
  publishButton: {
    background: "#c6a34b",
    color: "#101d35",
    border: "none",
    padding: "13px 20px",
    borderRadius: 7,
    fontWeight: "bold",
    cursor: "pointer",
  },
  empty: {
    textAlign: "center",
    padding: "35px 15px",
    background: "#f7f8fb",
    borderRadius: 10,
    lineHeight: 1.7,
  },
  annoncesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: 18,
  },
  annonceCard: {
    border: "1px solid #e4e8ef",
    borderRadius: 10,
    padding: 18,
    background: "#fff",
  },
  annonceTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 15,
  },
  annonceTag: {
    color: "#a08032",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  status: {
    padding: "6px 9px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: "bold",
  },
  annonceTitle: {
    color: "#172947",
    fontSize: 18,
  },
  detail: {
    color: "#657086",
    fontSize: 14,
  },
  price: {
    color: "#a08032",
    fontWeight: "bold",
    fontSize: 17,
    marginTop: 18,
  },
  footer: {
    textAlign: "center",
    color: "#8791a2",
    fontSize: 12,
    padding: "30px 10px 10px",
  },
};
