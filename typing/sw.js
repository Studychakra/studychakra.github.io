// Keeps the whole typing test on the device, so the installed app opens without internet: see ../sw-core.js.
// After a change in one of these files: node tools/stamp.mjs
self.SITE = {
  name: 'typing', base: '../', before: ['typing-3'],
  files: {
    'typing/index.html': '41892c8cfc2c',
    'typing/typing.css': '253d582bf1ed',
    'typing/manifest.webmanifest': '6c3e99baa419',
    'typing/fonts/anek-odia-latin.woff2': '8e7adf0fcc48',
    'typing/icons/icon.svg': '6a84071958e3',
    'typing/icons/icon-192.png': '2544d98bd248',
    'assets/css/site.css': 'e7f76f3d3937',
    'assets/js/count.js': 'dedf5554fc24',
    'typing/js/app.js': '34c4327954d7',
    'typing/js/theme.js': 'e979b3094a9d',
    'typing/js/engine.js': 'c679b15ace4a',
    'typing/js/exams.js': '0fd8431e36ed',
    'typing/js/passages.js': '9aaa55774b98',
    'typing/js/lessons.js': '79e384bacac4',
    'typing/js/keyboard.js': '1888b58f2099',
    'typing/js/hands.js': 'a42a82eb5b51',
    'typing/js/scene.js': 'ccc477570545',
    'typing/js/hand-mesh.js': 'f398d26b52f8',
    'typing/js/watch.js': 'fa535357fb35',
    'typing/js/live.js': 'e223262661e1',
    'typing/js/run.js': 'e3cee6739a44',
    'typing/js/charts.js': 'd81f0cdcb706',
    'typing/js/store.js': '393ade33bdb9'
  }
};
importScripts('../sw-core.js');
