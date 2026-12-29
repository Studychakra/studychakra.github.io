import { $, catalog, esc, reportLink } from './core.js';
catalog().then(c => {
  if (c.site.about) $('#about-extra').innerHTML = c.site.about.split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const l = reportLink(c, 'the website');
  $('#contact').innerHTML = l ? l.replace('class="small"', 'class="btn line"').replace('Report a mistake', 'Contact the owner') : '';
}).catch(() => { });
