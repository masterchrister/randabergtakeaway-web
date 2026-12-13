// Hamburger Menu knapp (your existing script)
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });
    const mobileNavLinks = mobileMenu.querySelectorAll('a');
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
        });
    });
}
document.getElementById('currentYear').textContent = new Date().getFullYear();

document.addEventListener('DOMContentLoaded', function() {
    // --- EDIT YOUR VACATION DATES HERE ---
    const vacationStartDate = new Date('2026-06-23T22:00:00');
    const vacationEndDate = new Date('2026-07-26T13:00:00');
    // --- END OF EDITABLE AREA ---

    const currentDate = new Date();

    if (currentDate >= vacationStartDate && currentDate < vacationEndDate) {
        // Get all the elements we need to change
        const vacationNotice = document.getElementById('vacation-notice');
        const regularHours = document.getElementById('regular-hours');
        const vacationHoursMessage = document.getElementById('vacation-hours-message');
        const reopenDateBanner = document.getElementById('reopen-date-banner');
        const reopenDateHours = document.getElementById('reopen-date-hours');
        const orderCard = document.getElementById('order-card');
        const locationCard = document.getElementById('location-card');
        const specialHoursCard = document.getElementById('special-hours-card');
        const infoCardsGrid = document.getElementById('info-cards-grid');

        // Show the vacation banner and message
        if (vacationNotice) vacationNotice.style.display = 'block';
        if (vacationHoursMessage) vacationHoursMessage.style.display = 'block';

        // Hide the normal content
        if (regularHours) regularHours.style.display = 'none';
        if (orderCard) orderCard.style.display = 'none';
        if (locationCard) locationCard.style.display = 'none';
        if (specialHoursCard) specialHoursCard.style.display = 'none';

        // Center the remaining card by styling its container
        if (infoCardsGrid) {
            infoCardsGrid.style.display = 'flex';
            infoCardsGrid.style.justifyContent = 'center';
        }

        // --- Display the reopening date ---
        const reopenDate = new Date(vacationEndDate);
        const options = { weekday: 'long', day: 'numeric', month: 'long' };
        const formattedReopenDate = reopenDate.toLocaleDateString('nb-NO', options);
        if (reopenDateBanner) reopenDateBanner.textContent = formattedReopenDate;
        if (reopenDateHours) reopenDateHours.textContent = formattedReopenDate;

        // --- (SEO update logic remains the same) ---
    }
});
