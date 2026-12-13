(function () {
    // --- EDIT CHRISTMAS DECORATION DATES HERE ---
    // Month and day (MM-DD). The decorations come back every year, first and last day included.
    const FIRST_DAY = '12-01';
    const LAST_DAY = '01-06';
    // --- END OF EDITABLE AREA ---

    // Today as MM-DD in Norwegian time, whatever time zone the visitor is in.
    const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Oslo' }).slice(5);
    // The season runs across New Year, so it is "after the first day OR before the last day".
    if (today < FIRST_DAY && today > LAST_DAY) return;

    // Switches on everything in christmas.css. Done from <head> so the page never flashes undecorated.
    document.documentElement.classList.add('christmas');

    // Brush lettering for the one character on the red envelope.
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&text=%E7%A6%8F&display=swap';
    document.head.append(font);

    function addSnow(section) {
        const snow = document.createElement('div');
        snow.className = 'christmas-snow';
        snow.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < 46; i++) {
            const flake = document.createElement('span');
            const size = 3 + Math.random() * 6;
            flake.style.left = Math.random() * 100 + '%';
            flake.style.top = Math.random() * 95 + '%';
            flake.style.width = flake.style.height = size + 'px';
            flake.style.animationDuration = 7 + Math.random() * 8 + 's';
            flake.style.animationDelay = -Math.random() * 15 + 's';
            snow.append(flake);
        }
        section.prepend(snow);
    }

    document.addEventListener('DOMContentLoaded', function () {
        const section = document.getElementById('info');
        if (!section) return;
        addSnow(section);

        const logo = section.querySelector('img');
        if (logo) {
            logo.src = '/img/christmas/logo-santa-hat.svg';
            logo.classList.add('christmas-logo');
        }

        const cards = document.getElementById('info-cards-grid');
        if (cards) {
            const greeting = document.createElement('p');
            greeting.className = 'christmas-greeting';
            greeting.textContent = today >= FIRST_DAY
                ? 'God jul til alle våre gjester!'
                : 'Godt nytt år til alle våre gjester!';
            cards.before(greeting);
        }
    });
})();
