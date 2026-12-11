const { BASE, launch, check, done } = require('./helpers');
(async () => {
  for (const [w, h, label] of [[1280, 800, 'desktop'], [390, 844, 'mobile']]) {
    console.log(label);
    const { browser, page, errs } = await launch(w, h);
    const toastText = async () => (await page.textContent('.toast')).trim();

    /* header + navigation */
    await page.goto(BASE + 'index.html'); await page.waitForTimeout(200);
    if (w < 900) { check('menu button shown on mobile', await page.isVisible('#menu')); await page.click('#menu'); check('menu opens', await page.isVisible('#nav a[href="sessions.html"]')); await page.keyboard.press('Escape'); check('Escape closes menu', !(await page.isVisible('#nav a[href="sessions.html"]'))); }
    else { await page.click('#nav a[href="sessions.html"]'); await page.waitForURL('**/sessions.html'); check('nav link works', /Sessions and prices/.test(await page.textContent('h1'))); await page.goto(BASE + 'index.html'); }

    /* home: contact sheet */
    check('nine frames in the contact sheet', (await page.locator('#strip button').count()) === 9);
    check('ninth frame starts as the keeper', (await page.locator('#strip button.kept').count()) === 1 && /Frame 9/.test(await page.textContent('#bignum')));
    await page.click('#strip li:nth-child(4) button'); check('selecting a frame shows it large', /Frame 4/.test(await page.textContent('#bignum')));
    await page.click('#keep'); check('keeping a frame moves the red mark', (await page.getAttribute('#strip li:nth-child(4) button', 'class')) === 'kept' && /kept frame 4/.test(await page.textContent('#keepmsg')));
    check('next free time shown', /Next free time/.test(await page.textContent('#nextslot')));
    check('package rows link to booking', (await page.locator('#rows a[href^="book.html?pkg="]').count()) === 3);

    /* portfolio + lightbox */
    await page.goto(BASE + 'portfolio.html'); await page.waitForTimeout(200);
    check('26 photographs listed', (await page.locator('#grid figure').count()) === 26);
    await page.click('#filters [data-c="headshot"]'); check('headshot filter', (await page.locator('#grid figure').count()) === 8 && /8 photographs/.test(await page.textContent('#count')));
    check('filter kept in URL', /cat=headshot/.test(page.url()));
    await page.click('#filters [data-c="all"]');
    await page.click('#grid figure:nth-child(3) button'); await page.waitForTimeout(150);
    check('viewer opens at photo 3', await page.isVisible('#lb') && /3 of 26/.test(await page.textContent('#lb-n')));
    await page.keyboard.press('ArrowRight'); check('arrow key moves forward', /4 of 26/.test(await page.textContent('#lb-n')));
    await page.click('#lb-p'); await page.click('#lb-p'); await page.click('#lb-p'); check('previous button, wrapping', /1 of 26/.test(await page.textContent('#lb-n')));
    await page.click('#lb-p'); check('wraps to the last photo', /26 of 26/.test(await page.textContent('#lb-n')));
    await page.keyboard.press('Escape'); check('Escape closes viewer', !(await page.isVisible('#lb')));
    check('focus returns to the thumbnail', await page.evaluate(() => document.activeElement && document.activeElement.closest('figure') !== null));
    await page.goto(BASE + 'portfolio.html?cat=studio'); check('?cat= deep link', (await page.locator('#grid figure').count()) === 6);

    /* sessions */
    await page.goto(BASE + 'sessions.html'); await page.waitForTimeout(150);
    check('three package columns', (await page.locator('.pkcol').count()) === 3);
    check('comparison table has 8 rows', (await page.locator('#cmp tbody tr').count()) === 8);
    check('eight backdrops', (await page.locator('#bdsw i').count()) === 8);
    await page.click('#faqlist details:nth-child(2) summary'); check('FAQ opens', await page.$eval('#faqlist details:nth-child(2)', d => d.open));
    await page.goto(BASE + 'about.html'); await page.goto(BASE + 'sessions.html#faq'); await page.waitForTimeout(150); check('#faq link opens the first answer', await page.$eval('#faqlist details:first-child', d => d.open));

    /* booking flow */
    await page.goto(BASE + 'book.html'); await page.evaluate(() => localStorage.removeItem('ninth-bookings')); await page.goto(BASE + 'book.html'); await page.waitForTimeout(200);
    check('starts at the package step', /Choose a package/.test(await page.textContent('#sheet h2')) && await page.isDisabled('#next'));
    check('why continue is disabled is explained', /Choose a package/.test(await page.textContent('#why')));
    await page.check('input[value="port"]'); check('continue enabled after choosing', !(await page.isDisabled('#next')));
    await page.click('#next'); check('step 2 allows up to 2 backdrops', /up to 2 backdrops/.test(await page.textContent('#sheet h2')) && await page.isDisabled('#next'));
    await page.check('.bd input[value="arctic"]'); await page.check('.bd input[value="slate"]');
    check('third backdrop disabled', await page.isDisabled('.bd input[value="fog"]'));
    check('summary lists backdrops', /Arctic, Slate/.test(await page.textContent('#side')));
    await page.click('#next');
    check('step 3: calendar', /Pick a date/.test(await page.textContent('#sheet h2')) && (await page.locator('.cal .day').count()) >= 28);
    check('Sundays are closed', await page.evaluate(() => { const hs = [...document.querySelectorAll('.cal .day')].filter(b => /Sunday/.test(b.getAttribute('aria-label'))); return hs.length > 0 && hs.every(b => b.disabled); }));
    check('past days are closed', await page.evaluate(() => { const t = new Date().getDate(); const m = document.querySelector('.calhead span').textContent; const b = [...document.querySelectorAll('.cal .day')].filter(b => +b.textContent < t); return b.length === 0 || b.every(x => x.disabled); }));
    const firstOpen = page.locator('.cal .day:not([disabled])').first(); await firstOpen.click();
    check('times appear after choosing a date', (await page.locator('.slot').count()) === 6);
    const openSlot = page.locator('.slot:not([disabled])').first(); await openSlot.click();
    check('time selected, continue enabled', (await openSlot.getAttribute('aria-pressed')) === 'true' && !(await page.isDisabled('#next')));
    await page.click('#next');
    check('step 4: details', /Your details/.test(await page.textContent('#sheet h2')));
    await page.click('#next'); check('empty details show 3 errors', (await page.locator('.f.bad').count()) === 3, await page.locator('.f.bad').count());
    check('focus moves to the first invalid field', (await page.evaluate(() => document.activeElement.id)) === 'f-name');
    await page.fill('#f-name', 'Amna Rauf'); await page.fill('#f-phone', '12345'); await page.fill('#f-email', 'amna@example'); await page.click('#next');
    check('bad phone and email still rejected', (await page.locator('.f.bad').count()) === 2);
    await page.fill('#f-phone', '0300 1234567'); await page.fill('#f-email', 'amna@example.com'); await page.fill('#f-note', 'Headshots for a new job'); await page.click('#next');
    check('step 5: review', /Review/.test(await page.textContent('#sheet h2')) && /Amna Rauf/.test(await page.textContent('.rev')) && /Rs 18,000/.test(await page.textContent('.rev')));
    if (w > 700) { await page.click('.steps button:has-text("Backdrops")'); check('going back by clicking a step', /backdrops/.test(await page.textContent('#sheet h2'))); await page.click('#next'); await page.click('#next'); await page.click('#next'); }
    else { await page.click('#sheet .nav .btn.ghost'); check('Back returns to details with the values kept', /Your details/.test(await page.textContent('#sheet h2')) && (await page.inputValue('#f-name')) === 'Amna Rauf'); await page.click('#next'); }
    await page.click('#next'); await page.waitForTimeout(200);
    check('confirmation with a reference code', /You are booked in/.test(await page.textContent('#sheet h2')) && /NF-\d{5}/.test(await page.textContent('.ref')));
    const ref = (await page.textContent('.ref')).trim();
    check('header shows the booking count', /My bookings \(1\)/.test(await page.textContent('#openMine')));
    await page.click('#seeMine'); check('My bookings dialog lists it', await page.isVisible('#mineDlg') && (await page.textContent('#mineBody')).includes(ref));
    await page.click('#mineDlg .bk .btn'); check('cancel asks first', /Cancel this booking\?/.test(await page.textContent('#mineBody')));
    await page.click('#mineBody button:has-text("Keep it")'); check('keeping it leaves the booking', (await page.textContent('#mineBody')).includes(ref));
    await page.reload(); await page.waitForTimeout(200); check('booking survives reload', /My bookings \(1\)/.test(await page.textContent('#openMine')));
    await page.click('#openMine'); await page.click('#mineDlg .bk .btn'); await page.click('#mineBody button:has-text("Yes, cancel it")'); await page.waitForTimeout(200);
    check('cancelled booking is gone', /No bookings yet/.test(await page.textContent('#mineBody')) && /^My bookings$/.test((await page.textContent('#openMine')).trim()));
    await page.keyboard.press('Escape');
    await page.goto(BASE + 'book.html?pkg=fam'); await page.waitForTimeout(200);
    check('?pkg= preselects and skips to step 2', /up to 3 backdrops/.test(await page.textContent('#sheet h2')) && /Family session/.test(await page.textContent('#side')));
    // a slot booked by me becomes unavailable
    await page.check('.bd input[value="bone"]'); await page.click('#next'); await page.locator('.cal .day:not([disabled])').first().click();
    const dkey = await page.locator('.cal .day[aria-pressed="true"]').getAttribute('data-k'); const tm = await page.locator('.slot:not([disabled])').first().getAttribute('data-t'); await page.locator('.slot:not([disabled])').first().click();
    await page.click('#next'); await page.fill('#f-name', 'Sara Ali'); await page.fill('#f-phone', '+92 300 1234567'); await page.fill('#f-email', 'sara@example.com'); await page.click('#next'); await page.click('#next');
    await page.goto(BASE + 'book.html?pkg=head'); await page.check('.bd input[value="fog"]'); await page.click('#next'); await page.locator('.cal .day[data-k="' + dkey + '"]').click();
    check('a time I booked now shows as booked', /booked/.test(await page.locator('.slot[disabled]', { hasText: new Date('2000-01-01T' + tm).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', ' ') }).first().textContent().catch(() => '')) || (await page.locator('.slot:disabled', { hasText: 'booked' }).count()) >= 1);

    /* about / journal / contact */
    await page.goto(BASE + 'journal.html'); await page.waitForTimeout(150);
    check('six articles', (await page.locator('#jl li').count()) === 6);
    await page.click('#jf [data-c="Craft"]'); check('category filter', (await page.locator('#jl li').count()) === 2);
    await page.click('#jl h2 a >> nth=0'); await page.waitForURL('**/journal.html?post=*'); await page.waitForTimeout(150);
    check('article page', await page.isVisible('#article h1') && (await page.locator('#article p').count()) >= 6 && /Ninth Frame/.test(await page.title()));
    check('neighbouring articles linked', (await page.locator('.adj a').count()) >= 1);
    await page.goto(BASE + 'journal.html?post=nope'); check('unknown article falls back to the list', await page.isVisible('#jl'));
    await page.goto(BASE + 'contact.html'); await page.click('#cf button[type=submit]'); check('contact: empty form errors', (await page.locator('.f.bad').count()) === 3);
    await page.fill('#c-name', 'Sana Malik'); await page.fill('#c-email', 'sana@example.com'); await page.fill('#c-msg', 'short'); await page.click('#cf button[type=submit]'); check('contact: short message rejected', (await page.locator('.f.bad').count()) === 1);
    await page.fill('#c-msg', 'Do you offer gift vouchers for family sessions?'); check('character counter', /47 of 1000/.test(await page.textContent('#c-count'))); await page.click('#cf button[type=submit]');
    check('contact: confirmation shown', /Message saved/.test(await page.textContent('#sent')) && /Sana/.test(await page.textContent('#sent')));
    for (const pg of ['index', 'portfolio', 'sessions', 'book', 'about', 'journal', 'contact']) { await page.goto(BASE + pg + '.html'); await page.waitForTimeout(150); check('no overflow: ' + pg, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); }
    await browser.close(); if (label === 'mobile') done(errs); else if (errs.length) check('no console errors (desktop)', false, errs);
  }
})();
