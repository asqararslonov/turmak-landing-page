/* ===== TURMAK.UZ WAITLIST ===== */
(function () {
  'use strict';

  // Inject spin keyframe once
  var ks = document.createElement('style');
  ks.textContent = '@keyframes wlSpin { to { transform: rotate(360deg); } }';
  document.head.appendChild(ks);

  function init() {
    var form         = document.getElementById('waitlistForm');
    if (!form) return;

    var nameInput    = document.getElementById('waitlistName');
    var phoneInput   = document.getElementById('waitlistPhone');
    var tgInput      = document.getElementById('waitlistTelegram');
    var submitBtn    = document.getElementById('waitlistSubmitBtn');
    var errorEl      = document.getElementById('waitlistError');
    var formWrap     = document.getElementById('waitlistFormWrap');
    var successEl    = document.getElementById('waitlistSuccess');
    var posEl        = document.getElementById('waitlistPosition');
    var countEl      = document.getElementById('waitlistCount');
    var shareBtn     = document.getElementById('wlShareBtn');
    var typeBtns     = document.querySelectorAll('.wtype-btn');

    var selectedType = 'client';

    // ── Type toggle ─────────────────────────────────────────
    typeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        typeBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        selectedType = btn.dataset.type;
      });
    });

    // ── Phone formatter  +998 XX XXX XX XX ──────────────────
    if (phoneInput) {
      phoneInput.addEventListener('input', function (e) {
        var digits = e.target.value.replace(/\D/g, '');
        if (digits.length > 0 && (digits[0] === '0' || digits[0] === '8')) {
          digits = '998' + digits.slice(1);
        }
        if (digits.length > 12) digits = digits.slice(0, 12);

        var f = '';
        if (digits.length >= 1)  f  = '+' + digits.slice(0, 3);
        if (digits.length > 3)   f += ' ' + digits.slice(3, 5);
        if (digits.length > 5)   f += ' ' + digits.slice(5, 8);
        if (digits.length > 8)   f += ' ' + digits.slice(8, 10);
        if (digits.length > 10)  f += ' ' + digits.slice(10, 12);
        e.target.value = f;
        if (errorEl) errorEl.textContent = '';
      });
    }

    // ── Telegram: strip leading @ on paste/type ──────────────
    if (tgInput) {
      tgInput.addEventListener('input', function (e) {
        if (e.target.value.startsWith('@')) {
          e.target.value = e.target.value.slice(1);
        }
        if (errorEl) errorEl.textContent = '';
      });
    }

    // ── Validation ───────────────────────────────────────────
    function validate() {
      if (nameInput && !nameInput.value.trim()) {
        showError("Ismingizni kiriting");
        nameInput.focus();
        return false;
      }
      var digits = phoneInput ? phoneInput.value.replace(/\D/g, '') : '';
      if (digits.length < 11) {
        showError("To\u2018g\u2018ri telefon raqam kiriting (+998 XX XXX XX XX)");
        if (phoneInput) phoneInput.focus();
        return false;
      }
      return true;
    }

    function showError(msg) {
      if (errorEl) errorEl.textContent = msg;
    }

    // ── Restore if already submitted ─────────────────────────
    try {
      var saved = localStorage.getItem('turmak_waitlist');
      if (saved) {
        var data = JSON.parse(saved);
        showSuccessState(data.position);
        return;
      }
    } catch (e) { /* ignore */ }

    // ── Submit ───────────────────────────────────────────────
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;

      submitBtn.disabled = true;
      var origLabel = submitBtn.textContent.trim();
      submitBtn.innerHTML = '<span style="display:inline-block;animation:wlSpin 0.6s linear infinite">\u29d7</span>';

      // ─────────────────────────────────────────────────────────
      // TODO: Replace the timeout below with your real API call:
      //
      //   fetch('/api/waitlist', {
      //     method: 'POST',
      //     headers: { 'Content-Type': 'application/json' },
      //     body: JSON.stringify({
      //       name:     nameInput ? nameInput.value.trim() : '',
      //       phone:    phoneInput.value.trim(),
      //       telegram: tgInput ? tgInput.value.trim() : '',
      //       type:     selectedType
      //     })
      //   })
      //   .then(function(r) { if (!r.ok) throw new Error(); return r.json(); })
      //   .then(function(d) { handleSuccess(d.position); })
      //   .catch(function()  { handleError(origLabel); });
      //
      // ─────────────────────────────────────────────────────────
      setTimeout(function () { handleSuccess(); }, 900);

      function handleSuccess(serverPosition) {
        var count    = parseInt((countEl && countEl.textContent) || '247') || 247;
        var position = serverPosition || (count + Math.floor(Math.random() * 3) + 1);
        if (countEl) countEl.textContent = position;

        try {
          localStorage.setItem('turmak_waitlist', JSON.stringify({
            name:     nameInput  ? nameInput.value.trim()  : '',
            phone:    phoneInput ? phoneInput.value.trim() : '',
            telegram: tgInput    ? tgInput.value.trim()   : '',
            type:     selectedType,
            position: position,
            ts:       Date.now()
          }));
        } catch (err) { /* storage blocked */ }

        showSuccessState(position);
      }

      function handleError(label) {
        submitBtn.disabled    = false;
        submitBtn.textContent = label;
        showError("Xatolik yuz berdi. Iltimos qayta urinib ko\u2018ring.");
      }
    });

    // ── Share ────────────────────────────────────────────────
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var url  = location.origin;
        var text = "Men turmak.uz kutish ro\u2018yxatiga qo\u2018shildim! Siz ham: " + url;
        if (navigator.share) {
          navigator.share({ title: 'Turmak.uz', text: text, url: url });
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(function () {
            var orig = shareBtn.textContent;
            shareBtn.textContent = '\u2713 Nusxalandi!';
            setTimeout(function () { shareBtn.textContent = orig; }, 2000);
          });
        }
      });
    }

    // ── Show success ─────────────────────────────────────────
    function showSuccessState(position) {
      if (formWrap) {
        formWrap.style.transition = 'opacity 0.25s, transform 0.25s';
        formWrap.style.opacity    = '0';
        formWrap.style.transform  = 'scale(0.97)';
        setTimeout(function () {
          formWrap.style.display = 'none';
          if (successEl) {
            successEl.classList.add('show');
            if (posEl) posEl.textContent = '#' + position;
          }
        }, 260);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
