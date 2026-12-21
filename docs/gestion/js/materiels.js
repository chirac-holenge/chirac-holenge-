
document.addEventListener("DOMContentLoaded", () => {

    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const equipmentMessage = document.getElementById("equipmentMessage");

    // Vérification de Supabase
    if (typeof supabaseClient === "undefined") {
        afficherMessage(
            "La connexion à Supabase n'est pas disponible.",
            "error"
        );

        connectionStatus.textContent = "Connexion indisponible";
        return;
    }

    // Affichage des messages
    function afficherMessage(message, type = "info") {

        if (!equipmentMessage) return;

        equipmentMessage.textContent = message;
        equipmentMessage.className = "equipment-message " + type;
    }

    // Vérification de la connexion Internet
    function verifierConnexionInternet() {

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
                "Erreur de vérification des droits :",
                error
            );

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

            const { error } =
                await supabaseClient.auth.signOut();

            if (error) {

                afficherMessage(
                    "Erreur pendant la déconnexion.",
                    "error"
                );

                return;

            }

            window.location.href = "login.html";

        });

    }

    // Initialisation des statistiques
    function initialiserStatistiques() {

        document.getElementById("totalItems").textContent = "0";
        document.getElementById("availableItems").textContent = "0";
        document.getElementById("assignedItems").textContent = "0";
        document.getElementById("lowStockItems").textContent = "0";

    }

    // Initialisation du module
    async function initialiserModule() {

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        initialiserStatistiques();

        afficherMessage(
            "Accès administrateur confirmé. Le module matériel et stocks sera activé après la configuration des tables et des règles de sécurité.",
            "info"
        );

    }

    initialiserModule();

});
