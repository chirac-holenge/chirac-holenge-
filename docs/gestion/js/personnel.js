
// ==========================================
// NOVATECH GROUP
// MODULE : GESTION DU PERSONNEL
// PHASE 1 : INTERFACE GITHUB
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    // ÉLÉMENTS HTML
    const connectionStatus = document.getElementById("connectionStatus");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const addWorkerButton = document.getElementById("addWorkerButton");
    const personnelMessage = document.getElementById("personnelMessage");

    const adminName = document.getElementById("adminName");
    const adminAvatar = document.getElementById("adminAvatar");
    const adminRole = document.getElementById("adminRole");

    const totalWorkers = document.getElementById("totalWorkers");
    const activeWorkers = document.getElementById("activeWorkers");
    const inactiveWorkers = document.getElementById("inactiveWorkers");
    const totalDepartments = document.getElementById("totalDepartments");

    const searchWorker = document.getElementById("searchWorker");
    const statusFilter = document.getElementById("statusFilter");
    const workersList = document.getElementById("workersList");

    // ======================================
    // AFFICHAGE DES MESSAGES
    // ======================================

    function afficherMessage(message, type = "info") {

        if (!personnelMessage) return;

        personnelMessage.textContent = message;
        personnelMessage.className = "personnel-message " + type;
        personnelMessage.style.display = "block";
    }

    function masquerMessage() {

        if (!personnelMessage) return;

        personnelMessage.style.display = "none";
    }

    // ======================================
    // VÉRIFICATION DE SUPABASE
    // ======================================

    if (
        typeof supabaseClient === "undefined" ||
        !supabaseClient
    ) {
        if (connectionStatus) {
            connectionStatus.textContent =
                "Service de connexion indisponible.";
        }

        afficherMessage(
            "Impossible de vérifier votre accès. Réessayez plus tard.",
            "error"
        );

        return;
    }

    // ======================================
    // ÉTAT DE LA CONNEXION INTERNET
    // ======================================

    function verifierConnexionInternet() {

        if (!connectionStatus) return;

        if (navigator.onLine) {
            connectionStatus.textContent = "● En ligne";
            connectionStatus.classList.remove("offline");
        } else {
            connectionStatus.textContent = "● Hors ligne";
            connectionStatus.classList.add("offline");
        }
    }

    window.addEventListener("online", verifierConnexionInternet);
    window.addEventListener("offline", verifierConnexionInternet);

    verifierConnexionInternet();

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
    // VÉRIFICATION ADMINISTRATEUR
    // ======================================

    async function verifierAdministrateur() {

        try {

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

                afficherMessage(
                    "Impossible de vérifier vos autorisations.",
                    "error"
                );

                return false;
            }

            if (!profil || profil.role !== "admin") {

                await supabaseClient.auth.signOut();

                window.location.replace("login.html");

                return false;
            }

            // Afficher le profil administrateur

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

        } catch (erreur) {

            console.error(
                "Erreur de vérification administrateur :",
                erreur
            );

            afficherMessage(
                "Une erreur est survenue pendant la vérification de votre accès.",
                "error"
            );

            return false;
        }
    }

    // ======================================
    // STATISTIQUES EN ATTENTE
    // ======================================

    function initialiserStatistiques() {

        if (totalWorkers) {
            totalWorkers.textContent = "—";
        }

        if (activeWorkers) {
            activeWorkers.textContent = "—";
        }

        if (inactiveWorkers) {
            inactiveWorkers.textContent = "—";
        }

        if (totalDepartments) {
            totalDepartments.textContent = "—";
        }
    }

    // ======================================
    // LISTE DES TRAVAILLEURS
    // ======================================

    function initialiserListe() {

        if (!workersList) return;

        workersList.innerHTML = `
            <tr>
                <td colspan="6">
                    La liste des travailleurs sera disponible
                    après la connexion du module à Supabase.
                </td>
            </tr>
        `;
    }

    // ======================================
    // BOUTON AJOUTER UN TRAVAILLEUR
    // ======================================

    if (addWorkerButton) {

        addWorkerButton.addEventListener("click", function () {

            afficherMessage(
                "La création des comptes individuels sera activée pendant la phase de connexion à Supabase.",
                "info"
            );
        });
    }

    // ======================================
    // RECHERCHE
    // ======================================

    if (searchWorker) {

        searchWorker.addEventListener("input", function () {

            masquerMessage();

            afficherMessage(
                "La recherche sera disponible lorsque les travailleurs seront chargés.",
                "info"
            );
        });
    }

    // ======================================
    // FILTRE PAR STATUT
    // ======================================

    if (statusFilter) {

        statusFilter.addEventListener("change", function () {

            masquerMessage();

            afficherMessage(
                "Le filtrage sera activé après le chargement des travailleurs.",
                "info"
            );
        });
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

            try {

                const {
                    error
                } = await supabaseClient.auth.signOut();

                if (error) {
                    throw error;
                }

                window.location.replace("login.html");

            } catch (erreur) {

                console.error(
                    "Erreur de déconnexion :",
                    erreur
                );

                afficherMessage(
                    "La déconnexion a échoué. Veuillez réessayer.",
                    "error"
                );

                logoutButton.disabled = false;
                logoutButton.textContent = "Déconnexion";
            }
        });
    }

    // ======================================
    // DÉMARRAGE DU MODULE
    // ======================================

    async function demarrerModule() {

        initialiserStatistiques();
        initialiserListe();

        const autorise = await verifierAdministrateur();

        if (!autorise) return;

        afficherMessage(
            "Bienvenue dans la gestion du personnel. L'interface est prête pour la phase de connexion des données.",
            "success"
        );
    }

    demarrerModule();

});
