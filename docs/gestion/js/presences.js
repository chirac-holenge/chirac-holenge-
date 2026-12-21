
// ==========================================
// NOVATECH GROUP
// MODULE : GESTION DES PRÉSENCES
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const attendanceMessage = document.getElementById("attendanceMessage");

    // Vérification de Supabase
    if (typeof supabaseClient === "undefined") {
        afficherMessage("Connexion à Supabase indisponible.", "error");
        return;
    }

    // Affichage des messages
    function afficherMessage(message, type = "info") {
        if (!attendanceMessage) return;

        attendanceMessage.textContent = message;
        attendanceMessage.className = "attendance-message " + type;
        attendanceMessage.style.display = "block";
    }

    // État de la connexion Internet
    function verifierConnexionInternet() {

        if (connectionStatus) {
            connectionStatus.textContent = navigator.onLine
                ? "En ligne"
                : "Hors ligne";

            connectionStatus.classList.toggle("offline", !navigator.onLine);
        }
    }

    window.addEventListener("online", verifierConnexionInternet);
    window.addEventListener("offline", verifierConnexionInternet);

    verifierConnexionInternet();

    // Menu mobile
    if (menuButton && sidebar) {
        menuButton.addEventListener("click", () => {
            sidebar.classList.toggle("active");
        });
    }

    // Vérification des droits administrateur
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

    // Déconnexion
    if (logoutButton) {

        logoutButton.addEventListener("click", async () => {

            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            const { error } = await supabaseClient.auth.signOut();

            if (error) {
                afficherMessage("La déconnexion a échoué.", "error");
                return;
            }

            window.location.href = "login.html";
        });
    }

    // Initialisation des statistiques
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

    // Initialisation de la date du jour
    const attendanceDate = document.getElementById("attendanceDate");

    if (attendanceDate) {
        const maintenant = new Date();
        const annee = maintenant.getFullYear();
        const mois = String(maintenant.getMonth() + 1).padStart(2, "0");
        const jour = String(maintenant.getDate()).padStart(2, "0");

        attendanceDate.value = `${annee}-${mois}-${jour}`;
    }

    // Préparation des filtres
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

    // Démarrage du module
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
