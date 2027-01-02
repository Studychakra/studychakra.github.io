import { $, catalog, esc, reportLink } from './core.js';
import { hasLogin } from './account.js';
import { okCode, isOff, setOff } from './count.js';
catalog().then(c => {
  if (c.site.about) $('#about-extra').innerHTML = c.site.about.split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  if (okCode(c.site.counter)) {
    $('#pv').innerHTML = 'Your streak, scores, answers, skipped questions, saved items and revision list are stored in your own browser.';
    $('#pv').insertAdjacentHTML('afterend', `<li>The website counts visits, the pages, PDFs and tests that are opened, and the scores of finished tests, rounded to the nearest 5%. The owner uses these numbers to see what helps. They are kept by <a href="https://www.goatcounter.com/help/privacy">GoatCounter</a>, which also notes the type of browser and phone, the country and the website you came from. It gets no name and uses no cookies, and it does not store your internet address.<br><label class="check" style="margin-top:8px"><input type="checkbox" id="nc" ${isOff() ? 'checked' : ''}><span>Do not count me on this device</span></label></li>`);
    $('#nc').onchange = e => setOff(e.target.checked);
  }
  if (hasLogin(c)) {
    const all = c.site.login === 'all', some = c.site.login === 'tests';
    $('#pn').innerHTML = `${all ? 'You log in with your Google account to use this website.' : some ? 'You log in with your Google account to take mock tests. The rest of the website needs no login.' : 'Most of this website needs no login. You log in with Google only to open content for students.'} The owner then sees your name, your email address and the mock tests you finish while logged in, with their date, score and time and the questions you got wrong. This is kept in the owner’s Google Firebase project and is not shown to other students. Log in only if you are 18 or older. “My account”, at the bottom of each page, logs you out. Only the owner can delete this record. If you want it deleted, ask the owner. The Real Exam Interface has a place for a candidate name. It is optional, and it stays in your own browser.`;
    $('#pv').innerHTML = 'Your streak, answers, skipped questions, saved items, revision list and a record of your scores are stored in your own browser.';
  }
  const l = reportLink(c, 'the website');
  $('#contact').innerHTML = l ? l.replace('class="small"', 'class="btn line"').replace('Report a mistake', 'Contact the owner') : '';
}).catch(() => { });
