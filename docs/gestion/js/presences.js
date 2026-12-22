
/* ==========================================
   NOVATECH GROUP
   MODULE : GESTION DES PRÉSENCES
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // ÉLÉMENTS DE LA PAGE
    // ==========================================

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const attendanceMessage = document.getElementById("attendanceMessage");

    // ==========================================
    // MENU HAMBURGER
    // ==========================================

    if (menuButton && sidebar) {

        menuButton.onclick = function (event) {

            event.preventDefault();

            const menuOuvert = sidebar.classList.contains("open");

            if (menuOuvert) {
                sidebar.classList.remove("open");
            } else {
                sidebar.classList.add("open");
            }

            menuButton.setAttribute(
                "aria-expanded",
                String(!menuOuvert)
            );

            menuButton.setAttribute(
                "aria-label",
                menuOuvert ? "Ouvrir le menu" : "Fermer le menu"
            );
        }

        // Fermer le menu après sélection d'une page
        sidebar.querySelectorAll(".nav-link").forEach(lien => {

            lien.addEventListener("click", () => {

                sidebar.classList.remove("open");

                menuButton.setAttribute("aria-expanded", "false");
                menuButton.setAttribute("aria-label", "Ouvrir le menu");
            });

        });

    } else {

        console.error("Bouton hamburger ou sidebar introuvable.");

    }

    // ==========================================
    // AFFICHAGE DES MESSAGES
    // ==========================================

    function afficherMessage(message, type = "info") {

        if (!attendanceMessage) return;

        attendanceMessage.textContent = message;
        attendanceMessage.className = "attendance-message " + type;
        attendanceMessage.style.display = "block";
    }

    // ==========================================
    // CONNEXION INTERNET
    // ==========================================

    function verifierConnexionInternet() {

        if (!connectionStatus) return;

        connectionStatus.textContent = navigator.onLine
            ? "En ligne"
            : "Hors ligne";

        connectionStatus.classList.toggle(
            "offline",
            !navigator.onLine
        );
    }

    window.addEventListener("online", verifierConnexionInternet);
    window.addEventListener("offline", verifierConnexionInternet);

    verifierConnexionInternet();

    // ==========================================
    // VÉRIFICATION DE SUPABASE
    // ==========================================

    if (typeof supabaseClient === "undefined") {

        afficherMessage(
            "Connexion à Supabase indisponible.",
            "error"
        );

        return;
    }

    // ==========================================
    // VÉRIFICATION ADMINISTRATEUR
    // ==========================================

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

            if (profilError || !profil || profil.role !== "admin") {

                await supabaseClient.auth.signOut();

                window.location.href = "login.html";
                return false;
            }

            return true;

        } catch (erreur) {

            console.error("Erreur de vérification :", erreur);

            afficherMessage(
                "Impossible de vérifier les autorisations.",
                "error"
            );

            return false;
        }
    }

    // ==========================================
    // DÉCONNEXION
    // ==========================================

    if (logoutButton) {

        logoutButton.addEventListener("click", async () => {

            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            const { error } = await supabaseClient.auth.signOut();

            if (error) {

                afficherMessage(
                    "La déconnexion a échoué.",
                    "error"
                );

                return;
            }

            window.location.href = "login.html";
        });
    }

    // ==========================================
    // STATISTIQUES
    // ==========================================

    function initialiserStatistiques() {

        const presentCount = document.getElementById("presentCount");
        const absentCount = document.getElementById("absentCount");
        const lateCount = document.getElementById("lateCount");
        const departureCount = document.getElementById("departureCount");

        if (presentCount) presentCount.textContent = "0";
        if (absentCount) absentCount.textContent = "0";
        if (lateCount) lateCount.textContent = "0";
        if (departureCount) departureCount.textContent = "0";
    }

    // ==========================================
    // DATE DU JOUR
    // ==========================================

    const attendanceDate = document.getElementById("attendanceDate");

    if (attendanceDate) {

        const maintenant = new Date();

        const annee = maintenant.getFullYear();
        const mois = String(maintenant.getMonth() + 1).padStart(2, "0");
        const jour = String(maintenant.getDate()).padStart(2, "0");

        attendanceDate.value = `${annee}-${mois}-${jour}`;
    }

    // ==========================================
    // FILTRES
    // ==========================================

    const departmentFilter = document.getElementById("departmentFilter");
    const attendanceFilter = document.getElementById("attendanceFilter");

    function filtresEnPreparation() {

        afficherMessage(
            "Les filtres seront activés après la connexion des présences à Supabase.",
            "info"
        );
    }

    if (attendanceDate) {
        attendanceDate.addEventListener("change", filtresEnPreparation);
    }

    if (departmentFilter) {
        departmentFilter.addEventListener("change", filtresEnPreparation);
    }

    if (attendanceFilter) {
        attendanceFilter.addEventListener("change", filtresEnPreparation);
    }

    // ==========================================
    // DÉMARRAGE DU MODULE
    // ==========================================

    async function demarrerModule() {

        initialiserStatistiques();

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        afficherMessage(
            "Bienvenue dans la gestion des présences. Le module est prêt pour sa connexion à Supabase.",
            "success"
        );
    }

    demarrerModule();

});
