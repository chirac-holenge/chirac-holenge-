
document.addEventListener("DOMContentLoaded", async function () {

    const sidebar = document.getElementById("sidebar");
    const menuButton = document.getElementById("menuButton");
    const logoutButton = document.getElementById("logoutButton");
    const connectionStatus = document.getElementById("connectionStatus");

    const addDepartmentButton = document.getElementById("addDepartmentButton");
    const departmentMessage = document.getElementById("departmentMessage");

    // ======================================
    // MENU MOBILE
    // ======================================

    if (menuButton && sidebar) {
        menuButton.addEventListener("click", function () {

            const ouvert = sidebar.classList.toggle("open");

            menuButton.setAttribute(
                "aria-expanded",
                String(ouvert)
            );
        });
    }

    // ======================================
    // FERMER LE MENU APRÈS SÉLECTION
    // ======================================

    document.querySelectorAll(".nav-link").forEach(function (link) {

        link.addEventListener("click", function () {

            document.querySelectorAll(".nav-link").forEach(function (item) {
                item.classList.remove("active");
            });

            link.classList.add("active");

            if (sidebar) {
                sidebar.classList.remove("open");
            }

            if (menuButton) {
                menuButton.setAttribute("aria-expanded", "false");
            }
        });
    });

    // ======================================
    // MESSAGES
    // ======================================

    function afficherMessage(message, type = "info") {

        if (!departmentMessage) return;

        departmentMessage.textContent = message;
        departmentMessage.className = "department-message " + type;
        departmentMessage.style.display = "block";
    }

    // ======================================
    // VÉRIFICATION SUPABASE
    // ======================================

    if (
        typeof supabaseClient === "undefined" ||
        !supabaseClient
    ) {
        if (connectionStatus) {
            connectionStatus.textContent = "Erreur : Supabase non disponible";
        }

        afficherMessage("Connexion à Supabase indisponible.", "error");
        return;
    }

    // ======================================
    // CONNEXION INTERNET
    // ======================================

    function actualiserConnexion() {

        if (!connectionStatus) return;

        if (navigator.onLine) {
            connectionStatus.textContent = "● En ligne";
            connectionStatus.style.background = "#e3f7ec";
            connectionStatus.style.color = "#16834b";
        } else {
            connectionStatus.textContent = "● Hors ligne";
            connectionStatus.style.background = "#fde8e8";
            connectionStatus.style.color = "#c0392b";
        }
    }

    actualiserConnexion();

    window.addEventListener("online", actualiserConnexion);
    window.addEventListener("offline", actualiserConnexion);

    // ======================================
    // VÉRIFICATION ADMINISTRATEUR
    // ======================================

    async function verifierAdministrateur() {

        const {
            data: sessionData,
            error: sessionError
        } = await supabaseClient.auth.getSession();

        if (sessionError || !sessionData.session) {
            window.location.replace("login.html");
            return false;
        }

        const utilisateur = sessionData.session.user;

        const {
            data: profil,
            error: profilError
        } = await supabaseClient
            .from("profils")
            .select("role")
            .eq("id", utilisateur.id)
            .maybeSingle();

        if (profilError) {
            console.error("Erreur de vérification :", profilError);
            afficherMessage("Impossible de vérifier les autorisations.", "error");
            return false;
        }

        if (!profil || profil.role !== "admin") {
            await supabaseClient.auth.signOut();
            window.location.replace("login.html");
            return false;
        }

        return true;
    }

    // ======================================
    // DÉCONNEXION
    // ======================================

    if (logoutButton) {

        logoutButton.addEventListener("click", async function () {

            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            logoutButton.disabled = true;
            logoutButton.textContent = "Déconnexion...";

            const { error } = await supabaseClient.auth.signOut();

            if (error) {
                console.error("Erreur de déconnexion :", error);

                afficherMessage("La déconnexion a échoué.", "error");

                logoutButton.disabled = false;
                logoutButton.textContent = "↪ Déconnexion";
                return;
            }

            window.location.replace("login.html");
        });
    }

    // ======================================
    // NOUVEAU DÉPARTEMENT
    // ======================================

    if (addDepartmentButton) {

        addDepartmentButton.addEventListener("click", function () {

            afficherMessage(
                "La création des départements sera activée après la configuration de Supabase.",
                "info"
            );
        });
    }

    // ======================================
    // STATISTIQUES
    // ======================================

    function initialiserStatistiques() {

        const departmentTotal = document.getElementById("departmentTotal");
        const managerTotal = document.getElementById("managerTotal");
        const activeTotal = document.getElementById("activeTotal");

        if (departmentTotal) departmentTotal.textContent = "0";
        if (managerTotal) managerTotal.textContent = "0";
        if (activeTotal) activeTotal.textContent = "0";
    }

    // ======================================
    // DÉMARRAGE
    // ======================================

    try {

        initialiserStatistiques();

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        afficherMessage(
            "Bienvenue dans la gestion des départements. Le module est prêt pour sa connexion à Supabase.",
            "success"
        );

    } catch (erreur) {

        console.error("Erreur de démarrage :", erreur);

        afficherMessage(
            "Une erreur est survenue lors du chargement du module.",
            "error"
        );
    }

});
