import { $, catalog, esc, reportLink } from './core.js';
import { okCode, isOff, setOff } from './count.js';
catalog().then(c => {
  if (c.site.about) $('#about-extra').innerHTML = c.site.about.split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  if (okCode(c.site.counter)) {
    $('#pv').innerHTML = 'Your streak, scores, saved items and revision list are stored in your own browser.';
    $('#pv').insertAdjacentHTML('afterend', `<li>The website counts visits, the pages, PDFs and tests that are opened, and the scores of finished tests, rounded to the nearest 5%. The owner uses these numbers to see what helps. They are kept by <a href="https://www.goatcounter.com/help/privacy">GoatCounter</a>, which also notes the type of browser and phone, the country and the website you came from. It gets no name and uses no cookies, and it does not store your internet address.<br><label class="check" style="margin-top:8px"><input type="checkbox" id="nc" ${isOff() ? 'checked' : ''}><span>Do not count me on this device</span></label></li>`);
    $('#nc').onchange = e => setOff(e.target.checked);
  }
  const l = reportLink(c, 'the website');
  $('#contact').innerHTML = l ? l.replace('class="small"', 'class="btn line"').replace('Report a mistake', 'Contact the owner') : '';
}).catch(() => { });
