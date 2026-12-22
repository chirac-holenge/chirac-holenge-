
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // ÉLÉMENTS HTML
    // =====================================

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const taskMessage = document.getElementById("taskMessage");

    // =====================================
    // MENU HAMBURGER
    // =====================================

    if (menuButton && sidebar) {

        menuButton.addEventListener("click", function () {

            const ouvert = sidebar.classList.toggle("open");

            menuButton.setAttribute(
                "aria-expanded",
                String(ouvert)
            );

        });

    }

    // Fermer le menu après sélection
    document.querySelectorAll(".nav-link").forEach(function (link) {

        link.addEventListener("click", function () {

            if (sidebar) {
                sidebar.classList.remove("open");
            }

            if (menuButton) {
                menuButton.setAttribute("aria-expanded", "false");
            }

        });

    });

    // =====================================
    // AFFICHAGE DES MESSAGES
    // =====================================

    function afficherMessage(message, type = "info") {

        if (!taskMessage) return;

        taskMessage.textContent = message;
        taskMessage.className = "task-message " + type;

    }

    // =====================================
    // CONNEXION INTERNET
    // =====================================

    function verifierConnexion() {

        if (!connectionStatus) return;

        if (navigator.onLine) {

            connectionStatus.textContent = "● En ligne";
            connectionStatus.className = "connection-online";

        } else {

            connectionStatus.textContent = "● Hors ligne";
            connectionStatus.className = "connection-offline";

        }

    }

    window.addEventListener("online", verifierConnexion);
    window.addEventListener("offline", verifierConnexion);

    verifierConnexion();

    // =====================================
    // STATISTIQUES
    // =====================================

    const statistiques = [
        "totalTasks",
        "pendingTasks",
        "activeTasks",
        "completedTasks"
    ];

    statistiques.forEach(function (id) {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = "0";
        }

    });

    // =====================================
    // VÉRIFICATION ADMINISTRATEUR
    // =====================================

    async function verifierAdministrateur() {

        try {

            const { data, error } =
                await supabaseClient.auth.getSession();

            if (error || !data.session) {

                window.location.replace("login.html");
                return false;

            }

            const utilisateur = data.session.user;

            const { data: profil, error: profilError } =
                await supabaseClient
                    .from("profils")
                    .select("role")
                    .eq("id", utilisateur.id)
                    .maybeSingle();

            if (
                profilError ||
                !profil ||
                profil.role !== "admin"
            ) {

                await supabaseClient.auth.signOut();

                alert("Accès réservé à l'administrateur.");

                window.location.replace("login.html");

                return false;

            }

            return true;

        } catch (erreur) {

            console.error(
                "Erreur de vérification administrateur :",
                erreur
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

        logoutButton.addEventListener("click", async function () {

            if (!confirm("Voulez-vous vraiment vous déconnecter ?")) {
                return;
            }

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
                    throw error;
                }

                window.location.replace("login.html");

            } catch (erreur) {

                console.error("Erreur de déconnexion :", erreur);

                afficherMessage(
                    "La déconnexion a échoué. Réessayez.",
                    "error"
                );

            }

        });

    }

    // =====================================
    // INITIALISATION DU MODULE
    // =====================================

    async function initialiserModule() {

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
            "Le module Tâches et objectifs est préparé. Les attributions, suivis et évaluations seront activés après la configuration des tables et des règles de sécurité dans Supabase.",
            "info"
        );

    }

    initialiserModule();

});
