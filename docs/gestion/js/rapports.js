
document.addEventListener("DOMContentLoaded", () => {

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const reportMessage = document.getElementById("reportMessage");

    // Afficher les messages
    function afficherMessage(message, type = "info") {
        if (!reportMessage) return;

        reportMessage.textContent = message;
        reportMessage.className = "report-message " + type;
    }

    // Vérifier Supabase
    if (typeof supabaseClient === "undefined") {
        if (connectionStatus) {
            connectionStatus.textContent = "Supabase indisponible";
        }

        afficherMessage(
            "La connexion à Supabase n'est pas disponible.",
            "error"
        );
        return;
    }

    // Vérifier Internet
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

    // Menu mobile
    if (menuButton && sidebar) {
        menuButton.addEventListener("click", () => {
            sidebar.classList.toggle("active");
        });
    }

    // Vérifier les droits administrateur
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

    // Déconnexion
    if (logoutButton) {
        logoutButton.addEventListener("click", async () => {

            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            const { error } = await supabaseClient.auth.signOut();

            if (error) {
                afficherMessage(
                    "Erreur lors de la déconnexion.",
                    "error"
                );
                return;
            }

            window.location.href = "login.html";
        });
    }

    // Initialiser les statistiques
    function initialiserStatistiques() {

        const totalReports = document.getElementById("totalReports");
        const pendingReports = document.getElementById("pendingReports");
        const approvedReports = document.getElementById("approvedReports");
        const totalEvaluations = document.getElementById("totalEvaluations");

        if (totalReports) totalReports.textContent = "0";
        if (pendingReports) pendingReports.textContent = "0";
        if (approvedReports) approvedReports.textContent = "0";
        if (totalEvaluations) totalEvaluations.textContent = "0";
    }

    // Initialisation du module
    async function initialiserModule() {

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        initialiserStatistiques();

        afficherMessage(
            "Le module Rapports et évaluations est préparé. Les rapports, validations, évaluations et recommandations seront activés après la configuration des tables et des règles de sécurité dans Supabase.",
            "info"
        );
    }

    initialiserModule();

});
