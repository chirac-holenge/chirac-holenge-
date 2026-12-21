
/* ==========================================
   NOVATECH GROUP
   Tableau de bord administrateur
   ========================================== */

document.addEventListener("DOMContentLoaded", async function () {

    const sidebar = document.getElementById("sidebar");
    const menuButton = document.getElementById("menuButton");
    const logoutButton = document.getElementById("logoutButton");
    const connectionStatus = document.getElementById("connectionStatus");

    // Vérifier que Supabase est disponible
    if (typeof supabaseClient === "undefined") {
        connectionStatus.textContent =
            "Erreur de connexion à Supabase";
        return;
    }

    // Afficher l'état de connexion
    function actualiserConnexion() {
        if (navigator.onLine) {
            connectionStatus.textContent = "● En ligne";
            connectionStatus.style.background = "#e3f7ec";
            connectionStatus.style.color = "#16834b";
        } else {
            connectionStatus.textContent = "● Hors ligne";
            connectionStatus.style.background = "#fff0df";
            connectionStatus.style.color = "#b66b16";
        }
    }

    actualiserConnexion();

    window.addEventListener("online", actualiserConnexion);
    window.addEventListener("offline", actualiserConnexion);

    // Menu mobile
    if (menuButton && sidebar) {
        menuButton.addEventListener("click", function () {
            sidebar.classList.toggle("open");
        });
    }

    // Navigation du menu
    document.querySelectorAll(".nav-link").forEach(function (link) {
        link.addEventListener("click", function () {

            document.querySelectorAll(".nav-link").forEach(function (item) {
                item.classList.remove("active");
            });

            link.classList.add("active");

            if (sidebar) {
                sidebar.classList.remove("open");
            }
        });
    });

    // Vérifier la session administrateur
    async function verifierAdministrateur() {

        const { data: sessionData, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError || !sessionData.session) {
            window.location.replace("login.html");
            return false;
        }

        const utilisateur = sessionData.session.user;

        const { data: profil, error: profilError } =
            await supabaseClient
                .from("profils")
                .select("role")
                .eq("id", utilisateur.id)
                .maybeSingle();

        if (profilError || !profil || profil.role !== "admin") {

            await supabaseClient.auth.signOut();

            window.location.replace("login.html");
            return false;
        }

        return true;
    }

    // Charger le nombre de travailleurs
    async function chargerStatistiques() {

        const { count, error } = await supabaseClient
            .from("travailleurs")
            .select("*", { count: "exact", head: true });

        const workersCount =
            document.getElementById("workersCount");

        if (error) {
            console.error("Erreur travailleurs :", error);

            if (workersCount) {
                workersCount.textContent = "Erreur";
            }

            return;
        }

        if (workersCount) {
            workersCount.textContent = count ?? 0;
        }
    }

    // Déconnexion
    if (logoutButton) {

        logoutButton.addEventListener("click", async function () {

            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) {
                return;
            }

            logoutButton.disabled = true;
            logoutButton.textContent = "Déconnexion...";

            const { error } =
                await supabaseClient.auth.signOut();

            if (error) {
                console.error("Erreur de déconnexion :", error);

                alert("La déconnexion a échoué. Réessayez.");

                logoutButton.disabled = false;
                logoutButton.textContent = "↪ Déconnexion";

                return;
            }

            window.location.replace("login.html");
        });
    }

    // Initialisation sécurisée
    try {

        const autorise = await verifierAdministrateur();

        if (!autorise) {
            return;
        }

        await chargerStatistiques();

        connectionStatus.textContent =
            navigator.onLine
                ? "● Connecté à NOVATECH"
                : "● Hors ligne";

    } catch (error) {

        console.error("Erreur du tableau de bord :", error);

        connectionStatus.textContent =
            "Erreur de chargement du tableau de bord";
    }

});
