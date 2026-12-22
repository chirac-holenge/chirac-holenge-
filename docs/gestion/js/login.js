
/* NOVATECH GROUP
   Connexion des administrateurs et travailleurs
*/

const form = document.getElementById("loginForm");
const telephoneInput = document.getElementById("telephone");
const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

function afficherMessage(message, couleur = "red") {
    loginMessage.textContent = message;
    loginMessage.style.color = couleur;
}

function convertirIdentifiant(identifiant) {
    const valeur = identifiant.trim();

    // Les administrateurs utilisent leur adresse e-mail.
    if (valeur.includes("@")) {
        return valeur.toLowerCase();
    }

    // Les travailleurs utilisent leur numéro de téléphone.
    let numero = valeur.replace(/\D/g, "");

    // Convertir un numéro local commençant par 0 en format 243.
    if (numero.startsWith("0")) {
        numero = "243" + numero.substring(1);
    }

    return numero + "@workers.novatech.invalid";
}

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const identifiant = telephoneInput.value.trim();
    const motDePasse = passwordInput.value;

    if (!identifiant || !motDePasse) {
        afficherMessage("Veuillez remplir tous les champs.");
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "CONNEXION EN COURS...";
    afficherMessage("");

    let authentifie = false;

    try {
        if (typeof supabaseClient === "undefined") {
            throw new Error(
                "La connexion au service Supabase est indisponible."
            );
        }

        const email = convertirIdentifiant(identifiant);

        // 1. Authentification Supabase
        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: motDePasse
            });

        if (error) {
            throw error;
        }

        authentifie = true;

        const utilisateur = data.user;

        if (!utilisateur) {
            throw new Error("Utilisateur introuvable.");
        }

        // 2. Vérifier le profil administrateur
        const { data: profil, error: erreurProfil } =
            await supabaseClient
                .from("profils")
                .select("role")
                .eq("id", utilisateur.id)
                .maybeSingle();

        if (erreurProfil) {
            throw erreurProfil;
        }

        // 3. Redirection de l'administrateur
        if (profil && profil.role === "admin") {
            afficherMessage(
                "Connexion réussie. Bienvenue !",
                "green"
            );

            window.location.href = "dashboard.html";
            return;
        }

        // 4. Vérifier le compte du travailleur
        const { data: travailleur, error: erreurTravailleur } =
            await supabaseClient
                .from("travailleurs")
                .select("id, actif")
                .eq("auth_user_id", utilisateur.id)
                .maybeSingle();

        if (erreurTravailleur) {
            throw erreurTravailleur;
        }

        if (!travailleur) {
            throw new Error(
                "Ce compte n'est pas autorisé à accéder à la plateforme."
            );
        }

        if (travailleur.actif !== true) {
            throw new Error(
                "Votre compte est actuellement désactivé. Contactez l'administration."
            );
        }

        // 5. Redirection du travailleur
        afficherMessage(
            "Connexion réussie. Bienvenue !",
            "green"
        );

        window.location.href = "../workspace-dashboard.html";

    } catch (error) {
        console.error("Erreur de connexion :", error);

        // Fermer la session si l'authentification avait réussi
        // mais qu'une vérification ultérieure a échoué.
        if (authentifie) {
            try {
                await supabaseClient.auth.signOut();
            } catch (erreurDeconnexion) {
                console.error(
                    "Erreur lors de la fermeture de session :",
                    erreurDeconnexion
                );
            }
        }

        afficherMessage(
            error.message || "Une erreur est survenue. Réessayez."
        );

        loginButton.disabled = false;
        loginButton.textContent = "SE CONNECTER";
    }
});
