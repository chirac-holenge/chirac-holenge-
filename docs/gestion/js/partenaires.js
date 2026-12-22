
document.addEventListener("DOMContentLoaded", async () => {

    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const connectionStatus = document.getElementById("connectionStatus");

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
        });

        // Fermer le menu après avoir choisi une page
        document.querySelectorAll(".nav-link").forEach((link) => {

            link.addEventListener("click", () => {
                sidebar.classList.remove("open");
                menuButton.setAttribute("aria-expanded", "false");
            });

        });
    }

    // =====================================
    // ÉTAT DE CONNEXION
    // =====================================

    function updateConnectionStatus() {

        if (connectionStatus) {
            connectionStatus.textContent = navigator.onLine
                ? "En ligne"
                : "Hors ligne";
        }

    }

    updateConnectionStatus();

    window.addEventListener("online", updateConnectionStatus);
    window.addEventListener("offline", updateConnectionStatus);

    // =====================================
    // INITIALISATION DES STATISTIQUES
    // =====================================

    const totalPartners = document.getElementById("totalPartners");
    const activePartners = document.getElementById("activePartners");
    const totalSuppliers = document.getElementById("totalSuppliers");
    const activeAgreements = document.getElementById("activeAgreements");

    if (totalPartners) totalPartners.textContent = "0";
    if (activePartners) activePartners.textContent = "0";
    if (totalSuppliers) totalSuppliers.textContent = "0";
    if (activeAgreements) activeAgreements.textContent = "0";

    // =====================================
    // FORMULAIRE PARTENAIRE
    // =====================================

    const partnerForm = document.getElementById("partnerForm");

    if (partnerForm) {

        partnerForm.addEventListener("submit", (event) => {

            event.preventDefault();

            const name = document.getElementById("partnerName").value.trim();

            const contact = document.getElementById("partnerContact").value.trim();

            const phone = document.getElementById("partnerPhone").value.trim();

            if (!name || !contact || !phone) {

                alert(
                    "Veuillez renseigner le nom du partenaire, " +
                    "le contact et le téléphone."
                );

                return;
            }

            alert(
                "Fiche partenaire préparée avec succès. " +
                "L'enregistrement réel sera activé après " +
                "la configuration de Supabase."
            );

            partnerForm.reset();

        });

    }

    // =====================================
    // VÉRIFICATION DE SUPABASE
    // =====================================

    if (typeof supabaseClient === "undefined") {

        console.error("Connexion Supabase indisponible.");

        alert("La connexion à Supabase n'est pas disponible.");

        return;
    }

    try {

        // Vérification de la session
        const { data: sessionData, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError || !sessionData.session) {

            window.location.href = "login.html";

            return;
        }

        const user = sessionData.session.user;

        // Vérification du rôle administrateur
        const { data: profil, error: profilError } =
            await supabaseClient
                .from("profils")
                .select("role")
                .eq("id", user.id)
                .single();

        if (profilError || !profil || profil.role !== "admin") {

            alert("Accès réservé à l'administration.");

            await supabaseClient.auth.signOut();

            window.location.href = "login.html";

            return;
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

                try {

                    const { error } = await supabaseClient.auth.signOut();

                    if (error) {
                        alert("Impossible de vous déconnecter. Réessayez.");
                        return;
                    }

                    window.location.href = "login.html";

                } catch (error) {

                    console.error(error);

                    alert("Une erreur est survenue pendant la déconnexion.");

                }

            });

        }

        console.log("Module Partenaires prêt.");

    } catch (error) {

        console.error("Erreur du module Partenaires :", error);

        alert("Une erreur est survenue lors du chargement du module.");

    }

});
