
document.addEventListener("DOMContentLoaded", function () {

    // Mise à jour automatique de l'année
    const footer = document.querySelector("footer");

    if (footer) {
        const currentYear = new Date().getFullYear();

        footer.textContent =
            "NOVATECH GROUP © " + currentYear +
            " — Innovation — Organisation — Performance";
    }

    // Vérification des liens de navigation
    const moduleLinks = document.querySelectorAll(".module");

    moduleLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            console.log("Ouverture du module : " + link.href);
        });
    });

});
