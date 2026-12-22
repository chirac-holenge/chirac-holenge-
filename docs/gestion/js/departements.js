
// ==========================================
// NOVATECH GROUP
// MODULE : GESTION DES DÉPARTEMENTS
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // Éléments de la page
    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const addDepartmentButton = document.getElementById("addDepartmentButton");
    const departmentMessage = document.getElementById("departmentMessage");

    // Affichage des messages
    function afficherMessage(message, type = "info") {
        if (!departmentMessage) return;

        departmentMessage.textContent = message;
        departmentMessage.className = "department-message " + type;
        departmentMessage.style.display = "block";
    }

    // Menu mobile
    if (menuButton && sidebar) {
        menuButton.addEventListener("click", () => {
            const menuOuvert = sidebar.classList.toggle("open");

            menuButton.setAttribute(
                "aria-expanded",
                String(menuOuvert)
            );
        });
    }

    // Vérification de Supabase
    if (typeof supabaseClient === "undefined") {
        afficherMessage("Connexion à Supabase indisponible.", "error");
        return;
    }

    // État de connexion Internet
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

    // Fermeture du menu après sélection d'une page
    document.querySelectorAll(".nav-link").forEach(lien => {
        lien.addEventListener("click", () => {
            document.querySelectorAll(".nav-link").forEach(element => {
                element.classList.remove("active");
            });

            lien.classList.add("active");

            if (sidebar) {
                sidebar.classList.remove("open");
            }

            if (menuButton) {
                menuButton.setAttribute("aria-expanded", "false");
            }
        });
    });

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

            logoutButton.disabled = true;

            const { error } = await supabaseClient.auth.signOut();

            if (error) {
                afficherMessage("La déconnexion a échoué.", "error");
                logoutButton.disabled = false;
                return;
            }

            window.location.href = "login.html";
        });
    }

    // Bouton Nouveau département
    if (addDepartmentButton) {
        addDepartmentButton.addEventListener("click", () => {
            afficherMessage(
                "La création des départements sera activée après la configuration de la base de données Supabase.",
                "info"
            );
        });
    }

    // Préparation des statistiques
    function initialiserStatistiques() {

        const departmentTotal = document.getElementById("departmentTotal");
        const managerTotal = document.getElementById("managerTotal");
        const activeTotal = document.getElementById("activeTotal");

        if (departmentTotal) departmentTotal.textContent = "0";
        if (managerTotal) managerTotal.textContent = "0";
        if (activeTotal) activeTotal.textContent = "0";
    }

    // Démarrage du module
    async function demarrerModule() {

        initialiserStatistiques();

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        afficherMessage(
            "Bienvenue dans la gestion des départements. Le module est prêt pour sa connexion à Supabase.",
            "success"
        );
    }

    demarrerModule();

});
