
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function PublierPage() {
  const router = useRouter();

  const [titre, setTitre] = useState("");
  const [typeBien, setTypeBien] = useState("Terrain");
  const [ville, setVille] = useState("");
  const [quartier, setQuartier] = useState("");
  const [surface, setSurface] = useState("");
  const [prix, setPrix] = useState("");
  const [document, setDocument] = useState("");
  const [titrePropriete, setTitrePropriete] = useState("");
  const [description, setDescription] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");

  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    const urls = photos.map(photo => URL.createObjectURL(photo));
    setPreviews(urls);

    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [photos]);

  function choisirPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const fichiers = Array.from(e.target.files || []);

    if (fichiers.length > 8) {
      setMessage("Vous pouvez sélectionner 8 photos maximum.");
      e.target.value = "";
      return;
    }

    const fichierInvalide = fichiers.find(
      fichier =>
        !fichier.type.startsWith("image/") ||
        fichier.size > 5 * 1024 * 1024
    );

    if (fichierInvalide) {
      setMessage("Chaque photo doit être une image de 5 Mo maximum.");
      e.target.value = "";
      return;
    }

    setMessage("");
    setPhotos(fichiers);
  }

  async function envoyerAnnonce(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setChargement(true);

    const { data: { user }, error: erreurConnexion } =
      await supabase.auth.getUser();

    if (erreurConnexion || !user) {
      setMessage("Vous devez vous connecter pour publier une annonce.");
      setChargement(false);
      router.push("/connexion");
      return;
    }

    const cheminsPhotos: string[] = [];
    const liensPhotos: string[] = [];

    try {
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const nomFichier = photo.name.replace(/[^\w.-]/g, "_");
        const chemin = `${user.id}/${Date.now()}-${i}-${nomFichier}`;

        const { error: erreurPhoto } = await supabase.storage
          .from("annonces-photos")
          .upload(chemin, photo, {
            cacheControl: "3600",
            upsert: false,
            contentType: photo.type,
          });

        if (erreurPhoto) {
          throw new Error(
            "Erreur lors de l'envoi d'une photo : " +
            erreurPhoto.message
          );
        }

        cheminsPhotos.push(chemin);

        const { data } = supabase.storage
          .from("annonces-photos")
          .getPublicUrl(chemin);

        liensPhotos.push(data.publicUrl);
      }

      const { data: annonceCreee, error: erreurAnnonce } = await supabase
        .from("annonces")
        .insert({
          user_id: user.id,
          titre,
          type_bien: typeBien,
          ville,
          quartier,
          surface_m2: surface ? Number(surface) : null,
          prix_fcfa: prix ? Number(prix) : null,
          document_foncier: document,
          titre_propriete: titrePropriete,
          description,
          photos: liensPhotos,
          statut: "en_attente",
        })
        .select("id")
        .single();

      if (erreurAnnonce || !annonceCreee) {
        throw new Error(
          "Erreur lors de l'enregistrement de l'annonce : " +
          (erreurAnnonce?.message || "Annonce non créée")
        );
      }

      const { error: erreurContact } = await supabase
        .from("listing_contacts")
        .insert({
          annonce_id: annonceCreee.id,
          submitter_id: user.id,
          phone: telephone,
          email: email || null,
        });

      if (erreurContact) {
        throw new Error(
          "Annonce enregistrée, mais erreur lors de l'enregistrement des coordonnées : " +
          erreurContact.message
        );
      }

      setMessage(
        "Annonce envoyée ! Elle sera vérifiée par LASAF IMMOBILIER."
      );

      setTitre("");
      setTypeBien("Terrain");
      setVille("");
      setQuartier("");
      setSurface("");
      setPrix("");
      setDocument("");
      setDescription("");
      setTelephone("");
      setEmail("");
      setPhotos([]);

    } catch (erreur) {
      if (cheminsPhotos.length > 0) {
        await supabase.storage
          .from("annonces-photos")
          .remove(cheminsPhotos);
      }

      setMessage(
        erreur instanceof Error
          ? erreur.message
          : "Une erreur est survenue."
      );
    } finally {
      setChargement(false);
    }
  }

  const champ: React.CSSProperties = {
    display: "block",
    width: "100%",
    padding: "13px 14px",
    marginTop: 8,
    border: "1px solid #d8dfeb",
    borderRadius: 8,
    boxSizing: "border-box",
    fontSize: 15,
    color: "#17345b",
    background: "#fff",
    outlineColor: "#d9a928",
  };

  const etiquette: React.CSSProperties = {
    display: "block",
    marginBottom: 5,
    fontWeight: 600,
    fontSize: 14,
    color: "#17345b",
  };

  const section: React.CSSProperties = {
    background: "#f8fafc",
    borderRadius: 12,
    padding: 20,
    marginBottom: 22,
    border: "1px solid #e5eaf1",
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f3f6fb",
      padding: "35px 16px",
      fontFamily: "Arial, sans-serif",
      boxSizing: "border-box",
    }}>

      <div style={{
        maxWidth: 760,
        margin: "0 auto",
        background: "#fff",
        padding: 30,
        borderRadius: 18,
        boxShadow: "0 12px 40px rgba(20,45,80,0.10)",
        boxSizing: "border-box",
      }}>

        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <Link href="/">
            <img
              src="/logo-lasaf.jpeg"
              alt="Logo LASAF IMMOBILIER"
              style={{
                width: 110,
                height: 90,
                objectFit: "contain",
              }}
            />
          </Link>

          <h1 style={{
            color: "#17345b",
            fontSize: 28,
            margin: "12px 0 8px",
          }}>
            Publier un bien immobilier
          </h1>

          <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.6 }}>
            Présentez votre bien à LASAF IMMOBILIER et donnez-lui
            une meilleure visibilité.
          </p>

          <p style={{
            color: "#c49419",
            fontWeight: 600,
            fontSize: 13,
          }}>
            Rêver grand, investir malin !
          </p>
        </div>

        <div style={{
          background: "#edf3fa",
          padding: 15,
          borderRadius: 9,
          marginBottom: 25,
          color: "#17345b",
          fontSize: 14,
          lineHeight: 1.6,
        }}>
          <strong>Information importante</strong>
          <p style={{ margin: "5px 0 0" }}>
            Chaque annonce est vérifiée par LASAF IMMOBILIER
            avant sa publication sur la plateforme.
          </p>
        </div>

        {message && (
          <div style={{
            padding: 14,
            background: "#f0f5fb",
            color: "#17345b",
            borderRadius: 9,
            marginBottom: 22,
            fontSize: 14,
            lineHeight: 1.6,
          }}>
            {message}
          </div>
        )}

        <form onSubmit={envoyerAnnonce}>

          <section style={section}>
            <h2 style={{ color: "#17345b", fontSize: 19, marginTop: 0 }}>
              1. Informations sur le bien
            </h2>

            <div style={{ marginBottom: 18 }}>
              <label style={etiquette}>Titre de l'annonce</label>
              <input
                required
                value={titre}
                onChange={e => setTitre(e.target.value)}
                placeholder="Exemple : Terrain de 600 m² à vendre"
                style={champ}
              />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={etiquette}>Type de bien</label>
              <select
                value={typeBien}
                onChange={e => setTypeBien(e.target.value)}
                style={champ}
              >
                <option>Terrain</option>
                <option>Maison</option>
                <option>Appartement</option>
                <option>Villa</option>
                <option>Immeuble</option>
                <option>Autre</option>
              </select>
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={etiquette}>Ville</label>
              <input
                required
                value={ville}
                onChange={e => setVille(e.target.value)}
                placeholder="Exemple : Yamoussoukro"
                style={champ}
              />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={etiquette}>Quartier</label>
              <input
                value={quartier}
                onChange={e => setQuartier(e.target.value)}
                placeholder="Exemple : Sahabo"
                style={champ}
              />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={etiquette}>Surface en m²</label>
              <input
                type="number"
                min="0"
                value={surface}
                onChange={e => setSurface(e.target.value)}
                placeholder="Exemple : 600"
                style={champ}
              />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={etiquette}>Prix en FCFA</label>
              <input
                type="number"
                min="0"
                value={prix}
                onChange={e => setPrix(e.target.value)}
                placeholder="Exemple : 2500000"
                style={champ}
              />
            </div>

            <div style={{ marginBottom: 18 }}>
  <label style={etiquette}>Document</label>
  <input
    value={document}
    onChange={e => setDocument(e.target.value)}
    placeholder="Préciser le document"
    style={champ}
  />
</div>

<div style={{ marginBottom: 18 }}>
  <label style={etiquette}>Titre de propriété</label>
  <select
    value={titrePropriete}
    onChange={e => setTitrePropriete(e.target.value)}
    style={champ}
  >
    <option value="">Sélectionner un titre de propriété</option>
    <option value="Certificat Foncier">Certificat Foncier</option>
    <option value="Titre Foncier">Titre Foncier</option>
    <option value="ACD">ACD</option>
    <option value="CMPF">CMPF</option>
    <option value="ACP">ACP</option>
    <option value="Approbation">Approbation</option>
  </select>
</div>

            <div>
              <label style={etiquette}>Description du bien</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Décrivez votre bien immobilier..."
                rows={5}
                style={{ ...champ, resize: "vertical" }}
              />
            </div>
          </section>

          <section style={section}>
            <h2 style={{ color: "#17345b", fontSize: 19, marginTop: 0 }}>
              2. Coordonnées du propriétaire
            </h2>

            <p style={{
              color: "#64748b",
              fontSize: 13,
              lineHeight: 1.6,
            }}>
              Ces coordonnées restent privées et sont accessibles
              uniquement à LASAF IMMOBILIER.
            </p>

            <div style={{ marginBottom: 18 }}>
              <label style={etiquette}>
                Numéro de téléphone du propriétaire
              </label>
              <input
                type="tel"
                required
                value={telephone}
                onChange={e => setTelephone(e.target.value)}
                placeholder="Exemple : 07 08 33 77 92"
                style={champ}
              />
            </div>

            <div>
              <label style={etiquette}>
                Adresse e-mail du propriétaire (facultatif)
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Exemple : proprietaire@email.com"
                style={champ}
              />
            </div>
          </section>

          <section style={section}>
            <h2 style={{ color: "#17345b", fontSize: 19, marginTop: 0 }}>
              3. Photos du bien
            </h2>

            <p style={{
              color: "#64748b",
              fontSize: 13,
              lineHeight: 1.6,
            }}>
              Ajoutez jusqu'à 8 photos. Chaque photo doit peser
              5 Mo maximum.
            </p>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={choisirPhotos}
              style={{ ...champ, padding: 10 }}
            />

            {previews.length > 0 && (
              <>
                <h3 style={{ color: "#17345b", fontSize: 15 }}>
                  Aperçu des photos sélectionnées
                </h3>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                  gap: 10,
                }}>
                  {previews.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`Photo ${index + 1}`}
                      style={{
                        width: "100%",
                        height: 110,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </section>

          <button
            type="submit"
            disabled={chargement}
            style={{
              width: "100%",
              padding: 16,
              background: chargement ? "#8795a9" : "#17345b",
              color: "#fff",
              border: "none",
              borderRadius: 9,
              fontSize: 16,
              fontWeight: 700,
              cursor: chargement ? "not-allowed" : "pointer",
            }}
          >
            {chargement ? "Envoi en cours..." : "Envoyer mon annonce"}
          </button>
        </form>

        <div style={{
          textAlign: "center",
          marginTop: 25,
          paddingTop: 20,
          borderTop: "1px solid #e5eaf1",
          fontSize: 13,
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
