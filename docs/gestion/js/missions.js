

document.addEventListener("DOMContentLoaded", () => {

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const missionMessage = document.getElementById("missionMessage");

    // =====================================
    // AFFICHAGE DES MESSAGES
    // =====================================

    function afficherMessage(message, type = "info") {
        if (!missionMessage) return;

        missionMessage.textContent = message;
        missionMessage.className = "mission-message " + type;
    }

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

        });

        // Fermer le menu après sélection d'un lien
        sidebar.querySelectorAll(".nav-link").forEach(lien => {

            lien.addEventListener("click", () => {
                sidebar.classList.remove("open");
                menuButton.setAttribute("aria-expanded", "false");
            });

        });

        // Fermer en cliquant à l'extérieur
        document.addEventListener("click", event => {

            if (
                sidebar.classList.contains("open") &&
                !sidebar.contains(event.target) &&
                !menuButton.contains(event.target)
            ) {

                sidebar.classList.remove("open");
                menuButton.setAttribute("aria-expanded", "false");

            }

        });

    }

    // =====================================
    // VÉRIFICATION DE LA CONNEXION INTERNET
    // =====================================

    function verifierConnexion() {

        if (!connectionStatus) return;

        if (navigator.onLine) {

            connectionStatus.textContent = "En ligne";
            connectionStatus.className = "connection-online";

        } else {

            connectionStatus.textContent = "Hors ligne";
            connectionStatus.className = "connection-offline";

        }

    }

    window.addEventListener("online", verifierConnexion);
    window.addEventListener("offline", verifierConnexion);

    verifierConnexion();

    // =====================================
    // STATISTIQUES
    // =====================================

    function initialiserStatistiques() {

        const totalMissions = document.getElementById("totalMissions");
        const activeMissions = document.getElementById("activeMissions");
        const completedMissions = document.getElementById("completedMissions");
        const pendingMissions = document.getElementById("pendingMissions");

        if (totalMissions) {
            totalMissions.textContent = "0";
        }

        if (activeMissions) {
            activeMissions.textContent = "0";
        }

        if (completedMissions) {
            completedMissions.textContent = "0";
        }

        if (pendingMissions) {
            pendingMissions.textContent = "0";
        }

    }

    // =====================================
    // VÉRIFICATION ADMINISTRATEUR
    // =====================================

    async function verifierAdministrateur() {

        try {

            const { data: sessionData, error: sessionError } =
                await supabaseClient.auth.getSession();

            if (sessionError || !sessionData.session) {

                window.location.href = "login.html";
                return false;

            }

            const user = sessionData.session.user;

            const { data: profil, error: profilError } =
                await supabaseClient
                    .from("profils")
                    .select("role")
                    .eq("id", user.id)
                    .single();

            if (
                profilError ||
                !profil ||
                profil.role !== "admin"
            ) {

                await supabaseClient.auth.signOut();

                alert("Accès réservé à l'administrateur.");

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
    // DÉCONNEXION
    // =====================================

    if (logoutButton) {

        logoutButton.addEventListener("click", async () => {

            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            if (
                typeof supabaseClient === "undefined" ||
                !supabaseClient
            ) {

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
                        "Erreur lors de la déconnexion.",
                        "error"
                    );

                    return;

                }

                window.location.href = "login.html";

            } catch (error) {

                console.error("Erreur de déconnexion :", error);

                afficherMessage(
                    "Une erreur est survenue pendant la déconnexion.",
                    "error"
                );

            }

        });

    }

    // =====================================
    // INITIALISATION DU MODULE
    // =====================================

    async function initialiserModule() {

        initialiserStatistiques();

        if (
            typeof supabaseClient === "undefined" ||
            !supabaseClient
        ) {

            if (connectionStatus) {
                connectionStatus.textContent =
                    "Supabase indisponible";
                connectionStatus.className = "connection-offline";
            }

            afficherMessage(
                "La connexion à Supabase n'est pas disponible.",
                "error"
            );

            return;

        }

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        afficherMessage(
            "Le module Missions est préparé. Les enregistrements, rapports et dépenses seront activés après la configuration des tables et des règles de sécurité dans Supabase.",
            "info"
        );

    }

    initialiserModule();

});
