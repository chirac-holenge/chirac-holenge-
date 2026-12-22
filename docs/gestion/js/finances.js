
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // ÉLÉMENTS HTML
    // =====================================

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const financeMessage = document.getElementById("financeMessage");

    const addSalaryButton = document.getElementById("addSalaryButton");
    const payrollMonth = document.getElementById("payrollMonth");
    const salaryDepartment = document.getElementById("salaryDepartment");
    const salaryStatus = document.getElementById("salaryStatus");

    // =====================================
    // AFFICHAGE DES MESSAGES
    // =====================================

    function afficherMessage(message, type = "info") {

        if (!financeMessage) return;

        financeMessage.textContent = message;
        financeMessage.className = "finance-message " + type;
        financeMessage.style.display = "block";
    }

    // =====================================
    // MENU HAMBURGER
    // =====================================

    if (menuButton && sidebar) {

        menuButton.addEventListener("click", () => {

            const ouvert = sidebar.classList.toggle("open");

            menuButton.setAttribute(
                "aria-expanded",
                String(ouvert)
            );

            menuButton.setAttribute(
                "aria-label",
                ouvert ? "Fermer le menu" : "Ouvrir le menu"
            );

        });

        const liensMenu = sidebar.querySelectorAll(".nav-link");

        liensMenu.forEach(lien => {

            lien.addEventListener("click", () => {

                sidebar.classList.remove("open");

                menuButton.setAttribute("aria-expanded", "false");
                menuButton.setAttribute("aria-label", "Ouvrir le menu");

            });

        });

    }

    // =====================================
    // CONNEXION INTERNET
    // =====================================

    function verifierConnexionInternet() {

        if (!connectionStatus) return;

        if (navigator.onLine) {

            connectionStatus.textContent =
                "● Connexion Internet disponible";

            connectionStatus.style.color = "#15803d";

        } else {

            connectionStatus.textContent =
                "● Connexion Internet indisponible";

            connectionStatus.style.color = "#dc2626";

        }
    }

    window.addEventListener("online", verifierConnexionInternet);
    window.addEventListener("offline", verifierConnexionInternet);

    verifierConnexionInternet();

    // =====================================
    // INITIALISATION DES STATISTIQUES
    // =====================================

    function initialiserStatistiques() {

        const totalPayroll = document.getElementById("totalPayroll");
        const paidSalaries = document.getElementById("paidSalaries");
        const pendingSalaries = document.getElementById("pendingSalaries");
        const activeAdvances = document.getElementById("activeAdvances");

        if (totalPayroll) totalPayroll.textContent = "0 USD";
        if (paidSalaries) paidSalaries.textContent = "0";
        if (pendingSalaries) pendingSalaries.textContent = "0";
        if (activeAdvances) activeAdvances.textContent = "0";

    }

    // =====================================
    // VÉRIFICATION DE SUPABASE
    // =====================================

    function supabaseDisponible() {

        return (
            typeof supabaseClient !== "undefined" &&
            supabaseClient &&
            supabaseClient.auth
        );

    }

    // =====================================
    // VÉRIFICATION DES DROITS ADMINISTRATEUR
    // =====================================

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

            if (
                profilError ||
                !profil ||
                profil.role !== "admin"
            ) {

                await supabaseClient.auth.signOut();

                alert(
                    "Accès refusé. Cette section est réservée aux administrateurs."
                );

                window.location.href = "login.html";

                return false;

            }

            return true;

        } catch (error) {

            console.error(
                "Erreur de vérification des droits administrateur :",
                error
            );

            afficherMessage(
                "Impossible de vérifier les autorisations administrateur.",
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

            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            if (!supabaseDisponible()) {

                afficherMessage(
                    "La connexion à Supabase est indisponible.",
                    "error"
                );

                return;

            }

            try {

                const { error } =
                    await supabaseClient.auth.signOut();

                if (error) {

                    console.error("Erreur de déconnexion :", error);

                    afficherMessage(
                        "Erreur pendant la déconnexion. Réessayez.",
                        "error"
                    );

                    return;

                }

                window.location.href = "login.html";

            } catch (error) {

                console.error("Erreur de déconnexion :", error);

                afficherMessage(
                    "Une erreur est survenue pendant la déconnexion.",
                    "error"
                );

            }

        });

    }

    // =====================================
    // PRÉPARATION D'UN SALAIRE
    // =====================================

    if (addSalaryButton) {

        addSalaryButton.addEventListener("click", () => {

            afficherMessage(
                "La préparation des salaires sera activée après la configuration de la base de données et des autorisations financières.",
                "info"
            );

        });

    }

    // =====================================
    // FILTRES FINANCIERS
    // =====================================

    function informerFiltres() {

        afficherMessage(
            "Les filtres seront opérationnels après la connexion des données financières.",
            "info"
        );

    }

    if (payrollMonth) {
        payrollMonth.addEventListener("change", informerFiltres);
    }

    if (salaryDepartment) {
        salaryDepartment.addEventListener("change", informerFiltres);
    }

    if (salaryStatus) {
        salaryStatus.addEventListener("change", informerFiltres);
    }

    // =====================================
    // INITIALISATION DU MODULE
    // =====================================

    async function initialiserModule() {

        initialiserStatistiques();

        if (!supabaseDisponible()) {

            afficherMessage(
                "La connexion à Supabase n'est pas disponible. Vérifiez la configuration.",
                "error"
            );

            if (connectionStatus) {
                connectionStatus.textContent = "Connexion indisponible";
                connectionStatus.style.color = "#dc2626";
            }

            return;

        }

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        afficherMessage(
            "Accès administrateur confirmé. Le module financier sera activé après la configuration des tables et des règles de sécurité.",
            "info"
        );

    }

    initialiserModule();

});
