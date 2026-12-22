/* ==========================================
   NOVATECH GROUP - DOSSIERS ET DOCUMENTS
========================================== */

document.addEventListener("DOMContentLoaded", async function () {

    // =====================================
    // ELEMENTS HTML
    // =====================================

    const connectionStatus =
        document.getElementById("connectionStatus");

    const menuButton =
        document.getElementById("menuButton");

    const sidebar =
        document.getElementById("sidebar");

    const logoutButton =
        document.getElementById("logoutButton");

    const documentMessage =
        document.getElementById("documentMessage");


    // =====================================
    // MENU HAMBURGER
    // =====================================

    if (menuButton && sidebar) {

        menuButton.addEventListener("click", function () {

            const ouvert = sidebar.classList.toggle("open");

            menuButton.setAttribute(
                "aria-expanded",
                String(ouvert)
            );

        });

        // Fermer le menu après sélection
        document.querySelectorAll(".nav-link").forEach(link => {

            link.addEventListener("click", function () {

                sidebar.classList.remove("open");

                menuButton.setAttribute(
                    "aria-expanded",
                    "false"
                );

            });

        });

    }


    // =====================================
    // AFFICHAGE DES MESSAGES
    // =====================================

    function afficherMessage(message, type = "info") {

        if (!documentMessage) return;

        documentMessage.textContent = message;

        documentMessage.className =
            "document-message " + type;

        documentMessage.style.display = "block";

    }


    // =====================================
    // ETAT DE LA CONNEXION INTERNET
    // =====================================

    function verifierConnexion() {

        if (!connectionStatus) return;

        connectionStatus.textContent = navigator.onLine
            ? "Connexion Internet disponible."
            : "Vous êtes hors connexion.";

    }

    verifierConnexion();

    window.addEventListener("online", verifierConnexion);

    window.addEventListener("offline", verifierConnexion);


    // =====================================
    // VERIFICATION DE SUPABASE
    // =====================================

    if (
        typeof supabaseClient === "undefined" ||
        !supabaseClient
    ) {

        if (connectionStatus) {
            connectionStatus.textContent =
                "Connexion Supabase indisponible.";
        }

        afficherMessage(
            "Impossible de contacter Supabase. " +
            "Vérifiez votre connexion et la configuration.",
            "error"
        );

        return;

    }


    // =====================================
    // VERIFICATION DE L'ADMINISTRATEUR
    // =====================================

    async function verifierAdministrateur() {

        try {

            const {
                data: sessionData,
                error: sessionError
            } = await supabaseClient.auth.getSession();


            if (
                sessionError ||
                !sessionData ||
                !sessionData.session
            ) {

                window.location.href = "login.html";

                return false;

            }


            const user = sessionData.session.user;


            const {
                data: profil,
                error: profilError
            } = await supabaseClient
                .from("profils")
                .select("role")
                .eq("id", user.id)
                .single();


            if (
                profilError ||
                !profil ||
                profil.role !== "admin"
            ) {

                await supabaseClient.auth.signOut();

                window.location.href = "login.html";

                return false;

            }

            return true;

        } catch (error) {

            console.error(
                "Erreur de vérification :",
                error
            );

            afficherMessage(
                "Une erreur est survenue pendant la vérification des accès.",
                "error"
            );

            return false;

        }

    }


    const autorise = await verifierAdministrateur();

    if (!autorise) return;


    // =====================================
    // DECONNEXION
    // =====================================

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            async function () {

                const confirmation = confirm(
                    "Voulez-vous vraiment vous déconnecter ?"
                );

                if (!confirmation) return;

                const { error } =
                    await supabaseClient.auth.signOut();

                if (error) {

                    afficherMessage(
                        "La déconnexion a échoué. Réessayez.",
                        "error"
                    );

                    return;

                }

                window.location.href = "login.html";

            }
        );

    }


    // =====================================
    // INITIALISATION DES STATISTIQUES
    // =====================================

    const totalFiles =
        document.getElementById("totalFiles");

    const totalContracts =
        document.getElementById("totalContracts");

    const pendingDocuments =
        document.getElementById("pendingDocuments");

    const totalCards =
        document.getElementById("totalCards");


    if (totalFiles) totalFiles.textContent = "0";

    if (totalContracts) totalContracts.textContent = "0";

    if (pendingDocuments) pendingDocuments.textContent = "0";

    if (totalCards) totalCards.textContent = "0";


    // =====================================
    // ETAT ACTUEL DU MODULE
    // =====================================

    afficherMessage(
        "Le module Dossiers et documents est prêt pour la configuration. " +
        "Le stockage privé, les téléversements, les téléchargements " +
        "et les autorisations seront activés après la configuration " +
        "des tables, du bucket privé et des règles de sécurité Supabase.",
        "info"
    );


});