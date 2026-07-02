/* =============================================================================
   team-home.js — loads /team-config/team.yaml and renders the member card grid.
   Contains its own copy of the minimal YAML parser (kept in sync with the one
   in templates/member-portfolio/scripts/main.js) so the home page has zero
   dependencies on member folders.
   NOTE: fetch() needs HTTP — preview locally with `python -m http.server`.
   ============================================================================= */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function slot(name) { return document.querySelector('[data-slot="' + name + '"]'); }

  /* -- minimal YAML subset parser (maps, lists of scalars/flat maps, quotes, # comments) -- */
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
        while (i < lines.length && indentOf(lines[i]) > ind && lines[i].trim()[0] !== '-') {
          var c = lines[i].trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
          if (!c) break;
          i++;
          item[c[1]] = c[2] !== '' ? scalar(c[2]) : null;
        }
        arr.push(item);
      }
      return arr;
    }
    return parseBlock(indentOf(lines[0] || ''));
  }

  fetch('team-config/team.yaml')
    .then(function (r) {
      if (!r.ok) throw new Error('team.yaml -> HTTP ' + r.status);
      return r.text();
    })
    .then(function (text) { render(parseYAML(text)); })
    .catch(function (err) {
      console.error('[team-home] config load failed:', err);
      document.body.insertAdjacentHTML('afterbegin',
        '<div style="padding:120px 24px;text-align:center;font-family:monospace">' +
        'team.yaml failed to load (' + esc(err.message) + ').<br>' +
        'Serve the repo over HTTP (e.g. <code>python -m http.server</code>) — file:// cannot fetch config files.</div>');
    });

  function render(team) {
    document.title = team.team_name || 'Team Portfolio';
    slot('team-name').textContent = team.team_name || '';
    slot('team-tagline').textContent = team.tagline || '';
    slot('team-description').textContent = team.description || '';
    if (team.logo) {
      var logo = slot('team-logo');
      logo.src = team.logo;
      logo.hidden = false;
    }

    slot('member-grid').innerHTML = (team.members || []).map(function (m) {
      var href = 'members/' + m.slug + '/';
      var photo = 'members/' + m.slug + '/assets/about/portrait.jpg';
      return '<a class="member-card" href="' + esc(href) + '">' +
        '<div class="photo"><img src="' + esc(photo) + '" alt="Portrait of ' + esc(m.name) + '" ' +
        'onerror="this.style.display=\'none\'" /></div>' +
        '<div class="body">' +
        '<h3>' + esc(m.name) + '</h3>' +
        '<div class="role">' + esc(m.role) + '</div>' +
        (m.blurb ? '<p class="blurb">' + esc(m.blurb) + '</p>' : '') +
        '<span class="visit">View portfolio →</span>' +
        '</div></a>';
    }).join('');

    slot('team-footer').innerHTML =
      '<div>© ' + new Date().getFullYear() + ' ' + esc(team.team_name) + '</div>' +
      '<div>' + (team.members || []).length + ' member portfolio' + ((team.members || []).length === 1 ? '' : 's') + '</div>';

    particles();
  }

  /* subtle drifting pixel particles behind the team hero */
  function particles() {
    var canvas = document.getElementById('team-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1, W, H, pts, raf;
    function init() {
      W = canvas.width = canvas.offsetWidth * dpr;
      H = canvas.height = canvas.offsetHeight * dpr;
      pts = [];
      for (var n = 0; n < 40; n++) {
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
      ctx.fillStyle = 'rgba(60,24,4,0.55)';
      pts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      });
      raf = requestAnimationFrame(draw);
    }
    init(); draw();
    window.addEventListener('resize', function () { cancelAnimationFrame(raf); init(); draw(); });
  }
})();
