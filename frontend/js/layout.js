document.addEventListener('DOMContentLoaded', function () {
  var currentPage = document.body.getAttribute('data-page') || window.location.pathname.split('/').pop() || 'index.html';
  var pages = [
    { file: 'index.html', label: 'Home', key: 'home' },
    { file: 'about.html', label: 'About', key: 'about' },
    { file: 'programs.html', label: 'Programs', key: 'programs' },
    { file: 'festivals.html', label: 'Festivals', key: 'festivals' },
    { file: 'gallery.html', label: 'Gallery', key: 'gallery' },
    { file: 'blog.html', label: 'Blog', key: 'blog' },
    { file: 'donate.html', label: 'Donations', key: 'donate' },
    { file: 'contact.html', label: 'Contact', key: 'contact' }
  ];

  var navLinks = pages.map(function (page) {
    var active = currentPage === page.key || currentPage === page.file ||
      (page.key === 'blog' && currentPage.indexOf('blog-') === 0);
    return '<li><a href="' + page.file + '" class="nav-link' + (active ? ' is-active' : '') + '"' +
      (active ? ' aria-current="page"' : '') + '>' + page.label + '</a></li>';
  }).join('');

  var footerLinks = pages.map(function (page) {
    return '<li><a href="' + page.file + '">' + page.label + '</a></li>';
  }).join('');

  var pageIntros = {
    about: {
      title: 'About Soccer Stars',
      description: 'Learn about our academy, our mission, and the people developing young footballers.'
    },
    programs: {
      title: 'Our Programs',
      description: 'Explore age-appropriate football training, from first touches to competitive preparation.'
    },
    festivals: {
      title: 'Football Festivals',
      description: 'Discover the matches and community events that bring young players together.'
    },
    gallery: {
      title: 'Academy Gallery',
      description: 'See moments from our training sessions, matches, and football festivals.'
    },
    blog: {
      title: 'Academy Blog',
      description: 'Stories and updates from our training sessions, players, and football community.'
    },
    'blog-training': {
      title: 'Start With Strong Fundamentals',
      description: 'How football basics help young players grow in skill, confidence, and teamwork.'
    },
    'blog-grassroots': {
      title: 'A Place for Every Young Player',
      description: 'Why welcoming beginnings and supportive coaching matter in grassroots football.'
    },
    'blog-festivals': {
      title: 'Football Is Better Together',
      description: 'What young players can learn when academies meet at football festivals.'
    },
    donate: {
      title: 'Support Our Academy',
      description: 'Help make football training and player development accessible to every child.'
    },
    contact: {
      title: 'Contact Us',
      description: 'Get in touch with Soccer Stars Football Academy in Kampala, Uganda.'
    }
  };

  var header = '<header class="site-header" id="siteHeader">' +
    '<div class="nav-wrap">' +
      '<a href="index.html" class="brand">' +
        '<img src="images/logo.png" alt="Soccer Stars Football Academy crest" class="brand__crest" decoding="async">' +
        '<span class="brand__text"><strong>Soccer Stars</strong><small>Football Academy</small></span>' +
      '</a>' +
      '<nav class="main-nav" id="mainNav" aria-label="Main navigation">' +
        '<ul class="main-nav__list">' + navLinks + '</ul>' +
        '<a href="contact.html" class="btn btn--red main-nav__cta">Join the Academy</a>' +
      '</nav>' +
      '<button class="hamburger" id="hamburgerBtn" aria-label="Open menu" aria-expanded="false" aria-controls="mainNav">' +
        '<span></span><span></span><span></span>' +
      '</button>' +
    '</div>' +
  '</header>';

  var socialAside = '<aside class="social-aside" aria-label="Social links">' +
    '<a class="social-chip" href="https://www.tiktok.com/@soccerstarsug?lang=en" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><img src="images/tiktok.png" alt="TikTok logo" decoding="async"></a>' +
    '<a class="social-chip" href="https://www.instagram.com/soccer_starug6252/" data-cms-href="instagram" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><img src="images/ig.png" alt="Instagram logo" decoding="async"></a>' +
    '<a class="social-chip" href="https://wa.link/3qn26l" data-cms-href="whatsapp" data-cms-prefix="https://wa.me/" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><img src="images/whatsapp.png" alt="WhatsApp logo" decoding="async"></a>' +
    '<a class="social-chip" href="mailto:soccerstarsacademyugan@gmail.com" data-cms-href="email" data-cms-prefix="mailto:" aria-label="Email"><img src="images/email.png" alt="Email logo" decoding="async"></a>' +
  '</aside>';

  var footer = '<footer class="site-footer">' +
    '<div class="section-inner footer__grid">' +
      '<div class="footer__about">' +
        '<img src="images/logo.png" alt="Soccer Stars Football Academy crest" class="footer__crest" loading="lazy" decoding="async">' +
        '<h3 data-cms-text="siteName">Soccer Stars Football Academy</h3>' +
        '<p data-cms-text="tagline">A grassroots football academy in Uganda, coaching the next generation of players and building character on and off the pitch.</p>' +
      '</div>' +
      '<div class="footer__links"><h4>Explore</h4><ul>' + footerLinks + '</ul></div>' +
      '<div class="footer__contact"><h4>Contact</h4><ul>' +
        '<li><strong>Phone:</strong><span><a href="tel:+256708285352" data-cms-href="phone" data-cms-prefix="tel:" data-cms-text="phone">+256 708 285 352</a></span></li>' +
        '<li><strong>Email:</strong><span><a href="mailto:soccerstarsacademyugan@gmail.com" data-cms-href="email" data-cms-prefix="mailto:" data-cms-text="email">soccerstarsacademyugan@gmail.com</a></span></li>' +
        '<li><strong>Location:</strong><span data-cms-text="address">Blue Park Stadium Lubiri, Kampala, Uganda</span></li>' +
      '</ul></div>' +
      '<div class="footer__social"><h4>Follow the Academy</h4><div class="social-links">' +
        '<a href="https://www.facebook.com/koach.eyezo" data-cms-href="facebook" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-5 2.2-5 5v3H6v4h3v5h4v-5h3l1-4h-4V9c0-.6.4-1 1-1Z"/></svg></a>' +
        '<a href="https://www.instagram.com/soccer_starug6252/" data-cms-href="instagram" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" class="social-icon__dot"/></svg></a>' +
        '<a href="https://www.tiktok.com/@soccerstarsug?lang=en" aria-label="TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 4c.4 2.2 1.7 3.5 3.5 3.7v3.1a8.2 8.2 0 0 1-3.5-1v6.1a5.4 5.4 0 1 1-5.4-5.4c.3 0 .6 0 .9.1v3.2a2.3 2.3 0 1 0 1.4 2.1V4h3.1Z"/></svg></a>' +
        '<a href="https://www.youtube.com/@Soccerstarsug1362" data-cms-href="youtube" aria-label="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8.2a2.8 2.8 0 0 0-2-2C17.2 5.7 12 5.7 12 5.7s-5.2 0-7 .5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2.6 12 29 29 0 0 0 3 15.8a2.8 2.8 0 0 0 2 2c1.8.5 7 .5 7 .5s5.2 0 7-.5a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .4-3.8 29 29 0 0 0-.4-3.8Z"/><path class="social-icon__play" d="m10 9 5 3-5 3V9Z"/></svg></a>' +
      '</div></div>' +
    '</div>' +
    '<div class="footer__bottom"><p>&copy; <span id="year"></span> Soccer Stars Football Academy. All rights reserved. "The sky is the limit."</p></div>' +
  '</footer>';

  var headerMount = document.getElementById('siteHeaderMount');
  var footerMount = document.getElementById('siteFooterMount');
  if (headerMount) headerMount.outerHTML = header + socialAside;
  if (footerMount) footerMount.outerHTML = footer;

  var pageIntro = pageIntros[currentPage];
  var main = document.querySelector('main');
  if (pageIntro && main) {
    main.insertAdjacentHTML('afterbegin',
      '<section class="page-intro" aria-labelledby="pageIntroTitle">' +
        '<div class="section-inner">' +
          '<p class="page-intro__eyebrow">Soccer Stars Football Academy</p>' +
          '<h1 id="pageIntroTitle">' + pageIntro.title + '</h1>' +
          '<p>' + pageIntro.description + '</p>' +
        '</div>' +
      '</section>'
    );
  }

  document.body.insertAdjacentHTML('beforeend', '<button class="back-to-top" id="backToTop" aria-label="Back to top">&uarr;</button>');
});
