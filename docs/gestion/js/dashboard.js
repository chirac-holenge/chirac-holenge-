
document.addEventListener("DOMContentLoaded", async function () {
    const sidebar = document.getElementById("sidebar");
    const menuButton = document.getElementById("menuButton");
    const logoutButton = document.getElementById("logoutButton");
    const connectionStatus = document.getElementById("connectionStatus");

    const adminName = document.getElementById("adminName");
    const adminAvatar = document.getElementById("adminAvatar");
    const adminRole = document.getElementById("adminRole");

    const workersCount = document.getElementById("workersCount");
    const departmentsCount = document.getElementById("departmentsCount");

    // Vérifier la disponibilité de Supabase
    if (
        typeof supabaseClient === "undefined" ||
        !supabaseClient
    ) {
        if (connectionStatus) {
            connectionStatus.textContent =
                "Erreur : Supabase non disponible";
        }
        return;
    }

    // Afficher l'état de connexion Internet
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

    // Menu mobile
    if (menuButton && sidebar) {
        menuButton.addEventListener("click", function () {
            const ouvert = sidebar.classList.toggle("open");

            menuButton.setAttribute(
                "aria-expanded",
                String(ouvert)
            );
        });
    }

    // Fermer le menu après sélection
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

    // Vérifier que l'utilisateur est un administrateur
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
            .select("nom, role")
            .eq("id", utilisateur.id)
            .maybeSingle();

        if (profilError) {
            console.error(
                "Erreur de vérification du profil :",
                profilError
            );

            if (connectionStatus) {
                connectionStatus.textContent =
                    "Impossible de vérifier les autorisations";
            }

            return false;
        }

        if (!profil || profil.role !== "admin") {
            await supabaseClient.auth.signOut();
            window.location.replace("login.html");
            return false;
        }

        // Afficher les informations de l'administrateur
        const nom = profil.nom || "Administrateur";

        if (adminName) {
            adminName.textContent = nom;
        }

        if (adminRole) {
            adminRole.textContent = "Administrateur";
        }

        if (adminAvatar) {
            adminAvatar.textContent =
                nom.trim().charAt(0).toUpperCase() || "A";
        }

        return true;
    }

    // Charger le nombre de travailleurs
    async function chargerNombreTravailleurs() {
        if (!workersCount) return;

        workersCount.textContent = "…";

        const {
            count,
            error
        } = await supabaseClient
            .from("travailleurs")
            .select("*", {
                count: "exact",
                head: true
            });

        if (error) {
            console.error(
                "Erreur de comptage des travailleurs :",
                error
            );

            workersCount.textContent = "—";
            return;
        }

        workersCount.textContent = count ?? 0;
    }

    // Charger le nombre de départements
    async function chargerNombreDepartements() {
        if (!departmentsCount) return;

        departmentsCount.textContent = "…";

        const {
            count,
            error
        } = await supabaseClient
            .from("departements")
            .select("*", {
                count: "exact",
                head: true
            });

        if (error) {
            console.error(
                "Erreur de comptage des départements :",
                error
            );

            departmentsCount.textContent = "—";
            return;
        }

        departmentsCount.textContent = count ?? 0;
    }

    // Déconnexion
    if (logoutButton) {
        logoutButton.addEventListener("click", async function () {
            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            logoutButton.disabled = true;
            logoutButton.textContent = "Déconnexion...";

            const {
                error
            } = await supabaseClient.auth.signOut();

            if (error) {
                console.error("Erreur de déconnexion :", error);

                alert(
                    "La déconnexion a échoué. Veuillez réessayer."
                );

                logoutButton.disabled = false;
                logoutButton.textContent = "Déconnexion";
                return;
            }

            window.location.replace("login.html");
        });
    }

    // Initialisation du tableau de bord
    try {
        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        await Promise.all([
            chargerNombreTravailleurs(),
            chargerNombreDepartements()
        ]);

        if (connectionStatus && navigator.onLine) {
            connectionStatus.textContent =
                "Connecté à NOVATECH";
        }

    } catch (erreur) {
        console.error(
            "Erreur d'initialisation du tableau de bord :",
            erreur
        );

        if (connectionStatus) {
            connectionStatus.textContent =
                "Erreur de chargement du tableau de bord";
        }
    }
});
