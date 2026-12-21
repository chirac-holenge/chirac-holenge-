document.addEventListener("DOMContentLoaded", async function () {

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const formationMessage = document.getElementById("formationMessage");

    function afficherMessage(message, type = "info") {
        if (!formationMessage) return;

        formationMessage.textContent = message;
        formationMessage.style.display = "block";

        formationMessage.style.background =
            type === "error" ? "#fdecea" : "#eaf4ff";

        formationMessage.style.color =
            type === "error" ? "#b42318" : "#1769aa";
    }

    if (typeof supabaseClient === "undefined") {
        connectionStatus.textContent =
            "Connexion Supabase indisponible.";

        afficherMessage(
            "Impossible de contacter la base de données.",
            "error"
        );

        return;
    }

    function verifierConnexion() {
        if (navigator.onLine) {
            connectionStatus.textContent =
                "Connexion Internet disponible.";
        } else {
            connectionStatus.textContent =
                "Vous êtes hors connexion.";
        }
    }

    verifierConnexion();

    window.addEventListener("online", verifierConnexion);
    window.addEventListener("offline", verifierConnexion);

    if (menuButton && sidebar) {
        menuButton.addEventListener("click", function () {
            sidebar.classList.toggle("active");
        });
    }

    async function verifierAdministrateur() {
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
            window.location.href = "login.html";
            return false;
        }

        return true;
    }

    const autorise = await verifierAdministrateur();

    if (!autorise) return;

    if (logoutButton) {
        logoutButton.addEventListener("click", async function () {

            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            await supabaseClient.auth.signOut();

            window.location.href = "login.html";
        });
    }

    // Initialisation des statistiques
    document.getElementById("totalFormations").textContent = "0";
    document.getElementById("activeFormations").textContent = "0";
    document.getElementById("totalParticipants").textContent = "0";
    document.getElementById("totalCertificates").textContent = "0";

    afficherMessage(
        "Le module Formations et certificats est préparé. " +
        "Les données seront activées après la configuration " +
        "des tables et des règles de sécurité Supabase."
    );

});