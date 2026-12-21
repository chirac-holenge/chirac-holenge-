
// ==========================================
// NOVATECH GROUP
// MODULE : GESTION DU PERSONNEL
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const addWorkerButton = document.getElementById("addWorkerButton");
    const personnelMessage = document.getElementById("personnelMessage");

    // Vérification de Supabase
    if (typeof supabaseClient === "undefined") {
        afficherMessage("Connexion à Supabase indisponible.", "error");
        return;
    }

    // Affichage des messages
    function afficherMessage(message, type = "info") {
        if (!personnelMessage) return;

        personnelMessage.textContent = message;
        personnelMessage.className = "personnel-message " + type;
        personnelMessage.style.display = "block";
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

    // Préparation des statistiques
    function initialiserStatistiques() {

        const totalWorkers = document.getElementById("totalWorkers");
        const activeWorkers = document.getElementById("activeWorkers");
        const inactiveWorkers = document.getElementById("inactiveWorkers");
        const totalDepartments = document.getElementById("totalDepartments");

        if (totalWorkers) totalWorkers.textContent = "0";
        if (activeWorkers) activeWorkers.textContent = "0";
        if (inactiveWorkers) inactiveWorkers.textContent = "0";
        if (totalDepartments) totalDepartments.textContent = "0";
    }

    // Bouton ajouter un travailleur
    if (addWorkerButton) {
        addWorkerButton.addEventListener("click", () => {
            afficherMessage(
                "La création et l'affectation des travailleurs seront activées après la configuration de Supabase.",
                "info"
            );
        });
    }

    // Recherche préparatoire
    const searchWorker = document.getElementById("searchWorker");
    const statusFilter = document.getElementById("statusFilter");

    if (searchWorker) {
        searchWorker.addEventListener("input", () => {
            afficherMessage(
                "La recherche sera activée lorsque les travailleurs seront chargés depuis Supabase.",
                "info"
            );
        });
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", () => {
            afficherMessage(
                "Le filtrage sera activé après la connexion à Supabase.",
                "info"
            );
        });
    }

    // Démarrage du module
    async function demarrerModule() {

        initialiserStatistiques();

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        afficherMessage(
            "Bienvenue dans la gestion du personnel. Le module est prêt pour sa connexion à Supabase.",
            "success"
        );
    }

    demarrerModule();

});
