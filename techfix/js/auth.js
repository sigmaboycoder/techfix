/* ==========================================================
   TechFix account pages: Login, Sign Up, Forgot Password
   (demo only — credentials are visible in js/store.js)
   ========================================================== */
(function () {
  'use strict';
  var TF = window.TF, UI = TF.ui, esc = TF.esc, $ = UI.$, icon = UI.icon;
  var params = new URLSearchParams(location.search);
  var page = document.body.dataset.page;

  function alertBox(el, type, html) {
    el.hidden = false; el.className = 'alert ' + type;
    el.innerHTML = icon(type === 'ok' ? 'check' : type === 'bad' ? 'alert' : 'zap', 20) + '<span>' + html + '</span>';
    el.setAttribute('role', type === 'bad' ? 'alert' : 'status');
  }
  function busy(btn, on, label) {
    btn.disabled = on; btn.innerHTML = on ? '<span class="spin"></span>' + label : btn.dataset.label;
  }
  function pwScore(v) {
    var s = 0; if (v.length >= 8) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v) || v.length >= 12) s++;
    return s;
  }

  /* ---------- LOGIN ---------- */
  function login() {
    var f = $('#loginForm'), al = $('#loginAlert'), btn = $('#loginBtn'), fails = 0;
    btn.dataset.label = btn.innerHTML;
    UI.showHide(f); UI.live(f);
    if (params.get('registered')) { alertBox(al, 'ok', 'Account created! Log in with your new username or email.'); if (params.get('id')) $('#lid').value = params.get('id'); }
    else if (params.get('msg') === 'login') alertBox(al, 'info', 'Please log in to continue.');
    else if (params.get('reset')) alertBox(al, 'ok', 'Password updated. Log in with your new password.');
    var cur = TF.auth.current();
    if (cur && !params.get('registered')) alertBox(al, 'info', 'You are already logged in as <b>' + esc(cur.fullName) + '</b>. <a class="link" href="' + (cur.role === 'admin' ? 'admin/index.html' : 'account.html') + '">Go to your ' + (cur.role === 'admin' ? 'dashboard' : 'account') + '</a>.');
    document.querySelectorAll('[data-fill]').forEach(function (b) {
      b.addEventListener('click', function () { var p = b.dataset.fill.split('|'); $('#lid').value = p[0]; $('#lpw').value = p[1]; f.querySelectorAll('.field').forEach(function (x) { x.classList.remove('invalid'); }); $('#lpw').focus(); });
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); al.hidden = true;
      if (!UI.validateForm(f)) return;
      busy(btn, true, 'Checking…');
      setTimeout(function () {
        var r = TF.auth.login($('#lid').value, $('#lpw').value, $('#remember').checked);
        if (!r.ok) {
          fails++; busy(btn, false);
          UI.setErr(r.field === 'id' ? $('#lid') : $('#lpw'), r.error);
          alertBox(al, 'bad', r.error + (fails >= 3 ? ' <a class="link" href="forgot-password.html">Reset your password</a>.' : ''));
          (r.field === 'id' ? $('#lid') : $('#lpw')).focus(); return;
        }
        var next = TF.auth.safeNext(params.get('next'));
        var dest = next || (r.user.role === 'admin' ? 'admin/index.html' : 'account.html');
        if (r.user.role !== 'admin' && /^admin\//.test(dest)) dest = 'account.html';
        alertBox(al, 'ok', 'Welcome back, <b>' + esc(r.user.fullName.split(' ')[0]) + '</b>! Taking you ' + (r.user.role === 'admin' && dest.indexOf('admin') === 0 ? 'to the admin dashboard' : 'in') + '…');
        btn.innerHTML = '<span class="spin"></span>Redirecting…';
        setTimeout(function () { location.href = dest; }, 900);
      }, 500);
    });
  }

  /* ---------- SIGN UP ---------- */
  function signup() {
    var f = $('#signupForm'), al = $('#signupAlert'), btn = $('#signupBtn');
    btn.dataset.label = btn.innerHTML;
    UI.showHide(f);
    var bar = $('#strengthBar'), txt = $('#strengthTxt');
    $('#spw').addEventListener('input', function (e) {
      var s = pwScore(e.target.value), w = ['0%', '25%', '50%', '75%', '100%'][e.target.value ? s || 1 : 0];
      bar.style.width = w; bar.style.background = ['var(--bad)', 'var(--bad)', 'var(--warn)', '#9acd32', 'var(--ok)'][s];
      txt.textContent = e.target.value ? ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][s] : 'Use 8+ characters with letters and numbers.';
      if ($('#scon').value) UI.checkOne($('#scon'), custom);
    });
    function custom(el) {
      if (el.id === 'semail' && TF.users.byEmail(el.value)) return 'That email already has an account. Try logging in.';
      if (el.id === 'suser' && TF.users.byUsername(el.value)) return 'That username is taken. Try another one.';
      if (el.id === 'spw' && !(/[A-Za-z]/.test(el.value) && /\d/.test(el.value))) return 'Password needs at least one letter and one number.';
      if (el.id === 'scon' && el.value !== $('#spw').value) return 'Passwords do not match.';
      return '';
    }
    UI.live(f, custom);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); al.hidden = true;
      if (!UI.validateForm(f, custom)) { alertBox(al, 'bad', 'Please fix the highlighted fields and try again.'); return; }
      busy(btn, true, 'Creating account…');
      setTimeout(function () {
        var u = TF.users.create({ fullName: $('#sname').value.trim(), username: $('#suser').value.trim(), email: $('#semail').value.trim(), password: $('#spw').value, phone: '', address: '', city: '', province: '', zip: '' });
        alertBox(al, 'ok', 'Welcome to TechFix, <b>' + esc(u.fullName.split(' ')[0]) + '</b>! Your account is ready. Redirecting to log in…');
        f.querySelectorAll('input').forEach(function (i) { i.disabled = true; });
        setTimeout(function () { location.href = 'login.html?registered=1&id=' + encodeURIComponent(u.username); }, 1400);
      }, 600);
    });
  }

  /* ---------- FORGOT PASSWORD ---------- */
  function forgot() {
    var f1 = $('#forgotForm'), f2 = $('#resetForm'), al = $('#forgotAlert'), mail = $('#mailBox'), btn = $('#forgotBtn'), sent = null;
    btn.dataset.label = btn.innerHTML;
    UI.showHide(f2); UI.live(f1);
    function send(email) {
      var u = TF.users.byEmail(email);
      if (!u) { alertBox(al, 'bad', 'We could not find an account for <b>' + esc(email) + '</b>. Check the spelling or <a class="link" href="signup.html">create an account</a>.'); UI.setErr($('#femail'), 'No account uses this email.'); return false; }
      sent = { id: u.id, email: u.email, code: String(Math.floor(100000 + Math.random() * 900000)), exp: Date.now() + 10 * 60000 };
      alertBox(al, 'ok', 'Recovery email sent to <b>' + esc(u.email) + '</b>. Enter the 6-digit code below to choose a new password.');
      mail.hidden = false;
      mail.innerHTML = '<small>Simulated inbox. No real email is sent in this demo.</small><p style="margin:8px 0 2px"><b>From:</b> TechFix Support<br><b>To:</b> ' + esc(u.email) + '<br><b>Subject:</b> Your TechFix reset code</p><div class="code">' + sent.code + '</div><small>This code expires in 10 minutes.</small>';
      f1.hidden = true; f2.hidden = false; $('#rcode').focus(); return true;
    }
    f1.addEventListener('submit', function (e) {
      e.preventDefault(); al.hidden = true;
      if (!UI.validateForm(f1)) return;
      busy(btn, true, 'Sending…');
      setTimeout(function () { busy(btn, false); send($('#femail').value.trim()); }, 700);
    });
    $('#resend').addEventListener('click', function () { if (sent) { send(sent.email); UI.toast('A new code was sent.', 'info'); } });
    $('#changeEmail').addEventListener('click', function () { f2.hidden = true; f1.hidden = false; mail.hidden = true; al.hidden = true; $('#femail').focus(); });
    function custom(el) {
      if (el.id === 'rcode') { if (!sent || Date.now() > sent.exp) return 'This code has expired. Request a new one.'; if (el.value.trim() !== sent.code) return 'That code is not correct.'; }
      if (el.id === 'rpw' && !(/[A-Za-z]/.test(el.value) && /\d/.test(el.value))) return 'Password needs at least one letter and one number.';
      if (el.id === 'rcon' && el.value !== $('#rpw').value) return 'Passwords do not match.';
      return '';
    }
    UI.live(f2, custom);
    f2.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!UI.validateForm(f2, custom)) return;
      TF.users.update(sent.id, { password: $('#rpw').value });
      alertBox(al, 'ok', 'Password updated! Redirecting to log in…'); f2.hidden = true; mail.hidden = true;
      setTimeout(function () { location.href = 'login.html?reset=1'; }, 1300);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    ({ login: login, signup: signup, forgot: forgot })[page]();
    UI.hydrateIcons(document);
  });
})();
