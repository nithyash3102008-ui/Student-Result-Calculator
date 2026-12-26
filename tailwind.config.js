// "tw-" prefix and no preflight, so Tailwind never clashes with Bootstrap.
module.exports = { content: ['./*.html', './js/*.js'], prefix: 'tw-', corePlugins: { preflight: false } };
