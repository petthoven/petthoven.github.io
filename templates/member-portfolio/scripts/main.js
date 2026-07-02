/* =============================================================================
   main.js — loads /config YAML+CSV files, renders every data-section, and wires
   the reference behaviors (nav scroll state, burger menu, scroll reveal, hero
   particle canvas, footer year).

   Kept dependency-free on purpose (GitHub Pages, no build step):
   - parseYAML: minimal indentation-based parser covering the subset used by
     the config files (maps, lists of scalars, lists of flat maps, quoted
     strings, # comments). Keep config nesting <= what the shipped files use.
   - parseCSV: RFC-4180-ish (quoted fields, embedded commas/quotes), skips
     lines starting with '#'.

   NOTE: fetch() of local files requires HTTP. Preview locally with e.g.
   `python -m http.server` — opening index.html via file:// will not load data.
   ============================================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- utils -- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  // **bold** -> <strong>, applied after escaping
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function slot(name) { return document.querySelector('[data-slot="' + name + '"]'); }
  function yearOf(d) { return String(d || '').trim().toLowerCase() === 'present' ? 'Present' : String(d || '').slice(0, 4); }
  function period(start, end) {
    var a = yearOf(start), b = yearOf(end);
    return a === b ? a : a + ' — ' + b;
  }

  /* ---------------------------------------------------------- YAML parser -- */
  function parseYAML(src) {
    var lines = [];
    src.split(/\r?\n/).forEach(function (raw) {
      var line = stripComment(raw);
      if (line.trim() !== '') lines.push(line);
    });
    var i = 0;

    function stripComment(line) {
      var out = '', q = null;
      for (var k = 0; k < line.length; k++) {
        var c = line[k];
        if (q) { if (c === q) q = null; }
        else if (c === '"' || c === "'") q = c;
        else if (c === '#') break;
        out += c;
      }
      return out.replace(/\s+$/, '');
    }
    function indentOf(l) { return l.match(/^ */)[0].length; }
    function scalar(v) {
      v = v.trim();
      if ((v[0] === '"' && v[v.length - 1] === '"') || (v[0] === "'" && v[v.length - 1] === "'")) return v.slice(1, -1);
      if (v === 'true') return true;
      if (v === 'false') return false;
      return v;
    }
    function parseBlock(indent) {
      return lines[i].trim()[0] === '-' ? parseList(indent) : parseMap(indent);
    }
    function parseMap(indent) {
      var obj = {};
      while (i < lines.length) {
        var line = lines[i], ind = indentOf(line);
        if (ind !== indent) break;
        var m = line.trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (!m) break;
        i++;
        if (m[2] !== '') obj[m[1]] = scalar(m[2]);
        else if (i < lines.length && indentOf(lines[i]) > indent) obj[m[1]] = parseBlock(indentOf(lines[i]));
        else obj[m[1]] = null;
      }
      return obj;
    }
    function parseList(indent) {
      var arr = [];
      while (i < lines.length) {
        var line = lines[i], ind = indentOf(line);
        if (ind !== indent || line.trim()[0] !== '-') break;
        var rest = line.trim().replace(/^-\s*/, '');
        i++;
        var kv = rest.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (!kv) { arr.push(scalar(rest)); continue; }
        var item = {};
        item[kv[1]] = kv[2] !== '' ? scalar(kv[2]) : null;
        // continuation keys indented deeper than the dash
        while (i < lines.length && indentOf(lines[i]) > ind && lines[i].trim()[0] !== '-') {
          var c = lines[i].trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
          if (!c) break;
          i++;
          item[c[1]] = c[2] !== '' ? scalar(c[2]) : (i < lines.length && indentOf(lines[i]) > ind ? parseBlock(indentOf(lines[i])) : null);
        }
        arr.push(item);
      }
      return arr;
    }
    return parseBlock(indentOf(lines[0] || ''));
  }

  /* ----------------------------------------------------------- CSV parser -- */
  function parseCSV(src) {
    var rows = [], row = [], field = '', inQ = false;
    src = src.replace(/\r\n?/g, '\n');
    for (var k = 0; k < src.length; k++) {
      var c = src[k];
      if (inQ) {
        if (c === '"') { if (src[k + 1] === '"') { field += '"'; k++; } else inQ = false; }
        else field += c;
      } else if (c === '"') inQ = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n') { row.push(field); field = ''; rows.push(row); row = []; }
      else field += c;
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    rows = rows.filter(function (r) { return r.join('').trim() !== '' && r[0].trim()[0] !== '#'; });
    var head = rows.shift() || [];
    return rows.map(function (r) {
      var o = {};
      head.forEach(function (h, idx) { o[h.trim()] = (r[idx] || '').trim(); });
      return o;
    });
  }

  /* ------------------------------------------------------------- fetching -- */
  function getText(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ' -> HTTP ' + r.status);
      return r.text();
    });
  }

  Promise.all([
    getText('config/site.yaml').then(parseYAML),
    getText('config/about.yaml').then(parseYAML),
    getText('config/skills.yaml').then(parseYAML),
    getText('config/contact.yaml').then(parseYAML),
    getText('config/experience.csv').then(parseCSV),
    getText('config/projects.csv').then(parseCSV)
  ]).then(function (all) {
    render({ site: all[0], about: all[1], skills: all[2], contact: all[3], experience: all[4], projects: all[5] });
  }).catch(function (err) {
    console.error('[portfolio] config load failed:', err);
    document.body.classList.remove('theme-loading');
    document.body.insertAdjacentHTML('afterbegin',
      '<div style="padding:120px 24px;text-align:center;font-family:monospace">' +
      'Config failed to load (' + esc(err.message) + ').<br>' +
      'Serve this folder over HTTP (e.g. <code>python -m http.server</code>) — file:// cannot fetch config files.</div>');
  });

  /* ------------------------------------------------------------ rendering -- */
  function render(cfg) {
    var site = cfg.site;
    document.title = site.title || site.name || 'Portfolio';

    /* nav */
    slot('logo').innerHTML = '<span class="mark">' + esc(site.logo_initials || '·') + '</span> ' + esc(site.name);
    slot('nav-links').innerHTML =
      '<a href="#about">About</a>' +
      '<a href="#projects">Projects</a>' +
      '<a href="#experience">Experience</a>' +
      '<a href="#skills">Skills</a>' +
      '<a href="mailto:' + esc(site.email) + '" class="nav-cta">Get in touch</a>';

    /* hero */
    var roleParts = String(site.role || '').split('·');
    var roleHtml = '<b>' + esc(roleParts[0].trim()) + '</b>' + (roleParts.length > 1 ? ' · ' + esc(roleParts.slice(1).join('·').trim()) : '');
    var nameWords = String(site.name || '').trim().split(/\s+/);
    var lastWord = nameWords.pop();
    var heroName = (nameWords.length ? esc(nameWords.join(' ')) + '<br>' : '') + '<span class="grad-text">' + esc(lastWord) + '</span>';
    slot('hero-copy').innerHTML =
      (site.availability ? '<div class="tagpill"><span class="dot"></span> ' + esc(site.availability) + '</div>' : '') +
      '<h1>' + heroName + '</h1>' +
      '<div class="hero-role">' + roleHtml + '</div>' +
      '<p class="hero-tagline">' + esc(site.tagline) + '</p>' +
      '<div class="hero-meta"><span>📍 ' + esc(site.location) + '</span><span>✉️ ' + esc(site.email) + '</span></div>' +
      '<div class="hero-cta">' +
      '<a href="#projects" class="btn btn-primary">View projects →</a>' +
      '<a href="mailto:' + esc(site.email) + '" class="btn btn-ghost">Contact me</a></div>' +
      '<div class="hero-stats">' + (site.stats || []).map(function (s) {
        return '<div class="stat"><div class="num">' + esc(s.value) + '</div><div class="lbl">' + esc(s.label) + '</div></div>';
      }).join('') + '</div>';
    slot('hero-photo').innerHTML =
      '<div class="frame"><img src="' + esc(site.photo) + '" alt="Portrait of ' + esc(site.name) + '" />' +
      (site.photo_caption ? '<span class="photo-chip"><span class="live"></span> ' + esc(site.photo_caption) + '</span>' : '') +
      '</div>';
    // theme-styleable decoration hooks (themes may hide or restyle .px-a..e)
    slot('hero-decor').innerHTML = ['a', 'b', 'c', 'd', 'e'].map(function (k) { return '<span class="px px-' + k + '"></span>'; }).join('');

    /* about */
    var about = cfg.about;
    slot('about-head').innerHTML = '<div class="sec-index">' + esc(about.section_index) + '</div><h2 class="sec-title">' + esc(about.heading) + '</h2>';
    slot('about-text').innerHTML = (about.paragraphs || []).map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('');
    slot('about-focus').innerHTML = '<h4>' + esc(about.focus_title) + '</h4><div class="areas">' +
      (about.focus_areas || []).map(function (a) {
        return '<span class="area-chip' + (a.highlight === true ? ' hot' : '') + '">' + esc(a.label) + '</span>';
      }).join('') + '</div>';

    /* projects */
    slot('projects-head').innerHTML = '<div class="sec-index">02 / Projects</div><h2 class="sec-title">Projects &amp; the work behind them</h2>';
    slot('projects-list').innerHTML = (cfg.projects || []).map(function (p) {
      var cover = 'assets/projects-cover/' + p.project_slug + '.jpg';
      var links = '';
      if (p.project_url) links += '<a class="store-btn" target="_blank" rel="noopener" href="' + esc(p.project_url) + '"><b>▶ Play / View</b></a>';
      if (p.repo_url) links += '<a class="store-btn" target="_blank" rel="noopener" href="' + esc(p.repo_url) + '"><b>&lt;/&gt; Source</b></a>';
      return '<article class="project reveal" data-project="' + esc(p.project_slug) + '">' +
        '<div class="art">' +
        '<img class="shot" src="' + esc(cover) + '" alt="' + esc(p.title) + ' cover" ' +
        'onerror="this.outerHTML=\'<div class=missing-cover>missing cover:<br>assets/projects-cover/' + esc(p.project_slug) + '.jpg</div>\'" />' +
        (p.featured === 'true' ? '<span class="shot-badge">★ Featured</span>' : '') +
        '</div>' +
        '<div class="body">' +
        '<div class="ptype">' + esc(p.tech_stack) + '</div>' +
        '<h3 class="ptitle">' + esc(p.title) + '</h3>' +
        '<p class="pdesc">' + esc(p.short_description) + '</p>' +
        '<div class="pmeta"><div class="m"><span class="v">' + esc(period(p.start_date, p.end_date)) + '</span><span class="l">Period</span></div></div>' +
        '<div class="store-row">' + links + '</div>' +
        '</div></article>';
    }).join('');

    /* experience */
    slot('experience-head').innerHTML = '<div class="sec-index">03 / Experience</div><h2 class="sec-title">Where I\'ve built</h2>';
    slot('experience-timeline').innerHTML = (cfg.experience || []).map(function (x) {
      var logo = x.logo_file ? '<img src="assets/experience/logos/' + esc(x.logo_file) + '" alt="" onerror="this.remove()" /> ' : '';
      return '<div class="tl-item">' +
        '<div class="period">' + esc(period(x.start_date, x.end_date)) + '</div>' +
        '<h4>' + esc(x.role) + '</h4>' +
        '<div class="place">' + logo + esc(x.company) + ' · ' + esc(x.location) + '</div>' +
        '<p>' + esc(x.description) + '</p></div>';
    }).join('');

    /* skills */
    var skills = cfg.skills;
    slot('skills-head').innerHTML = '<div class="sec-index">' + esc(skills.section_index) + '</div><h2 class="sec-title">' + esc(skills.heading) + '</h2>';
    slot('skills-grid').innerHTML = (skills.groups || []).map(function (g) {
      var ico = /\.(svg|png|jpg|webp)$/i.test(String(g.icon || ''))
        ? '<img src="assets/skills/icons/' + esc(g.icon) + '" alt="" />'
        : esc(g.icon || '•');
      return '<div class="skill-card reveal"><h4><span class="ico">' + ico + '</span> ' + esc(g.title) + '</h4>' +
        '<div class="pills">' + (g.items || []).map(function (it) { return '<span class="pill">' + esc(it) + '</span>'; }).join('') + '</div></div>';
    }).join('');

    /* contact + footer */
    var contact = cfg.contact;
    slot('contact-card').innerHTML =
      '<div class="sec-index">' + esc(contact.section_index) + '</div>' +
      '<h2>' + esc(contact.heading) + '</h2>' +
      '<p>' + esc(contact.message) + '</p>' +
      '<a href="mailto:' + esc(contact.email) + '" class="btn btn-primary">' + esc(contact.button_prefix || '') + ' ' + esc(contact.email) + '</a>';
    var socials = (site.social_links || []).map(function (s) {
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + '</a>';
    }).join('');
    slot('footer').innerHTML =
      '<div>© ' + new Date().getFullYear() + ' ' + esc(contact.footer_credit) + '</div>' +
      '<div class="foot-links">' + socials + '<a href="mailto:' + esc(site.email) + '">Email</a></div>';

    behaviors();
  }

  /* ------------------------------------------------- reference JS behaviors -- */
  function behaviors() {
    var nav = document.getElementById('nav');
    window.addEventListener('scroll', function () {
      nav.classList.toggle('scrolled', window.scrollY > 30);
    });
    var burger = document.getElementById('burger');
    burger.addEventListener('click', function () { nav.classList.toggle('open'); });
    document.querySelectorAll('#navLinks a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

    heroCanvas();
  }

  /* hero particle field — color/shape read from theme CSS variables */
  function heroCanvas() {
    var canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var styles = getComputedStyle(document.documentElement);
    var color = (styles.getPropertyValue('--particle-color') || 'rgba(255,255,255,0.4)').trim();
    var round = (styles.getPropertyValue('--particle-shape') || '').trim() === 'round';
    var W, H, pts, raf, COUNT = 56, dpr = window.devicePixelRatio || 1;

    function init() {
      W = canvas.width = canvas.offsetWidth * dpr;
      H = canvas.height = canvas.offsetHeight * dpr;
      pts = [];
      for (var n = 0; n < COUNT; n++) {
        pts.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.25 * dpr,
          vy: (Math.random() - 0.5) * 0.25 * dpr,
          r: (Math.random() * 1.8 + 0.8) * dpr
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = color;
      pts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        if (round) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
        else ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      });
      var maxD = 130 * dpr;
      for (var a = 0; a < pts.length; a++) {
        for (var b = a + 1; b < pts.length; b++) {
          var dx = pts[a].x - pts[b].x, dy = pts[a].y - pts[b].y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < maxD) {
            ctx.globalAlpha = 0.35 * (1 - d / maxD);
            ctx.beginPath();
            ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y);
            ctx.strokeStyle = color; ctx.lineWidth = dpr; ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }
      raf = requestAnimationFrame(draw);
    }
    init(); draw();
    window.addEventListener('resize', function () { cancelAnimationFrame(raf); init(); draw(); });
  }
})();
