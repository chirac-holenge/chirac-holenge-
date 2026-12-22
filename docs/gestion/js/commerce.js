document.addEventListener("DOMContentLoaded", async () => {

    // =====================================
    // RÉCUPÉRATION DES ÉLÉMENTS
    // =====================================

    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const connectionStatus = document.getElementById("connectionStatus");

    const totalProducts = document.getElementById("totalProducts");
    const totalSales = document.getElementById("totalSales");
    const pendingOrders = document.getElementById("pendingOrders");
    const totalCustomers = document.getElementById("totalCustomers");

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

        // Fermer le menu après navigation
        document.querySelectorAll(".nav-link").forEach(lien => {

            lien.addEventListener("click", () => {

                sidebar.classList.remove("open");

                menuButton.setAttribute("aria-expanded", "false");

                menuButton.setAttribute(
                    "aria-label",
                    "Ouvrir le menu"
                );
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

    if (totalProducts) totalProducts.textContent = "0";
    if (totalSales) totalSales.textContent = "0";
    if (pendingOrders) pendingOrders.textContent = "0";
    if (totalCustomers) totalCustomers.textContent = "0";

    // =====================================
    // PRÉPARATION D'UN PRODUIT
    // =====================================

    const prepareProductButton =
        document.getElementById("prepareProductButton");

    if (prepareProductButton) {

        prepareProductButton.addEventListener("click", () => {

            const name =
                document.getElementById("productName").value.trim();

            const category =
                document.getElementById("productCategory").value.trim();

            const price =
                document.getElementById("productPrice").value;

            const stock =
                document.getElementById("productStock").value;

            if (!name || !category || price === "" || stock === "") {

                alert("Veuillez remplir tous les champs du produit.");
                return;
            }

            if (
                !Number.isFinite(Number(price)) ||
                !Number.isFinite(Number(stock)) ||
                Number(price) < 0 ||
                Number(stock) < 0
            ) {

                alert("Veuillez vérifier le prix et la quantité.");
                return;
            }

            alert(
                "Produit préparé avec succès.\n\n" +
                "Son enregistrement réel sera activé après " +
                "la configuration de Supabase."
            );

            document.getElementById("productName").value = "";
            document.getElementById("productCategory").value = "";
            document.getElementById("productPrice").value = "";
            document.getElementById("productStock").value = "";

        });
    }

    // =====================================
    // VÉRIFICATION DE SUPABASE
    // =====================================

    if (typeof supabaseClient === "undefined") {

        alert("La connexion à Supabase n'est pas disponible.");

        if (connectionStatus) {
            connectionStatus.textContent = "Connexion indisponible";
        }

        return;
    }

    try {

        // =====================================
        // VÉRIFICATION DE LA SESSION
        // =====================================

        const {
            data: sessionData,
            error: sessionError
        } = await supabaseClient.auth.getSession();

        if (sessionError || !sessionData.session) {

            window.location.href = "login.html";
            return;
        }

        const user = sessionData.session.user;

        // =====================================
        // VÉRIFICATION DU RÔLE ADMINISTRATEUR
        // =====================================

        const {
            data: profil,
            error: profilError
        } = await supabaseClient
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

                    const { error } =
                        await supabaseClient.auth.signOut();

                    if (error) {
                        alert("Erreur lors de la déconnexion.");
                        return;
                    }

                    window.location.href = "login.html";

                } catch (error) {

                    console.error("Erreur de déconnexion :", error);

                    alert("Impossible de terminer la déconnexion.");
                }

            });
        }

        console.log("Module Commerce prêt.");

    } catch (error) {

        console.error("Erreur du module Commerce :", error);

        alert(
            "Une erreur est survenue pendant le chargement " +
            "du module Commerce."
        );
    }

});