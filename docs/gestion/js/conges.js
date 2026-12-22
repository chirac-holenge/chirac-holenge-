
// ==========================================
// NOVATECH GROUP
// MODULE : CONGÉS ET ABSENCES
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // ELEMENTS PRINCIPAUX
    // ======================================

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const leaveMessage = document.getElementById("leaveMessage");

    // ======================================
    // AFFICHAGE DES MESSAGES
    // ======================================

    function afficherMessage(message, type = "info") {

        if (!leaveMessage) return;

        leaveMessage.textContent = message;
        leaveMessage.className = "leave-message " + type;
        leaveMessage.style.display = "block";
    }

    // ======================================
    // MENU HAMBURGER
    // ======================================

    if (menuButton && sidebar) {

        menuButton.addEventListener("click", function(event) {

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

        });

        // Fermer le menu après sélection d'une rubrique

        const liensMenu = sidebar.querySelectorAll(".nav-link");

        liensMenu.forEach(lien => {

            lien.addEventListener("click", () => {

                sidebar.classList.remove("open");

                menuButton.setAttribute("aria-expanded", "false");
                menuButton.setAttribute("aria-label", "Ouvrir le menu");

            });

        });

    }

    // ======================================
    // CONNEXION INTERNET
    // ======================================

    function verifierConnexionInternet() {

        if (!connectionStatus) return;

        if (navigator.onLine) {

            connectionStatus.textContent = "En ligne";
            connectionStatus.classList.remove("offline");

        } else {

            connectionStatus.textContent = "Hors ligne";
            connectionStatus.classList.add("offline");

        }

    }

    window.addEventListener("online", verifierConnexionInternet);
    window.addEventListener("offline", verifierConnexionInternet);

    verifierConnexionInternet();

    // ======================================
    // VERIFICATION DE SUPABASE
    // ======================================

    if (typeof supabaseClient === "undefined") {

        afficherMessage(
            "Connexion à Supabase indisponible.",
            "error"
        );

        return;
    }

    // ======================================
    // VERIFICATION ADMINISTRATEUR
    // ======================================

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

            console.error(
                "Erreur de vérification :",
                erreur
            );

            afficherMessage(
                "Impossible de vérifier les autorisations.",
                "error"
            );

            return false;

        }

    }

    // ======================================
    // DECONNEXION
    // ======================================

    if (logoutButton) {

        logoutButton.addEventListener("click", async () => {

            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            try {

                const { error } =
                    await supabaseClient.auth.signOut();

                if (error) {

                    afficherMessage(
                        "La déconnexion a échoué.",
                        "error"
                    );

                    return;

                }

                window.location.href = "login.html";

            } catch (erreur) {

                console.error("Erreur de déconnexion :", erreur);

                afficherMessage(
                    "Une erreur est survenue pendant la déconnexion.",
                    "error"
                );

            }

        });

    }

    // ======================================
    // INITIALISATION DES STATISTIQUES
    // ======================================

    function initialiserStatistiques() {

        const pendingLeaves =
            document.getElementById("pendingLeaves");

        const approvedLeaves =
            document.getElementById("approvedLeaves");

        const rejectedLeaves =
            document.getElementById("rejectedLeaves");

        const todayAbsences =
            document.getElementById("todayAbsences");

        if (pendingLeaves) pendingLeaves.textContent = "0";

        if (approvedLeaves) approvedLeaves.textContent = "0";

        if (rejectedLeaves) rejectedLeaves.textContent = "0";

        if (todayAbsences) todayAbsences.textContent = "0";

    }

    // ======================================
    // RECHERCHE ET FILTRES
    // ======================================

    const searchLeave =
        document.getElementById("searchLeave");

    const leaveTypeFilter =
        document.getElementById("leaveTypeFilter");

    const leaveStatusFilter =
        document.getElementById("leaveStatusFilter");

    function afficherInformationFiltres() {

        afficherMessage(
            "La recherche et les filtres seront activés après la connexion des données à Supabase.",
            "info"
        );

    }

    if (searchLeave) {

        searchLeave.addEventListener(
            "input",
            afficherInformationFiltres
        );

    }

    if (leaveTypeFilter) {

        leaveTypeFilter.addEventListener(
            "change",
            afficherInformationFiltres
        );

    }

    if (leaveStatusFilter) {

        leaveStatusFilter.addEventListener(
            "change",
            afficherInformationFiltres
        );

    }

    // ======================================
    // DEMARRAGE DU MODULE
    // ======================================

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
