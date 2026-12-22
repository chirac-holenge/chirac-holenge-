
document.addEventListener("DOMContentLoaded", () => {

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const reportMessage = document.getElementById("reportMessage");

    // =====================================
    // MENU HAMBURGER
    // =====================================

    if (menuButton && sidebar) {

        menuButton.addEventListener("click", (event) => {
            event.stopPropagation();

            const ouvert = sidebar.classList.toggle("open");

            menuButton.setAttribute("aria-expanded", String(ouvert));
        });

        // Fermer en cliquant à l'extérieur
        document.addEventListener("click", (event) => {

            if (
                sidebar.classList.contains("open") &&
                !sidebar.contains(event.target) &&
                !menuButton.contains(event.target)
            ) {
                sidebar.classList.remove("open");
                menuButton.setAttribute("aria-expanded", "false");
            }

        });

        // Fermer après sélection d'une page
        document.querySelectorAll(".nav-link").forEach((link) => {

            link.addEventListener("click", () => {
                sidebar.classList.remove("open");
                menuButton.setAttribute("aria-expanded", "false");
            });

        });

    } else {
        console.error("Bouton hamburger ou sidebar introuvable.");
    }

    // =====================================
    // MESSAGES
    // =====================================

    function afficherMessage(message, type = "info") {

        if (!reportMessage) return;

        reportMessage.textContent = message;
        reportMessage.className = "report-message " + type;

    }

    // =====================================
    // CONNEXION INTERNET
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

    verifierConnexion();

    window.addEventListener("online", verifierConnexion);
    window.addEventListener("offline", verifierConnexion);

    // =====================================
    // STATISTIQUES
    // =====================================

    const statistiques = [
        "totalReports",
        "pendingReports",
        "approvedReports",
        "totalEvaluations"
    ];

    statistiques.forEach((id) => {
        const element = document.getElementById(id);
        if (element) element.textContent = "0";
    });

    // =====================================
    // VÉRIFICATION SUPABASE
    // =====================================

    if (typeof supabaseClient === "undefined") {

        afficherMessage(
            "La connexion à Supabase n'est pas disponible.",
            "error"
        );

        return;
    }

    // =====================================
    // VÉRIFICATION ADMINISTRATEUR
    // =====================================

    async function verifierAdministrateur() {

        try {

            const { data, error } =
                await supabaseClient.auth.getSession();

            if (error || !data.session) {
                window.location.href = "login.html";
                return false;
            }

            const user = data.session.user;

            const { data: profil, error: profilError } =
                await supabaseClient
                    .from("profils")
                    .select("role")
                    .eq("id", user.id)
                    .single();

            if (profilError || !profil || profil.role !== "admin") {

                await supabaseClient.auth.signOut();

                alert("Accès réservé à l'administrateur.");

                window.location.href = "login.html";

                return false;
            }

            return true;

        } catch (error) {

            console.error("Erreur de vérification :", error);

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

            if (!confirm("Voulez-vous vraiment vous déconnecter ?")) {
                return;
            }

            try {

                const { error } = await supabaseClient.auth.signOut();

                if (error) {
                    afficherMessage("Erreur lors de la déconnexion.", "error");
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
    // INITIALISATION
    // =====================================

    async function initialiserModule() {

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        afficherMessage(
            "Le module Rapports et évaluations est prêt. " +
            "Les fonctionnalités seront activées après la configuration " +
            "des tables et des règles de sécurité dans Supabase.",
            "info"
        );

    }

    initialiserModule();

});
