import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Vérifier la session de l'administrateur
    const token = request.headers
      .get("authorization")
      ?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { error: "Authentification requise." },
        { status: 401 }
      );
    }

    const supabaseAuth = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data: authData, error: authError } =
      await supabaseAuth.auth.getUser(token);

    if (authError || !authData.user ||
        authData.user.app_metadata?.role !== "admin") {
      return NextResponse.json(
        { error: "Accès réservé à l'administrateur LASAF." },
        { status: 403 }
      );
    }

    const { id } = await params;
    // Vérifier que le compte ciblé n'est pas un administrateur
const { data: membreCible, error: membreCibleError } =
  await supabaseAdmin.auth.admin.getUserById(id);

if (membreCibleError) throw membreCibleError;
console.log(
  "Vérification du membre ciblé :",
  id,
  membreCible.user?.email,
  membreCible.user?.app_metadata
);

if (membreCible.user?.app_metadata?.role === "admin") {
  return NextResponse.json(
    { error: "Impossible de supprimer un compte administrateur." },
    { status: 403 }
  );
}

    if (!id || id === authData.user.id) {
      return NextResponse.json(
        { error: "Identifiant invalide ou suppression de votre propre compte interdite." },
        { status: 400 }
      );
    }

    // Récupérer les annonces du membre
const { data: annonces, error: annoncesError } = await supabaseAdmin
  .from("annonces")
  .select("id")
  .eq("user_id", id);

if (annoncesError) throw annoncesError;

// Récupérer les photos dans le dossier personnel du membre
const { data: fichiers, error: fichiersError } =
  await supabaseAdmin.storage
    .from("annonces-photos")
    .list(id);

if (fichiersError) throw fichiersError;

// Supprimer les photos du membre
const cheminsPhotos = (fichiers || [])
  .filter((fichier) => fichier.id !== null)
  .map((fichier) => `${id}/${fichier.name}`);

if (cheminsPhotos.length > 0) {
  const { error: photosError } = await supabaseAdmin.storage
    .from("annonces-photos")
    .remove(cheminsPhotos);

  if (photosError) throw photosError;
}
    // Supprimer les contacts déposés par le membre
    const { error: contactsError } = await supabaseAdmin
      .from("listing_contacts")
      .delete()
      .eq("submitter_id", id);

    if (contactsError) throw contactsError;

    // Supprimer les contacts associés à ses annonces
    const annonceIds = (annonces || []).map((annonce) => annonce.id);

    if (annonceIds.length > 0) {
      const { error: contactsAnnoncesError } = await supabaseAdmin
        .from("listing_contacts")
        .delete()
        .in("annonce_id", annonceIds);

      if (contactsAnnoncesError) throw contactsAnnoncesError;
    }

    // Supprimer les annonces
    const { error: suppressionAnnoncesError } = await supabaseAdmin
      .from("annonces")
      .delete()
      .eq("user_id", id);

    if (suppressionAnnoncesError) throw suppressionAnnoncesError;

    // Supprimer les notifications
    const { error: notificationsError } = await supabaseAdmin
      .from("notifications")
      .delete()
      .eq("user_id", id);

    if (notificationsError) throw notificationsError;

    // Supprimer le profil
    const { error: profilError } = await supabaseAdmin
      .from("profiles")
      .delete()
      .eq("id", id);

    if (profilError) throw profilError;

    // Supprimer le compte utilisateur Supabase
    const { error: compteError } =
      await supabaseAdmin.auth.admin.deleteUser(id);

    if (compteError) throw compteError;

    return NextResponse.json({
      success: true,
      message: "Membre et données associées supprimés.",
    });
  } catch (error) {
    console.error("Erreur suppression membre :", error);

    return NextResponse.json(
      { error: "La suppression a échoué. Vérifiez les données associées." },
      { status: 500 }
    );
  }
}