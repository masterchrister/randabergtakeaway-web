(function () {
    // --- EDIT SPECIAL OPENING HOURS HERE ---
    // One block per period (Christmas, Easter, ...). Dates are written YYYY-MM-DD.
    // Open:   { date: '2026-12-22', opens: '12:00', closes: '21:00' }
    // Closed: { date: '2026-12-24', closed: true }
    // A period shows up SHOW_DAYS_BEFORE days before its first date. Each day
    // disappears once it has passed, so old periods can be left here safely.
    const SHOW_DAYS_BEFORE = 14;
    const SPECIAL_HOURS = [
        {
            title: 'Åpningstider i julen',
            days: [
                { date: '2026-12-22', opens: '12:00', closes: '21:00' },
                { date: '2026-12-23', opens: '12:00', closes: '21:00' },
                { date: '2026-12-24', closed: true },
                { date: '2026-12-25', closed: true },
                { date: '2026-12-26', closed: true },
                { date: '2026-12-27', opens: '12:00', closes: '21:00' },
                { date: '2026-12-28', opens: '12:00', closes: '21:00' },
                { date: '2026-12-29', opens: '12:00', closes: '21:00' },
                { date: '2026-12-30', opens: '12:00', closes: '21:00' },
                { date: '2026-12-31', opens: '12:00', closes: '19:00' },
                { date: '2027-01-01', opens: '12:00', closes: '21:00' }
            ]
        }
    ];
    // --- END OF EDITABLE AREA ---

    // YYYY-MM-DD in Norwegian time, whatever time zone the visitor is in.
    function osloDate(date) {
        return date.toLocaleDateString('sv-SE', { timeZone: 'Europe/Oslo' });
    }

    function formatDay(isoDate) {
        const text = new Date(isoDate + 'T00:00:00Z').toLocaleDateString('nb-NO', {
            weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC'
        });
        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    function renderPeriod(period) {
        const section = document.createElement('div');

        const title = document.createElement('h3');
        title.className = 'text-2xl font-semibold text-red-700 mb-3';
        const icon = document.createElement('i');
        icon.className = 'fas fa-calendar-days mr-2';
        title.append(icon, period.title);

        const list = document.createElement('ul');
        list.className = 'text-gray-700 space-y-1';
        period.days.forEach((day) => {
            const row = document.createElement('li');
            row.className = 'flex flex-wrap gap-x-2';

            const label = document.createElement('strong');
            label.className = 'whitespace-nowrap';
            label.textContent = formatDay(day.date);

            const hours = document.createElement('span');
            hours.className = 'ml-auto whitespace-nowrap' + (day.closed ? ' font-bold text-red-700' : '');
            hours.textContent = day.closed ? 'Stengt' : `${day.opens} - ${day.closes}`;

            row.append(label, hours);
            list.append(row);
        });

        section.append(title, list);
        return section;
    }

    // Tell search engines about the same days. Closed all day is written as 00:00-00:00.
    function updateSchema(days) {
        const element = document.getElementById('restaurant-schema');
        if (!element) return;
        const schema = JSON.parse(element.textContent);
        schema.specialOpeningHoursSpecification = days.map((day) => ({
            '@type': 'OpeningHoursSpecification',
            validFrom: day.date,
            validThrough: day.date,
            opens: day.closed ? '00:00' : day.opens,
            closes: day.closed ? '00:00' : day.closes
        }));
        element.textContent = JSON.stringify(schema, null, 2);
    }

    const now = new Date();
    const today = osloDate(now);
    const showUntil = osloDate(new Date(now.getTime() + SHOW_DAYS_BEFORE * 24 * 60 * 60 * 1000));

    const visiblePeriods = SPECIAL_HOURS
        .filter((period) => period.days.some((day) => day.date <= showUntil))
        .map((period) => ({ title: period.title, days: period.days.filter((day) => day.date >= today) }))
        .filter((period) => period.days.length > 0);

    if (visiblePeriods.length === 0) return;

    const card = document.getElementById('special-hours-card');
    const grid = document.getElementById('info-cards-grid');
    if (card && grid) {
        card.append(...visiblePeriods.map(renderPeriod));
        card.style.display = 'block';
        // Rearranges the cards to make room for this one, see style.css.
        grid.classList.add('has-special-hours');
    }
    updateSchema(visiblePeriods.flatMap((period) => period.days));
})();
