
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // ELEMENTS DE LA PAGE
    // =====================================

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const equipmentMessage = document.getElementById("equipmentMessage");

    // =====================================
    // MENU HAMBURGER
    // =====================================

    if (menuButton && sidebar) {

        menuButton.addEventListener("click", () => {

            const ouvert = sidebar.classList.toggle("open");

            menuButton.setAttribute(
                "aria-expanded",
                String(ouvert)
            );

            menuButton.setAttribute(
                "aria-label",
                ouvert ? "Fermer le menu" : "Ouvrir le menu"
            );

        });

        sidebar.querySelectorAll(".nav-link").forEach(lien => {

            lien.addEventListener("click", () => {

                sidebar.classList.remove("open");

                menuButton.setAttribute("aria-expanded", "false");
                menuButton.setAttribute("aria-label", "Ouvrir le menu");

            });

        });

    } else {

        console.error("Menu hamburger ou sidebar introuvable.");

    }

    // =====================================
    // AFFICHAGE DES MESSAGES
    // =====================================

    function afficherMessage(message, type = "info") {

        if (!equipmentMessage) return;

        equipmentMessage.textContent = message;
        equipmentMessage.className = "equipment-message " + type;
        equipmentMessage.style.display = "block";

    }

    // =====================================
    // CONNEXION INTERNET
    // =====================================

    function verifierConnexionInternet() {

        if (!connectionStatus) return;

        if (navigator.onLine) {

            connectionStatus.textContent =
                "● Connexion Internet disponible";

            connectionStatus.style.color = "#15803d";

        } else {

            connectionStatus.textContent =
                "● Connexion Internet indisponible";

            connectionStatus.style.color = "#dc2626";

        }

    }

    window.addEventListener("online", verifierConnexionInternet);
    window.addEventListener("offline", verifierConnexionInternet);

    verifierConnexionInternet();

    // =====================================
    // STATISTIQUES
    // =====================================

    function initialiserStatistiques() {

        const total = document.getElementById("totalItems");
        const disponible = document.getElementById("availableItems");
        const attribue = document.getElementById("assignedItems");
        const stockFaible = document.getElementById("lowStockItems");

        if (total) total.textContent = "0";
        if (disponible) disponible.textContent = "0";
        if (attribue) attribue.textContent = "0";
        if (stockFaible) stockFaible.textContent = "0";

    }

    initialiserStatistiques();

    // =====================================
    // VERIFICATION SUPABASE
    // =====================================

    function supabaseDisponible() {

        return (
            typeof supabaseClient !== "undefined" &&
            supabaseClient !== null &&
            supabaseClient.auth
        );

    }

    // =====================================
    // VERIFICATION ADMINISTRATEUR
    // =====================================

    async function verifierAdministrateur() {

        try {

            const { data: sessionData, error: sessionError } =
                await supabaseClient.auth.getSession();

            if (sessionError || !sessionData.session) {

                window.location.href = "login.html";
                return false;

            }

            const utilisateur = sessionData.session.user;

            const { data: profil, error: profilError } =
                await supabaseClient
                    .from("profils")
                    .select("role")
                    .eq("id", utilisateur.id)
                    .single();

            if (
                profilError ||
                !profil ||
                profil.role !== "admin"
            ) {

                await supabaseClient.auth.signOut();

                alert(
                    "Accès refusé. Cette section est réservée aux administrateurs."
                );

                window.location.href = "login.html";

                return false;

            }

            return true;

        } catch (error) {

            console.error(
                "Erreur de vérification administrateur :",
                error
            );

            afficherMessage(
                "Impossible de vérifier les autorisations.",
                "error"
            );

            return false;

        }

    }

    // =====================================
    // DECONNEXION
    // =====================================

    if (logoutButton) {

        logoutButton.addEventListener("click", async () => {

            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            if (!supabaseDisponible()) {

                afficherMessage(
                    "Connexion Supabase indisponible.",
                    "error"
                );

                return;

            }

            try {

                const { error } =
                    await supabaseClient.auth.signOut();

                if (error) {

                    afficherMessage(
                        "Erreur pendant la déconnexion.",
                        "error"
                    );

                    return;

                }

                window.location.href = "login.html";

            } catch (error) {

                console.error(error);

                afficherMessage(
                    "Une erreur est survenue pendant la déconnexion.",
                    "error"
                );

            }

        });

    }

    // =====================================
    // BOUTON AJOUTER UN MATERIEL
    // =====================================

    const addEquipmentButton =
        document.getElementById("addEquipmentButton");

    if (addEquipmentButton) {

        addEquipmentButton.addEventListener("click", () => {

            afficherMessage(
                "La fonction d'enregistrement du matériel sera activée après la configuration de la base de données.",
                "info"
            );

        });

    }

    // =====================================
    // INITIALISATION DU MODULE
    // =====================================

    async function initialiserModule() {

        if (!supabaseDisponible()) {

            afficherMessage(
                "La connexion à Supabase n'est pas disponible.",
                "error"
            );

            if (connectionStatus) {

                connectionStatus.textContent =
                    "Connexion indisponible";

                connectionStatus.style.color = "#dc2626";

            }

            return;

        }

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        afficherMessage(
            "Accès administrateur confirmé. Le module matériels et stocks sera activé après la configuration des tables et des règles de sécurité.",
            "info"
        );

    }

    initialiserModule();

});
