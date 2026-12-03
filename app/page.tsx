 "use client";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Listing = {
  id: string;
  type: string;
  title: string;
  city: string;
  district: string;
  area: string;
  price: number;
  document: string;
  titrePropriete: string;
  description: string;
  status: "Disponible" | "Réservé" | "Vendu";
  photos: string[];
};
type AvisPublic = {
  id: string;
  type_avis: "plateforme" | "annonce";
  annonce_id: string | null;
  profil_auteur: "visiteur" | "acquereur" | "vendeur" | null;
  note: number;
  commentaire: string;
  created_at: string;
};
const WA = "2250151288644";
const money=(n:number)=>new Intl.NumberFormat("fr-FR").format(n)+" FCFA";
const contact=(x:Listing)=>"https://wa.me/"+WA+"?text="+encodeURIComponent(`Bonjour LASAF IMMOBILIER, je souhaite des informations sur ${x.title} (${x.id}), à ${x.city}, ${x.district}.`);
export default function Home(){
 const [q,setQ]=useState(""); const [kind,setKind]=useState("Tous les biens"); const [state,setState]=useState("Tous les statuts");
 const [data, setData] = useState<Listing[]>([]);
const [chargement, setChargement] = useState(true);
// Gestion des avis
const [typeAvis, setTypeAvis] = useState("plateforme");
const [annonceAvis, setAnnonceAvis] = useState("");
const [profilAuteur, setProfilAuteur] = useState("visiteur");
const [noteAvis, setNoteAvis] = useState(5);
const [commentaireAvis, setCommentaireAvis] = useState("");
const [envoiAvis, setEnvoiAvis] = useState(false);
const [messageAvis, setMessageAvis] = useState("");
const [avisPublics, setAvisPublics] = useState<AvisPublic[]>([]);

async function envoyerAvis(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setMessageAvis("");

  if (!commentaireAvis.trim()) {
    setMessageAvis("Veuillez saisir votre commentaire.");
    return;
  }

  if (typeAvis === "annonce" && !annonceAvis) {
    setMessageAvis("Veuillez sélectionner un bien immobilier.");
    return;
  }

  setEnvoiAvis(true);

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    setMessageAvis("Veuillez vous connecter pour déposer un avis.");
    setEnvoiAvis(false);
    return;
  }

  const { error } = await supabase.from("avis").insert({
    user_id: user.id,
    type_avis: typeAvis,
    annonce_id: typeAvis === "annonce" ? annonceAvis : null,
    profil_auteur: typeAvis === "annonce" ? profilAuteur : null,
    note: noteAvis,
    commentaire: commentaireAvis.trim(),
    statut: "en_attente",
  });

  if (error) {
    setMessageAvis("Erreur : " + error.message);
  } else {
    setMessageAvis("Merci ! Votre avis a été envoyé et sera publié après validation.");
    setCommentaireAvis("");
    setAnnonceAvis("");
    setNoteAvis(5);
  }

  setEnvoiAvis(false);
}
const [photoActive, setPhotoActive] = useState<{
  photos: string[];
  index: number;
  title: string;
} | null>(null);

// Chargement des annonces
useEffect(() => {
  async function chargerAnnonces() {
    const { data: annonces, error } = await supabase
      .from("annonces")
      .select("id, titre, type_bien, ville, quartier, surface_m2, prix_fcfa, document_foncier, titre_propriete, description, statut, photos")
      .in("statut", ["publie", "vendu"])
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erreur de chargement des annonces :", error.message);
      setChargement(false);
      return;
    }

    setData((annonces || []).map((x) => ({
      id: x.id,
      type: x.type_bien,
      title: x.titre,
      city: x.ville,
      district: x.quartier || "",
      area: x.surface_m2 ? `${x.surface_m2} m²` : "Non renseignée",
      price: x.prix_fcfa || 0,
      document: x.document_foncier || "Non renseigné",
      titrePropriete: x.titre_propriete || "Non renseigné",
      description: x.description || "Aucune description renseignée",
      status: x.statut === "vendu" ? "Vendu" : "Disponible",
      photos: x.photos || [],
    })));

    setChargement(false);
  }

  chargerAnnonces();
}, []);

// Chargement des avis publiés
useEffect(() => {
  async function chargerAvisPublics() {
    const { data, error } = await supabase
      .from("avis")
      .select("id, type_avis, annonce_id, profil_auteur, note, commentaire, created_at")
      .eq("statut", "publie")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erreur de chargement des avis :", error.message);
      return;
    }

    setAvisPublics(data || []);
  }

  chargerAvisPublics();
}, []);
 const items = useMemo(
  () => data.filter(
    (x) =>
      (!q || `${x.title} ${x.city} ${x.district}`.toLowerCase().includes(q.toLowerCase())) &&
      (kind === "Tous les biens" || x.type === kind) &&
      (state === "Tous les statuts" || x.status === state)
  ),
  [data, q, kind, state]
);
 return <main>
  <header className="top">
    <a className="brand" href="/">
  <img
    src="/logo-lasaf.jpeg"
    alt="Logo LASAF IMMOBILIER"
    style={{
      width: 75,
      height: 75,
      objectFit: "contain"
    }}
  />
  <span>
    <b>LASAF IMMOBILIER</b>
    <small>Rêver grand, investir malin !</small>
  </span>
</a>
<nav>
  <a href="#annonces">Annonces</a>
  <a href="#services">Nos services</a>
  <a href="/publier">Publier un bien</a>
  <a href="/connexion">Connexion</a>
  <a className="navbtn" href="/inscription">Inscription</a>
  <a className="navbtn" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">
    Contacter LASAF
  </a>
</nav>
</header>
  
<section
  className="hero"
  style={{
    backgroundImage:
      "linear-gradient(90deg, rgba(3,20,48,0.75), rgba(3,20,48,0.15)), url('/yamoussoukro.jpg')",
  }}
>
  <div>
    <small className="gold">
      L'IMMOBILIER EN CÔTE D'IVOIRE
    </small>

    <h1>Trouvez le bien qui donne vie à vos projets.</h1>

    <p>
      Terrains, maisons, locations et services immobiliers.
      Les annonces sont soumises à la validation de LASAF IMMOBILIER.
    </p>

    <a className="btn goldbtn" href="#annonces">
      Découvrir les annonces
    </a>
  </div>

  <div className="seal">
    <img
      src="/logo-lasaf.jpeg"
      alt="Logo LASAF IMMOBILIER"
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
        borderRadius: "12px",
      }}
    />
  </div>
</section>

  <section className="filters"><label>Recherche<input value={q} onChange={e=>setQ(e.target.value)} placeholder="Ville, quartier, mot-clé"/></label><label>Type<select value={kind} onChange={e=>setKind(e.target.value)}><option>Tous les biens</option><option>Terrain</option><option>Maison</option><option>Appartement</option><option>Location</option></select></label><label>Statut<select value={state} onChange={e=>setState(e.target.value)}><option>Tous les statuts</option><option>Disponible</option><option>Réservé</option><option>Vendu</option></select></label></section>
  
<section className="section" id="annonces">
  <div className="heading">
    <div>
      <small className="gold"></small>
      <h2>⌂ Nos Dernières Annonces</h2>
    </div>
    <a href="#annonces">Voir toutes les annonces →</a>
  </div>

  <div className="cards">
    {items.map((x) => (
      <article className="card" key={x.id}>
        <div className="visual">
          <span className={x.status === "Vendu" ? "sold" : "available"}>
            {x.status === "Vendu" ? "VENDU" : "DISPONIBLE"}
          </span>
          {x.photos.length > 0 && (
  <span className="photo-count">
    {x.photos.length} photo(s)
  </span>
)}

          {x.photos.length > 0 ? (
            <img
              className="main-photo"
              src={x.photos[0]}
              alt={x.title}
              onClick={() =>
                setPhotoActive({
                  photos: x.photos,
                  index: 0,
                  title: x.title,
                })
              }
            />
          ) : (
            <div className="no-photo">
              <b>{x.type === "Maison" ? "⌂" : "▱"}</b>
              <small>LASAF IMMOBILIER</small>
            </div>
          )}

          <div className="photo-info">
  <span>📍 {x.city} - {x.district}</span>
  <span>▣ {x.area}</span>
  <span>📄 Document : {x.document}</span>
  <span>📑 Titre de propriété : {x.titrePropriete}</span>
</div>
          {x.description && (
  <div className="photo-description">
    {x.description}
  </div>
)}
        </div>
        <div className="card-footer">
          <strong className="price">{money(x.price)}</strong>
          <a
            className="arrow-link"
            href={contact(x)}
            target="_blank"
            rel="noreferrer"
            aria-label="Contacter LASAF pour cette annonce"
          >
            →
          </a>
        </div>
      </article>
    ))}
  </div>

  {items.length === 0 && (
    <p className="empty">
      Aucune annonce ne correspond à ces critères.
    </p>
  )}

  <p className="disclaimer">
    Les annonces publiées sont soumises à la vérification de LASAF IMMOBILIER.
  </p>
</section>

<section id="avis" className="avis-section">
  <div className="section-heading">
    <h2>Avis de notre communauté</h2>
    <p>Découvrez les expériences et témoignages de nos utilisateurs.</p>
  </div>

  <div className="avis-liste">
    {avisPublics.length === 0 ? (
      <p>Soyez le premier à partager votre expérience avec LASAF IMMOBILIER.</p>
    ) : (
      avisPublics.map((avis) => (
        <article key={avis.id} className="avis-card">
          <div className="avis-etoiles">
            {"★".repeat(avis.note)}
            {"☆".repeat(5 - avis.note)}
          </div>

          <p>{avis.commentaire}</p>

          <small>
            {avis.type_avis === "plateforme"
              ? "Avis sur LASAF IMMOBILIER"
              : `Avis sur le bien : ${
                  data.find((bien) => bien.id === avis.annonce_id)?.title || "Bien immobilier"
                }`}
          </small>

          {avis.profil_auteur && (
            <small>Profil : {avis.profil_auteur}</small>
          )}
        </article>
      ))
    )}
  </div>
  <div className="avis-formulaire">
  <h3>Partagez votre expérience</h3>
  <p>Votre avis nous aide à améliorer nos services.</p>

  <form onSubmit={envoyerAvis}>
    <label>Type d'avis</label>
    <select
      value={typeAvis}
      onChange={(e) => setTypeAvis(e.target.value)}
    >
      <option value="plateforme">Avis sur LASAF IMMOBILIER</option>
      <option value="annonce">Avis sur un bien immobilier</option>
    </select>

    {typeAvis === "annonce" && (
      <>
        <label>Bien immobilier concerné</label>
        <select
          value={annonceAvis}
          onChange={(e) => setAnnonceAvis(e.target.value)}
        >
          <option value="">Sélectionner un bien</option>
          {data.map((bien) => (
            <option key={bien.id} value={bien.id}>
              {bien.title} - {bien.city}
            </option>
          ))}
        </select>

        <label>Votre profil</label>
        <select
          value={profilAuteur}
          onChange={(e) => setProfilAuteur(e.target.value)}
        >
          <option value="visiteur">Visiteur</option>
          <option value="acquereur">Acquéreur</option>
          <option value="vendeur">Vendeur</option>
        </select>
      </>
    )}

    <label>Votre note</label>
    <select
      value={noteAvis}
      onChange={(e) => setNoteAvis(Number(e.target.value))}
    >
      <option value={5}>★★★★★ - Excellent</option>
      <option value={4}>★★★★ - Très bien</option>
      <option value={3}>★★★ - Bien</option>
      <option value={2}>★★ - Moyen</option>
      <option value={1}>★ - Décevant</option>
    </select>

    <label>Votre commentaire</label>
    <textarea
      value={commentaireAvis}
      onChange={(e) => setCommentaireAvis(e.target.value)}
      placeholder="Partagez votre expérience..."
      rows={5}
      required
    />

    <button type="submit" disabled={envoiAvis}>
      {envoiAvis ? "Envoi en cours..." : "Envoyer mon avis"}
    </button>

    {messageAvis && <p>{messageAvis}</p>}
  </form>
</div>
</section>

  <section className="services" id="services">
  <small className="gold">NOS EXPERTISES</small>
  <h2>Bien plus qu'une annonce immobilière</h2>

  <div className="servicegrid">

    <article>
      <img
        src="https://estateowls.com/backend/blog-thumbnail/1771918957.png"
        alt="Terrain et biens immobiliers"
      />
      <h3>Vente de terrains et biens</h3>
      <p>Commercialisation et accompagnement immobilier.</p>
    </article>

    <article>
      <img
        src="https://assets.zyrosite.com/cdn-cgi/image/format%3Dauto%2Cw%3D1440%2Ch%3D756%2Cfit%3Dcrop%2Cf%3Djpeg/m2WQlxkrGeFrN4yN/2.-taktop-YNqrRJyqE6cLRRg5.png"
        alt="Plans architecturaux 2D et 3D"
      />
      <h3>Plans 2D & 3D</h3>
      <p>Conception et visualisation de projets.</p>
    </article>

    <article>
      <img
        src="https://verified.realestate/assets/images/media/img_jv1.jpg"
        alt="Partenariat immobilier"
      />
      <h3>Apport d'affaires</h3>
      <p>Mise en relation avec nos partenaires.</p>
    </article>

    <article>
      <img
        src="https://www.occupancysolutions.com/cm/dpl/images/articles/1018/5_Traits_For_Successful_Property_Management.jpg"
        alt="Gestion immobilière"
      />
      <h3>Gestion immobilière</h3>
      <p>Suivi et gestion de biens.</p>
    </article>

  </div>
</section>
  <div className="cta-background">

  <section className="cta" id="publier">
    <div>
      <small className="gold">PROPRIÉTAIRES ET PROFESSIONNELS</small>
      <h2>Publiez votre bien sur LASAF IMMOBILIER.</h2>
      <p>
        Les membres inscrits pourront soumettre leurs annonces.
        Chaque annonce sera contrôlée avant publication.
      </p>
    </div>

    <a
      className="btn goldbtn"
      href={`https://wa.me/${WA}?text=${encodeURIComponent("Bonjour LASAF, je souhaite connaître les conditions pour publier une annonce.")}`}
      target="_blank"
    >
      Demander à publier
    </a>
  </section>

</div>
  <footer>
  <a href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">
    Contacter LASAF
  </a>

  <nav className="footer-links">
    <a href="/mentions-legales">Mentions légales</a>
    <a href="/confidentialite">Confidentialité</a>
    <a href="/cgu">CGU</a>
    <a href="/cgv">CGV</a>
    <a href="/cookies">Cookies</a>
    <a href="/accessibilite">Accessibilité</a>
  </nav>

  <small>
    © {new Date().getFullYear()} LASAF IMMOBILIER — Côte d'Ivoire
  </small>
</footer>
  {photoActive && (
  <div
    className="photo-modal"
    onClick={() => setPhotoActive(null)}
  >
    <button
      className="photo-close"
      onClick={() => setPhotoActive(null)}
    >
      ✕
    </button>

    <button
      className="photo-prev"
      onClick={(e) => {
        e.stopPropagation();
        setPhotoActive((p) =>
          p ? {
            ...p,
            index: (p.index - 1 + p.photos.length) % p.photos.length,
          } : null
        );
      }}
    >
      ❮
    </button>

    <img
      src={photoActive.photos[photoActive.index]}
      alt={photoActive.title}
      onClick={(e) => e.stopPropagation()}
    />

    <button
      className="photo-next"
      onClick={(e) => {
        e.stopPropagation();
        setPhotoActive((p) =>
          p ? {
            ...p,
            index: (p.index + 1) % p.photos.length,
          } : null
        );
      }}
    >
      ❯
    </button>

    <small>
      {photoActive.title} — Photo {photoActive.index + 1} / {photoActive.photos.length}
    </small>
  </div>
)}
 </main>;
}
