
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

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
  photos: string[] | null;
  statut: string;
};

export default function BiensPage() {
  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [photoActive, setPhotoActive] = useState<Record<string, number>>({});

  useEffect(() => {
    async function chargerAnnonces() {
      const { data, error } = await supabase
        .from("annonces")
        .select("*")
        .in("statut", ["publie", "vendu"])
        .order("created_at", { ascending: false });

      if (error) {
        setErreur("Impossible de charger les annonces : " + error.message);
      } else {
        setAnnonces(data || []);
      }

      setChargement(false);
    }

    chargerAnnonces();
  }, []);

  if (chargement) {
    return (
      <main style={styles.loading}>
        Chargement des biens immobiliers...
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <a href="/" style={styles.logoZone}>
          <img
            src="/logo-lasaf.jpeg"
            alt="LASAF IMMOBILIER"
            style={styles.logo}
          />
          <div>
            <h2 style={styles.brand}>LASAF IMMOBILIER</h2>
            <p style={styles.slogan}>Rêver grand, investir malin !</p>
          </div>
        </a>

        <nav style={styles.navigation}>
          <a href="/" style={styles.navLink}>Accueil</a>
          <a href="/inscription" style={styles.navLink}>Inscription</a>
          <a href="/connexion" style={styles.navButton}>Espace membre</a>
        </nav>
      </header>

      <section style={styles.hero}>
        <p style={styles.eyebrow}>VOTRE PARTENAIRE IMMOBILIER EN CÔTE D'IVOIRE</p>
        <h1 style={styles.heroTitle}>Découvrez nos biens immobiliers</h1>
        <p style={styles.heroText}>
          Trouvez le terrain ou le bien immobilier qui correspond à votre
          projet. LASAF IMMOBILIER vous accompagne dans votre investissement.
        </p>
        <a href="#catalogue" style={styles.heroButton}>
          Découvrir les annonces
        </a>
      </section>

      <div style={styles.container}>
        <section id="catalogue">
          <div style={styles.sectionHeader}>
            <div>
              <p style={styles.sectionEyebrow}>NOTRE SÉLECTION</p>
              <h2 style={styles.sectionTitle}>Nos annonces immobilières</h2>
              <p style={styles.muted}>
                {annonces.length} bien(s) disponible(s) dans notre catalogue,
                vendus compris.
              </p>
            </div>
          </div>

          {erreur && (
            <div style={styles.error}>
              {erreur}
            </div>
          )}

          {annonces.length === 0 && !erreur && (
            <div style={styles.empty}>
              <h3>Aucun bien immobilier publié pour le moment.</h3>
              <p>Revenez bientôt découvrir nos nouvelles offres.</p>
            </div>
          )}

          <div style={styles.grid}>
            {annonces.map((annonce) => {
              const photos = annonce.photos || [];
              const indexPhoto = photoActive[annonce.id] || 0;
              const estVendu = annonce.statut === "vendu";

              return (
                <article key={annonce.id} style={styles.card}>
                  <div style={styles.imageContainer}>
                    {photos.length > 0 ? (
                      <img
                        src={photos[indexPhoto]}
                        alt={annonce.titre}
                        style={styles.image}
                      />
                    ) : (
                      <div style={styles.noImage}>
                        <span>Aucune photo disponible</span>
                      </div>
                    )}

                    <span
                      style={{
                        ...styles.badge,
                        background: estVendu ? "#b42318" : "#16834a",
                      }}
                    >
                      {estVendu ? "VENDU" : "DISPONIBLE"}
                    </span>

                    {photos.length > 1 && (
                      <>
                        <button
                          onClick={() =>
                            setPhotoActive((prev) => ({
                              ...prev,
                              [annonce.id]:
                                (indexPhoto - 1 + photos.length) % photos.length,
                            }))
                          }
                          style={styles.leftArrow}
                          aria-label="Photo précédente"
                        >
                          ❮
                        </button>

                        <button
                          onClick={() =>
                            setPhotoActive((prev) => ({
                              ...prev,
                              [annonce.id]: (indexPhoto + 1) % photos.length,
                            }))
                          }
                          style={styles.rightArrow}
                          aria-label="Photo suivante"
                        >
                          ❯
                        </button>

                        <span style={styles.photoCounter}>
                          {indexPhoto + 1} / {photos.length}
                        </span>
                      </>
                    )}
                  </div>

                  <div style={styles.cardContent}>
                    <p style={styles.type}>{annonce.type_bien}</p>

                    <h3 style={styles.cardTitle}>{annonce.titre}</h3>

                    <p style={styles.location}>
                      📍 {annonce.quartier ? `${annonce.quartier}, ` : ""}
                      {annonce.ville}
                    </p>

                    <div style={styles.features}>
                      <div style={styles.feature}>
                        <span style={styles.featureLabel}>Surface</span>
                        <strong>
                          {annonce.surface_m2 !== null
                            ? `${annonce.surface_m2} m²`
                            : "Non précisée"}
                        </strong>
                      </div>

                      <div style={styles.feature}>
                        <span style={styles.featureLabel}>Document</span>
                        <strong>
                          {annonce.document_foncier || "Non précisé"}
                        </strong>
                      </div>
                    </div>

                    <p style={styles.price}>
                      {annonce.prix_fcfa !== null
                        ? `${annonce.prix_fcfa.toLocaleString("fr-FR")} FCFA`
                        : "Prix sur demande"}
                    </p>

                    {annonce.description && (
                      <div style={styles.description}>
                        {annonce.description}
                      </div>
                    )}

                    <a
                      href={`https://wa.me/2250151288644?text=${encodeURIComponent(
                        `Bonjour LASAF IMMOBILIER, je souhaite des informations sur le bien : ${annonce.titre}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={styles.whatsapp}
                    >
                      Contacter LASAF sur WhatsApp
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <section style={styles.contactBanner}>
        <h2>Vous recherchez un bien immobilier ?</h2>
        <p>
          Confiez votre projet à LASAF IMMOBILIER. Nous sommes à votre
          disposition pour vous accompagner.
        </p>
        <a
          href="https://wa.me/2250151288644?text=Bonjour%20LASAF%20IMMOBILIER%2C%20je%20souhaite%20un%20accompagnement%20immobilier."
          target="_blank"
          rel="noopener noreferrer"
          style={styles.bannerButton}
        >
          Parler à un conseiller
        </a>
      </section>

      <footer style={styles.footer}>
        <h3>LASAF IMMOBILIER</h3>
        <p>Rêver grand, investir malin !</p>
        <p>© {new Date().getFullYear()} LASAF IMMOBILIER. Tous droits réservés.</p>
        <a href="/" style={styles.footerLink}>Retour à l'accueil</a>
      </footer>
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
    color: "#172947",
    fontSize: 18,
  },
  header: {
    background: "#101d35",
    color: "white",
    padding: "14px 5%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 15,
  },
  logoZone: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    textDecoration: "none",
  },
  logo: {
    width: 62,
    height: 62,
    objectFit: "contain",
    background: "white",
    borderRadius: 8,
  },
  brand: {
    color: "#d6b45b",
    margin: 0,
    fontSize: 19,
  },
  slogan: {
    color: "white",
    fontSize: 12,
    margin: "5px 0 0",
  },
  navigation: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 18,
  },
  navLink: {
    color: "white",
    textDecoration: "none",
    fontSize: 14,
  },
  navButton: {
    background: "#c6a34b",
    color: "#101d35",
    padding: "11px 16px",
    borderRadius: 7,
    textDecoration: "none",
    fontWeight: "bold",
    fontSize: 13,
  },
  hero: {
    background: "linear-gradient(120deg, #101d35, #263e61)",
    color: "white",
    padding: "75px 20px",
    textAlign: "center",
  },
  eyebrow: {
    color: "#d6b45b",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  heroTitle: {
    fontSize: 34,
    maxWidth: 750,
    margin: "18px auto",
    lineHeight: 1.25,
  },
  heroText: {
    maxWidth: 650,
    margin: "0 auto 28px",
    color: "#dce3ef",
    lineHeight: 1.7,
    fontSize: 16,
  },
  heroButton: {
    display: "inline-block",
    background: "#c6a34b",
    color: "#101d35",
    textDecoration: "none",
    padding: "14px 24px",
    borderRadius: 7,
    fontWeight: "bold",
  },
  container: {
    maxWidth: 1150,
    margin: "auto",
    padding: "45px 20px",
  },
  sectionHeader: {
    marginBottom: 25,
  },
  sectionEyebrow: {
    color: "#a08032",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  sectionTitle: {
    fontSize: 27,
    color: "#172947",
    margin: "8px 0",
  },
  muted: {
    color: "#7a8495",
    fontSize: 14,
  },
  error: {
    background: "#fde8e8",
    color: "#b42318",
    padding: 15,
    borderRadius: 8,
  },
  empty: {
    textAlign: "center",
    background: "white",
    padding: 40,
    borderRadius: 12,
    color: "#69758a",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 24,
  },
  card: {
    background: "white",
    borderRadius: 13,
    overflow: "hidden",
    boxShadow: "0 4px 18px rgba(0,0,0,0.06)",
    border: "1px solid #e7eaf0",
  },
  imageContainer: {
    position: "relative",
    height: 245,
    background: "#e8ebf0",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
  noImage: {
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#778195",
    fontSize: 14,
  },
  badge: {
    position: "absolute",
    top: 14,
    left: 14,
    color: "white",
    padding: "8px 12px",
    borderRadius: 5,
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  leftArrow: {
    position: "absolute",
    top: "50%",
    left: 10,
    transform: "translateY(-50%)",
    background: "rgba(0,0,0,0.65)",
    color: "white",
    border: 0,
    borderRadius: "50%",
    width: 38,
    height: 38,
    cursor: "pointer",
  },
  rightArrow: {
    position: "absolute",
    top: "50%",
    right: 10,
    transform: "translateY(-50%)",
    background: "rgba(0,0,0,0.65)",
    color: "white",
    border: 0,
    borderRadius: "50%",
    width: 38,
    height: 38,
    cursor: "pointer",
  },
  photoCounter: {
    position: "absolute",
    bottom: 12,
    right: 12,
    background: "rgba(0,0,0,0.7)",
    color: "white",
    padding: "5px 10px",
    borderRadius: 15,
    fontSize: 12,
  },
  cardContent: {
    padding: 20,
  },
  type: {
    color: "#a08032",
    fontWeight: "bold",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  cardTitle: {
    color: "#172947",
    fontSize: 20,
    margin: "8px 0",
    lineHeight: 1.4,
  },
  location: {
    color: "#68758a",
    fontSize: 14,
  },
  features: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))",
    gap: 10,
    background: "#f6f7fa",
    padding: 12,
    borderRadius: 8,
    marginTop: 17,
  },
  feature: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    minWidth: 0,
  },
  featureLabel: {
    color: "#8992a1",
    fontSize: 11,
  },
  price: {
    color: "#a08032",
    fontSize: 21,
    fontWeight: "bold",
    margin: "20px 0 12px",
  },
  description: {
    color: "#657086",
    fontSize: 14,
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },
  whatsapp: {
    display: "block",
    textAlign: "center",
    background: "#172947",
    color: "white",
    padding: 14,
    borderRadius: 7,
    textDecoration: "none",
    fontWeight: "bold",
    marginTop: 20,
  },
  contactBanner: {
    background: "#172947",
    color: "white",
    textAlign: "center",
    padding: "50px 20px",
  },
  bannerButton: {
    display: "inline-block",
    background: "#c6a34b",
    color: "#101d35",
    padding: "13px 22px",
    borderRadius: 7,
    textDecoration: "none",
    fontWeight: "bold",
    marginTop: 15,
  },
  footer: {
    background: "#101d35",
    color: "white",
    textAlign: "center",
    padding: "30px 15px",
    fontSize: 13,
    lineHeight: 1.8,
  },
  footerLink: {
    color: "#d6b45b",
    textDecoration: "none",
  },
};
