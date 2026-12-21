
// ==========================================
// NOVATECH GROUP
// MODULE : CONGÉS ET ABSENCES
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const leaveMessage = document.getElementById("leaveMessage");

    // Vérification de Supabase
    if (typeof supabaseClient === "undefined") {
        afficherMessage("Connexion à Supabase indisponible.", "error");
        return;
    }

    // Affichage des messages
    function afficherMessage(message, type = "info") {

        if (!leaveMessage) return;

        leaveMessage.textContent = message;
        leaveMessage.className = "leave-message " + type;
        leaveMessage.style.display = "block";
    }

    // Connexion Internet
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

    // Vérification de l'administrateur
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

        const pendingLeaves = document.getElementById("pendingLeaves");
        const approvedLeaves = document.getElementById("approvedLeaves");
        const rejectedLeaves = document.getElementById("rejectedLeaves");
        const todayAbsences = document.getElementById("todayAbsences");

        if (pendingLeaves) pendingLeaves.textContent = "0";
        if (approvedLeaves) approvedLeaves.textContent = "0";
        if (rejectedLeaves) rejectedLeaves.textContent = "0";
        if (todayAbsences) todayAbsences.textContent = "0";
    }

    // Recherche et filtres préparatoires
    const searchLeave = document.getElementById("searchLeave");
    const leaveTypeFilter = document.getElementById("leaveTypeFilter");
    const leaveStatusFilter = document.getElementById("leaveStatusFilter");

    function afficherInformationFiltres() {

        afficherMessage(
            "La recherche et les filtres seront activés après la connexion des données à Supabase.",
            "info"
        );
    }

    if (searchLeave) {
        searchLeave.addEventListener("input", afficherInformationFiltres);
    }

    if (leaveTypeFilter) {
        leaveTypeFilter.addEventListener("change", afficherInformationFiltres);
    }

    if (leaveStatusFilter) {
        leaveStatusFilter.addEventListener("change", afficherInformationFiltres);
    }

    // Démarrage du module
    async function demarrerModule() {

        initialiserStatistiques();

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        afficherMessage(
            "Bienvenue dans la gestion des congés et absences. Le module est prêt pour sa connexion à Supabase.",
            "success"
        );
    }

    demarrerModule();

});
