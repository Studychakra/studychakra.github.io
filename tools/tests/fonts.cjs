// Google Fonts may load, every other outside request is kept away
module.exports = async ctx => { await ctx.route(u => !/^(localhost|127\.)/.test(u.hostname) && u.protocol.startsWith('http'), r => /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(r.request().url()) ? r.continue() : r.abort()); };
