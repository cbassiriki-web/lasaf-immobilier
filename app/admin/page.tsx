
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Annonce = {
  id: string;
  titre: string;
  type_bien: string;
  ville: string;
  quartier: string | null;
  surface_m2: number | null;
  prix_fcfa: number | null;
  description: string | null;
  document_foncier: string | null;
  statut: string;
  created_at: string;
};

type Contact = {
  annonce_id: string;
  submitter_id: string;
  phone: string;
  email: string | null;
};

type Membre = {
  id: string;
  full_name: string | null;
  phone: string | null;
  user_type: string | null;
  created_at: string;
};

type Avis = {
  id: string;
  user_id: string;
  annonce_id: string | null;
  type_avis: "plateforme" | "annonce";
  profil_auteur: "visiteur" | "acquereur" | "vendeur" | null;
  note: number;
  commentaire: string;
  statut: "en_attente" | "publie" | "refuse";
  created_at: string;
};

export default function AdminPage() {
  const router = useRouter();

  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [membres, setMembres] = useState<Membre[]>([]);
  const [avis, setAvis] = useState<Avis[]>([]);
const [chargementAvis, setChargementAvis] = useState(false);
const [chargementMembres, setChargementMembres] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState("");
  const [miseAJour, setMiseAJour] = useState<string | null>(null);
  const [suppression, setSuppression] = useState<string | null>(null);

  async function chargerAnnonces() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/connexion");
      return;
    }

    if (user.app_metadata?.role !== "admin") {
      setMessage("Accès réservé à l'administrateur LASAF.");
      setChargement(false);
      return;
    }

    const { data, error } = await supabase
      .from("annonces")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Erreur de chargement : " + error.message);
      setChargement(false);
      return;
    }

    setAnnonces(data || []);

    const { data: contactsData, error: contactsError } = await supabase
      .from("listing_contacts")
      .select("annonce_id, submitter_id, phone, email");

    if (contactsError) {
      setMessage(
        "Erreur de chargement des contacts : " + contactsError.message
      );
    } else {
      setContacts(contactsData || []);
    }

    setChargement(false);
  }

  useEffect(() => {
  chargerAnnonces();
  chargerMembres();
  chargerAvis();
}, []);

  async function chargerMembres() {
  setChargementMembres(true);

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, user_type, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    setMessage("Erreur de chargement des membres : " + error.message);
  } else {
    setMembres(data || []);
  }

  setChargementMembres(false);
}

async function chargerAvis() {
  setChargementAvis(true);

  const { data, error } = await supabase
    .from("avis")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    setMessage("Erreur de chargement des avis : " + error.message);
  } else {
    setAvis(data || []);
  }

  setChargementAvis(false);
}

  async function changerStatut(id: string, statut: string) {
    setMessage("");
    setMiseAJour(id);

    const { data, error } = await supabase
      .from("annonces")
      .update({ statut })
      .eq("id", id)
      .select("id, statut")
      .maybeSingle();

    if (error) {
      setMessage("Erreur Supabase : " + error.message);
      setMiseAJour(null);
      return;
    }

    if (!data) {
      setMessage(
        "Aucune annonce modifiée. Vérifie les autorisations de l'administrateur."
      );
      setMiseAJour(null);
      return;
    }

    setMessage("Annonce mise à jour : " + afficherStatut(data.statut));
    await chargerAnnonces();
    setMiseAJour(null);
  }

  async function changerStatutAvis(id: string, statut: "publie" | "refuse") {
  setMessage("");
  setMiseAJour(id);

  const { data, error } = await supabase
    .from("avis")
    .update({ statut })
    .eq("id", id)
    .select("id, statut")
    .maybeSingle();

  if (error) {
    setMessage("Erreur Supabase : " + error.message);
    setMiseAJour(null);
    return;
  }

  if (!data) {
    setMessage("Aucun avis modifié. Vérifiez les autorisations.");
    setMiseAJour(null);
    return;
  }

  setMessage(
    statut === "publie"
      ? "Avis publié avec succès."
      : "Avis refusé."
  );

  await chargerAvis();
  setMiseAJour(null);
}
async function supprimerAvis(avisId: string) {
  const confirmation = window.confirm(
    "Voulez-vous vraiment supprimer définitivement cet avis ?"
  );

  if (!confirmation) return;

  setMessage("");
  setSuppression(avisId);

  const { error } = await supabase
    .from("avis")
    .delete()
    .eq("id", avisId);

  if (error) {
    setMessage("Erreur lors de la suppression : " + error.message);
  } else {
    setAvis((anciens) =>
      anciens.filter((a) => a.id !== avisId)
    );
    setMessage("Avis supprimé avec succès.");
  }

  setSuppression(null);
}

  async function supprimerAnnonce(annonce: Annonce) {
  const confirmation = window.confirm(
    `Voulez-vous vraiment supprimer définitivement l'annonce "${annonce.titre}" ?`
  );

  if (!confirmation) return;

  setMessage("");
  setSuppression(annonce.id);

  try {
    // Supprimer les photos du stockage Supabase
const photos = (annonce as Annonce & { photos?: string[] }).photos || [];

const cheminsPhotos = photos
  .map((url) => {
    const marqueur = "/annonces-photos/";
    const position = url.indexOf(marqueur);

    return position !== -1
      ? decodeURIComponent(url.substring(position + marqueur.length))
      : null;
  })
  .filter((chemin): chemin is string => chemin !== null);

if (cheminsPhotos.length > 0) {
  const { error: erreurPhotos } = await supabase
    .storage
    .from("annonces-photos")
    .remove(cheminsPhotos);

  if (erreurPhotos) throw erreurPhotos;
}

    // Supprimer l'annonce dans la base de données
    const { error } = await supabase
      .from("annonces")
      .delete()
      .eq("id", annonce.id);

    if (error) throw error;

    setAnnonces((anciennes) =>
      anciennes.filter((a) => a.id !== annonce.id)
    );

    setContacts((anciens) =>
      anciens.filter((c) => c.annonce_id !== annonce.id)
    );

    setMessage("Annonce supprimée avec succès.");
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Erreur inconnue";
    setMessage("Erreur lors de la suppression : " + detail);
  } finally {
    setSuppression(null);
  }
}

function afficherTypeMembre(type: string | null) {
  const types: Record<string, string> = {
    owner: "Propriétaire",
    agent: "Démarcheur",
    referrer: "Apporteur d'affaires",
    agency: "Agence immobilière",
  };

  return type ? types[type] || type : "Non renseigné";
}

async function supprimerMembre(membre: Membre) {
  const confirmation = window.confirm(
    `ATTENTION : voulez-vous vraiment supprimer définitivement le membre "${membre.full_name || membre.id}" ainsi que toutes ses annonces, ses contacts et ses photos ? Cette action est irréversible.`
  );

  if (!confirmation) return;

  setMessage("");
  setSuppression(membre.id);

  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      throw new Error("Votre session administrateur a expiré.");
    }

    const response = await fetch(
      `/api/admin/membres/${membre.id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      }
    );

    const resultat = await response.json();

    if (!response.ok) {
      throw new Error(resultat.error || "La suppression a échoué.");
    }

    setMembres((anciens) =>
      anciens.filter((m) => m.id !== membre.id)
    );

    await chargerAnnonces();

    setMessage("Le membre et ses données associées ont été supprimés.");
  } catch (error) {
    const detail =
      error instanceof Error ? error.message : "Erreur inconnue";

    setMessage("Erreur lors de la suppression : " + detail);
  } finally {
    setSuppression(null);
  }
}
  function afficherStatut(statut: string) {
    const statuts: Record<string, string> = {
      en_attente: "En attente",
      publie: "Publiée",
      refuse: "Refusée",
      vendu: "Vendue",
    };

    return statuts[statut] || statut;
  }

  function couleurStatut(statut: string) {
    const couleurs: Record<string, { fond: string; texte: string }> = {
      en_attente: { fond: "#fff3d8", texte: "#946200" },
      publie: { fond: "#e4f5eb", texte: "#187344" },
      refuse: { fond: "#fde8e8", texte: "#b42318" },
      vendu: { fond: "#e8eafa", texte: "#3949ab" },
    };

    return couleurs[statut] || {
      fond: "#eeeeee",
      texte: "#333333",
    };
  }

  const enAttente = annonces.filter(
    (a) => a.statut === "en_attente"
  ).length;

  const publiees = annonces.filter(
    (a) => a.statut === "publie"
  ).length;

  const vendues = annonces.filter(
    (a) => a.statut === "vendu"
  ).length;

  if (chargement) {
    return (
      <main style={styles.loading}>
        Chargement du tableau de bord LASAF...
      </main>
    );
  }

  if (message === "Accès réservé à l'administrateur LASAF.") {
    return (
      <main style={styles.loading}>
        <div>
          <h2>Accès refusé</h2>
          <p>{message}</p>
          <button
            style={styles.buttonDark}
            onClick={() => router.push("/espace-membre")}
          >
            Retour à mon espace
          </button>
        </div>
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
            <p style={styles.slogan}>Administration de la plateforme</p>
          </div>
        </div>

        <div style={styles.headerActions}>
          <button
            onClick={() => router.push("/")}
            style={styles.headerButton}
          >
            Voir le site
          </button>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              router.replace("/connexion");
              router.refresh();
            }}
            style={styles.logout}
          >
            Déconnexion
          </button>
        </div>
      </header>

      <div style={styles.container}>
        <section style={styles.welcome}>
          <p style={styles.eyebrow}>TABLEAU DE BORD ADMINISTRATEUR</p>
          <h1 style={styles.title}>Administration LASAF</h1>
          <p style={styles.welcomeText}>
            Gérez les annonces, contrôlez les informations et suivez
            les activités de la plateforme immobilière.
          </p>
        </section>

        {message && (
          <div style={styles.message}>
            {message}
          </div>
        )}

        <section style={styles.stats}>
          <article style={styles.statCard}>
            <p style={styles.statNumber}>{annonces.length}</p>
            <p style={styles.statLabel}>Toutes les annonces</p>
          </article>

          <article style={styles.statCard}>
            <p style={styles.statNumber}>{enAttente}</p>
            <p style={styles.statLabel}>En attente</p>
          </article>

          <article style={styles.statCard}>
            <p style={styles.statNumber}>{publiees}</p>
            <p style={styles.statLabel}>Publiées</p>
          </article>

          <article style={styles.statCard}>
            <p style={styles.statNumber}>{vendues}</p>
            <p style={styles.statLabel}>Vendues</p>
          </article>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>
            Coordonnées confidentielles
          </h2>
          <p style={styles.muted}>
            Ces informations sont réservées à l'administration LASAF.
          </p>

          {contacts.length === 0 ? (
            <p>Aucun contact enregistré.</p>
          ) : (
            <div style={styles.contactGrid}>
              {contacts.map((contact, index) => {
                const annonce = annonces.find(
                  (item) => item.id === contact.annonce_id
                );

                return (
                  <article
                    key={`${contact.annonce_id}-${index}`}
                    style={styles.contactCard}
                  >
                    <h3 style={styles.cardTitle}>
                      {annonce?.titre || "Annonce associée"}
                    </h3>
                    <p style={styles.detail}>
                      <strong>Téléphone :</strong> {contact.phone}
                    </p>
                    <p style={styles.detail}>
                      <strong>E-mail :</strong>{" "}
                      {contact.email || "Non renseigné"}
                    </p>
                    <p style={styles.smallText}>
                      Identifiant du membre : {contact.submitter_id}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section style={styles.section}>
  <div style={styles.sectionHeader}>
    <div>
      <h2 style={styles.sectionTitle}>Gestion des membres</h2>
      <p style={styles.muted}>
        Consultez les membres inscrits sur la plateforme LASAF.
      </p>
    </div>

    <button onClick={chargerMembres} style={styles.refreshButton}>
      Actualiser
    </button>
  </div>

  {chargementMembres ? (
    <p>Chargement des membres...</p>
  ) : membres.length === 0 ? (
    <p>Aucun membre inscrit pour le moment.</p>
  ) : (
    <div style={styles.annoncesGrid}>
      {membres.map((membre) => (
        <article key={membre.id} style={styles.annonceCard}>
          <h3 style={styles.cardTitle}>
            {membre.full_name || "Nom non renseigné"}
          </h3>

          <p style={styles.detail}>
            <strong>Téléphone :</strong>{" "}
            {membre.phone || "Non renseigné"}
          </p>

          <p style={styles.detail}>
            <strong>Type de compte :</strong>{" "}
            {afficherTypeMembre(membre.user_type)}
          </p>

          <p style={styles.smallText}>
            Inscrit le{" "}
            {new Date(membre.created_at).toLocaleDateString("fr-FR")}
          </p>
          <button
  disabled={suppression === membre.id}
  onClick={() => supprimerMembre(membre)}
  style={{
    background: "#b42318",
    color: "white",
    border: 0,
    padding: "12px 16px",
    borderRadius: 6,
    cursor: "pointer",
    marginTop: 12,
    width: "100%",
    opacity: suppression === membre.id ? 0.6 : 1,
  }}
>
  {suppression === membre.id
    ? "Suppression en cours..."
    : "Supprimer définitivement ce membre"}
</button>
        </article>
      ))}
    </div>
  )}
</section>

<section style={styles.section}>
  <div style={styles.sectionHeader}>
    <div>
      <h2 style={styles.sectionTitle}>Gestion des avis</h2>
      <p style={styles.muted}>
        Consultez, validez ou refusez les avis déposés sur LASAF et ses annonces.
      </p>
    </div>

    <button onClick={chargerAvis} style={styles.refreshButton}>
      Actualiser
    </button>
  </div>

  {chargementAvis ? (
    <p>Chargement des avis...</p>
  ) : avis.length === 0 ? (
    <p>Aucun avis reçu pour le moment.</p>
  ) : (
    <div style={styles.annoncesGrid}>
      {avis.map((item) => {
        const annonce = annonces.find(
          (a) => a.id === item.annonce_id
        );

        return (
          <article key={item.id} style={styles.annonceCard}>
            <div style={styles.annonceTop}>
              <span style={styles.tag}>
                {item.type_avis === "plateforme"
                  ? "AVIS SUR LASAF"
                  : "AVIS SUR UN BIEN"}
              </span>

              <span
                style={{
                  ...styles.status,
                  background: item.statut === "publie"
                    ? "#e4f5eb"
                    : item.statut === "refuse"
                    ? "#fde8e8"
                    : "#fff3d8",
                  color: item.statut === "publie"
                    ? "#187344"
                    : item.statut === "refuse"
                    ? "#b42318"
                    : "#946200",
                }}
              >
                {item.statut === "publie"
                  ? "Publié"
                  : item.statut === "refuse"
                  ? "Refusé"
                  : "En attente"}
              </span>
            </div>

            <h3 style={styles.cardTitle}>
              {item.type_avis === "plateforme"
                ? "LASAF IMMOBILIER"
                : annonce?.titre || "Annonce associée"}
            </h3>

            <p style={styles.price}>
              {"★".repeat(item.note)}
              {"☆".repeat(5 - item.note)}
              {" "}
              <span style={styles.detail}>{item.note}/5</span>
            </p>

            {item.profil_auteur && (
              <p style={styles.detail}>
                <strong>Profil :</strong> {item.profil_auteur}
              </p>
            )}

            <p style={styles.detail}>
              <strong>Commentaire :</strong> {item.commentaire}
            </p>

            <p style={styles.smallText}>
              Déposé le{" "}
              {new Date(item.created_at).toLocaleDateString("fr-FR")}
            </p>

            {item.statut === "en_attente" && (
              <div style={styles.actions}>
                <button
                  disabled={miseAJour === item.id}
                  onClick={() => changerStatutAvis(item.id, "publie")}
                  style={styles.approveButton}
                >
                  Publier
                </button>

                <button
                  disabled={miseAJour === item.id}
                  onClick={() => changerStatutAvis(item.id, "refuse")}
                  style={styles.rejectButton}
                >
                  Refuser
                </button>
              </div>
            )}

            <button
              disabled={suppression === item.id}
              onClick={() => supprimerAvis(item.id)}
              style={{
                background: "#b42318",
                color: "white",
                border: 0,
                padding: "12px 16px",
                borderRadius: 6,
                cursor: "pointer",
                marginTop: 12,
                width: "100%",
              }}
            >
              {suppression === item.id
                ? "Suppression en cours..."
                : "Supprimer définitivement"}
            </button>
          </article>
        );
      })}
    </div>
  )}
</section>

        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Gestion des annonces</h2>
              <p style={styles.muted}>
                Examinez chaque annonce avant sa publication.
              </p>
            </div>
            <button
              onClick={chargerAnnonces}
              style={styles.refreshButton}
            >
              Actualiser
            </button>
          </div>

          {annonces.length === 0 ? (
            <p>Aucune annonce à afficher.</p>
          ) : (
            <div style={styles.annoncesGrid}>
              {annonces.map((annonce) => {
                const couleur = couleurStatut(annonce.statut);
                const contact = contacts.find(
                  (c) => c.annonce_id === annonce.id
                );

                return (
                  <article key={annonce.id} style={styles.annonceCard}>
                    <div style={styles.annonceTop}>
                      <span style={styles.tag}>LASAF IMMOBILIER</span>
                      <span
                        style={{
                          ...styles.status,
                          background: couleur.fond,
                          color: couleur.texte,
                        }}
                      >
                        {afficherStatut(annonce.statut)}
                      </span>
                    </div>

                    <h3 style={styles.cardTitle}>{annonce.titre}</h3>

                    <p style={styles.detail}>
                      <strong>Type :</strong> {annonce.type_bien}
                    </p>
                    <p style={styles.detail}>
                      <strong>Ville :</strong> {annonce.ville}
                    </p>
                    <p style={styles.detail}>
                      <strong>Quartier :</strong>{" "}
                      {annonce.quartier || "Non précisé"}
                    </p>
                    <p style={styles.detail}>
                      <strong>Surface :</strong>{" "}
                      {annonce.surface_m2 ?? "Non précisée"} m²
                    </p>
                    <p style={styles.price}>
                      {annonce.prix_fcfa !== null
                        ? `${annonce.prix_fcfa.toLocaleString("fr-FR")} FCFA`
                        : "Prix non précisé"}
                    </p>
                    <p style={styles.detail}>
                      <strong>Document foncier :</strong>{" "}
                      {annonce.document_foncier || "Non précisé"}
                    </p>
                    <p style={styles.detail}>
                      <strong>Description :</strong>{" "}
                      {annonce.description || "Aucune description"}
                    </p>
                    <p style={styles.smallText}>
                      Reçue le{" "}
                      {new Date(annonce.created_at).toLocaleDateString("fr-FR")}
                    </p>

                    {contact && (
                      <div style={styles.privateContact}>
                        <strong>Contact du déposant</strong>
                        <p style={styles.detail}>
                          Téléphone : {contact.phone}
                        </p>
                        <p style={styles.detail}>
                          E-mail : {contact.email || "Non renseigné"}
                        </p>
                      </div>
                    )}

                    {annonce.statut === "en_attente" && (
                      <div style={styles.actions}>
                        <button
                          disabled={miseAJour === annonce.id}
                          onClick={() =>
                            changerStatut(annonce.id, "publie")
                          }
                          style={styles.approveButton}
                        >
                          {miseAJour === annonce.id
                            ? "Traitement..."
                            : "Valider et publier"}
                        </button>

                        <button
                          disabled={miseAJour === annonce.id}
                          onClick={() =>
                            changerStatut(annonce.id, "refuse")
                          }
                          style={styles.rejectButton}
                        >
                          Refuser
                        </button>
                      </div>
                    )}

                    {annonce.statut === "publie" && (
                      <button
                        disabled={miseAJour === annonce.id}
                        onClick={() =>
                          changerStatut(annonce.id, "vendu")
                        }
                        style={styles.soldButton}
                      >
                        {miseAJour === annonce.id
                          ? "Traitement..."
                          : "Marquer comme vendu"}
                      </button>
                    )}
                    <button
  disabled={suppression === annonce.id}
  onClick={() => supprimerAnnonce(annonce)}
  style={{
    background: "#b42318",
    color: "white",
    border: 0,
    padding: "12px 16px",
    borderRadius: 6,
    cursor: "pointer",
    marginTop: 12,
    width: "100%",
    opacity: suppression === annonce.id ? 0.6 : 1,
  }}
>
  {suppression === annonce.id
    ? "Suppression en cours..."
    : "Supprimer définitivement"}
</button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer style={styles.footer}>
          © {new Date().getFullYear()} LASAF IMMOBILIER — Administration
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
    padding: 25,
    color: "#172947",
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
    color: "white",
  },
  headerActions: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },
  headerButton: {
    background: "transparent",
    color: "white",
    border: "1px solid #d6b45b",
    padding: "11px 16px",
    borderRadius: 7,
    cursor: "pointer",
  },
  logout: {
    background: "#c6a34b",
    color: "#101d35",
    border: 0,
    padding: "11px 16px",
    borderRadius: 7,
    cursor: "pointer",
    fontWeight: "bold",
  },
  container: {
    maxWidth: 1150,
    margin: "auto",
    padding: "30px 20px",
  },
  welcome: {
    background: "#172947",
    color: "white",
    padding: 35,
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
    fontSize: 30,
    margin: "12px 0",
  },
  welcomeText: {
    color: "#dce3ef",
    lineHeight: 1.6,
  },
  message: {
    padding: 15,
    background: "#fff3d8",
    color: "#765400",
    borderRadius: 8,
    marginBottom: 20,
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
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
  section: {
    background: "white",
    padding: 25,
    borderRadius: 12,
    marginBottom: 25,
    boxShadow: "0 3px 15px rgba(0,0,0,0.04)",
  },
  sectionTitle: {
    color: "#172947",
    fontSize: 21,
    marginTop: 0,
  },
  muted: {
    color: "#7a8495",
    fontSize: 14,
  },
  contactGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: 15,
  },
  contactCard: {
    background: "#f7f8fb",
    border: "1px solid #e4e8ef",
    borderRadius: 9,
    padding: 17,
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 15,
    marginBottom: 20,
  },
  refreshButton: {
    background: "#172947",
    color: "white",
    border: 0,
    padding: "11px 17px",
    borderRadius: 7,
    cursor: "pointer",
  },
  annoncesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 18,
  },
  annonceCard: {
    border: "1px solid #e4e8ef",
    borderRadius: 10,
    padding: 19,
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
  tag: {
    color: "#a08032",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  status: {
    padding: "6px 10px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: "bold",
  },
  cardTitle: {
    color: "#172947",
    fontSize: 18,
  },
  detail: {
    color: "#657086",
    fontSize: 14,
    lineHeight: 1.5,
    overflowWrap: "anywhere",
  },
  price: {
    color: "#a08032",
    fontSize: 18,
    fontWeight: "bold",
  },
  smallText: {
    color: "#8992a1",
    fontSize: 11,
    overflowWrap: "anywhere",
  },
  privateContact: {
    background: "#f5f6f9",
    borderLeft: "3px solid #c6a34b",
    padding: 12,
    marginTop: 15,
    borderRadius: 5,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 18,
  },
  approveButton: {
    background: "#16834a",
    color: "white",
    border: 0,
    padding: "12px 14px",
    borderRadius: 6,
    cursor: "pointer",
    flex: 1,
  },
  rejectButton: {
    background: "#b83232",
    color: "white",
    border: 0,
    padding: "12px 14px",
    borderRadius: 6,
    cursor: "pointer",
  },
  soldButton: {
    background: "#172947",
    color: "white",
    border: 0,
    padding: "12px 16px",
    borderRadius: 6,
    cursor: "pointer",
    marginTop: 15,
  },
  buttonDark: {
    background: "#172947",
    color: "white",
    border: 0,
    padding: "12px 18px",
    borderRadius: 7,
    cursor: "pointer",
  },
  footer: {
    textAlign: "center",
    color: "#8791a2",
    fontSize: 12,
    padding: "25px 10px 10px",
  },
};
