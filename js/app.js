/*
 * מנוע הטפסים.
 * כל המצב נשמר במשתנה STATE בזיכרון הדף בלבד.
 * אין localStorage / sessionStorage / cookies / IndexedDB / fetch / XHR.
 * רענון הדף או סגירתו מוחקים הכול.
 */
'use strict';

(function () {
  var L = window.LICBT;

  /* סף שמרני לאורך הקישור המלא (כולל https://wa.me/?text=) – ראו README */
  var MAX_URL_LENGTH = 7000;

  /* ---------- מצב בזיכרון ---------- */
  var STATE = {
    person: { first: '', last: '' },
    forms: {} // formId -> { data:{}, step:0, editing:false, reviewed:false }
  };
  var uid = 0;
  function newId() { uid += 1; return 't' + uid; }

  function fs(formId) {
    if (!STATE.forms[formId]) STATE.forms[formId] = { data: {}, step: 0, editing: false, reviewed: false };
    return STATE.forms[formId];
  }

  /* ---------- כלים ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') e.className = v;
        else if (k === 'html') e.innerHTML = v;
        else if (k === 'text') e.textContent = v;
        else if (k.indexOf('on') === 0 && typeof v === 'function') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  }
  function trim(s) { return (s || '').replace(/^\s+|\s+$/g, ''); }
  function isNum(v) { return typeof v === 'number' && !isNaN(v); }
  function fullName() { return trim(STATE.person.first) + ' ' + trim(STATE.person.last); }
  function fmtDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso;
  }
  function weekday(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return '';
    var p = iso.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d.getTime()) ? '' : 'יום ' + L.WEEKDAYS[d.getDay()];
  }
  function indent(text) {
    return String(text).split('\n').map(function (l) { return '   ' + l; }).join('\n');
  }

  /* ---------- עזרי נתונים ---------- */
  function emotionList(data, key) {
    var v = data[key];
    if (!v) return [];
    var out = [];
    L.EMOTION_GROUPS.forEach(function (g) {
      g.items.forEach(function (name) { if (v.sel.indexOf(name) !== -1 && out.indexOf(name) === -1) out.push(name); });
    });
    var other = trim(v.other);
    if (other && out.indexOf(other) === -1) out.push(other);
    return out;
  }
  function thoughtsObj(data, key) {
    if (!data[key]) data[key] = { list: [{ id: newId(), text: '' }], main: null };
    return data[key];
  }
  function filledThoughts(data, key) {
    var t = data[key];
    if (!t) return [];
    return t.list.filter(function (x) { return trim(x.text); });
  }
  function mainThoughtId(data, key) {
    var t = data[key];
    var filled = filledThoughts(data, key);
    if (!filled.length) return null;
    var ok = filled.some(function (x) { return x.id === t.main; });
    return ok ? t.main : filled[0].id;
  }
  /* המחשבה העיקרית ראשונה, אחריה השאר בסדר הכתיבה */
  function orderedThoughts(data, key, star) {
    var filled = filledThoughts(data, key);
    if (!star) return filled;
    var m = mainThoughtId(data, key);
    return filled.filter(function (x) { return x.id === m; }).concat(filled.filter(function (x) { return x.id !== m; }));
  }
  function formHasStar(form, key) {
    var it = form.items.filter(function (i) { return i.key === key; })[0];
    return !!(it && it.star);
  }

  /* ---------- סוגי פריטים ---------- */
  var TYPES = {};

  /* טקסט חופשי */
  TYPES.text = {
    complete: function (it, d) { return !!trim(d[it.key]); },
    render: function (it, d, ctx) {
      var ta = el('textarea', { class: 'field', rows: 6, 'aria-label': it.label, placeholder: 'כתבו כאן…' });
      ta.value = d[it.key] || '';
      ta.addEventListener('input', function () { d[it.key] = ta.value; ctx.update(); });
      ctx.focusTarget = ta;
      return ta;
    },
    text: function (it, d) { return trim(d[it.key]); }
  };

  /* תאריך + שעה */
  TYPES.datetime = {
    complete: function (it, d) { var v = d[it.key] || {}; return !!(v.date && v.time); },
    render: function (it, d, ctx) {
      var v = d[it.key] = d[it.key] || { date: '', time: '' };
      var di = el('input', { type: 'date', class: 'field', id: 'f-date' });
      var ti = el('input', { type: 'time', class: 'field', id: 'f-time' });
      di.value = v.date; ti.value = v.time;
      di.addEventListener('input', function () { v.date = di.value; ctx.update(); });
      di.addEventListener('change', function () { v.date = di.value; ctx.update(); });
      ti.addEventListener('input', function () { v.time = ti.value; ctx.update(); });
      ti.addEventListener('change', function () { v.time = ti.value; ctx.update(); });
      ctx.focusTarget = di;
      return el('div', { class: 'stack' }, [
        el('label', { class: 'field-label', for: 'f-date', text: 'תאריך' }), di,
        el('label', { class: 'field-label', for: 'f-time', text: 'שעה' }), ti
      ]);
    },
    text: function (it, d) { var v = d[it.key] || {}; return fmtDate(v.date) + ', ' + v.time; }
  };

  /* תאריך עם יום בשבוע אוטומטי */
  TYPES.date = {
    complete: function (it, d) { return !!weekday(d[it.key]); },
    render: function (it, d, ctx) {
      var di = el('input', { type: 'date', class: 'field', id: 'f-date', 'aria-label': 'תאריך' });
      var wd = el('p', { class: 'weekday', 'aria-live': 'polite' });
      di.value = d[it.key] || '';
      function sync() { d[it.key] = di.value; wd.textContent = weekday(di.value) || ''; ctx.update(); }
      di.addEventListener('input', sync); di.addEventListener('change', sync);
      wd.textContent = weekday(di.value);
      ctx.focusTarget = di;
      return el('div', { class: 'stack' }, [di, wd]);
    },
    text: function (it, d) { return weekday(d[it.key]) + ', ' + fmtDate(d[it.key]); }
  };

  TYPES.time = {
    complete: function (it, d) { return !!d[it.key]; },
    render: function (it, d, ctx) {
      var ti = el('input', { type: 'time', class: 'field', 'aria-label': 'שעה' });
      ti.value = d[it.key] || '';
      function sync() { d[it.key] = ti.value; ctx.update(); }
      ti.addEventListener('input', sync); ti.addEventListener('change', sync);
      ctx.focusTarget = ti;
      return ti;
    },
    text: function (it, d) { return d[it.key]; }
  };

  /* מחשבות: כמה שורות, כפתור "הוסף מחשבה", כוכב למחשבה עיקרית */
  TYPES.thoughts = {
    complete: function (it, d) {
      return filledThoughts(d, it.key).length > 0 && (!it.star || !!mainThoughtId(d, it.key));
    },
    render: function (it, d, ctx) {
      var t = thoughtsObj(d, it.key);
      var wrap = el('div', { class: 'thoughts' });
      var list = el('div', { class: 'thought-list' });
      var addBtn = el('button', { type: 'button', class: 'btn btn-soft add-thought', text: '+ הוסף מחשבה' });
      var note = it.star ? el('p', { class: 'hint', text: 'סמנו בכוכב ★ את המחשבה העיקרית (ברירת מחדל: הראשונה).' }) : null;

      function syncMain() {
        if (!it.star) return;
        t.main = mainThoughtId(d, it.key);
        Array.prototype.forEach.call(list.querySelectorAll('.star'), function (b) {
          var on = b.getAttribute('data-id') === t.main;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          b.textContent = on ? '★' : '☆';
        });
      }
      function syncAdd() {
        var last = t.list[t.list.length - 1];
        addBtn.hidden = !(last && trim(last.text));
      }
      function draw(focusId) {
        list.innerHTML = '';
        t.list.forEach(function (th, idx) {
          var inp = el('textarea', { class: 'field thought-input', rows: 2, 'aria-label': 'מחשבה ' + (idx + 1), placeholder: 'מחשבה ' + (idx + 1) });
          inp.value = th.text;
          inp.addEventListener('input', function () { th.text = inp.value; syncMain(); syncAdd(); ctx.update(); });
          var row = el('div', { class: 'thought-row' });
          if (it.star) {
            var star = el('button', { type: 'button', class: 'star', 'data-id': th.id, 'aria-label': 'סמן כמחשבה עיקרית', title: 'מחשבה עיקרית' });
            star.addEventListener('click', function () {
              if (!trim(th.text)) { inp.focus(); return; }
              t.main = th.id; syncMain(); ctx.update();
            });
            row.appendChild(star);
          }
          row.appendChild(inp);
          if (t.list.length > 1) {
            row.appendChild(el('button', {
              type: 'button', class: 'icon-btn remove', 'aria-label': 'מחק מחשבה ' + (idx + 1), text: '×',
              onclick: function () {
                t.list.splice(idx, 1);
                if (!t.list.length) t.list.push({ id: newId(), text: '' });
                draw(); ctx.update();
              }
            }));
          }
          list.appendChild(row);
          if (focusId === th.id) setTimeout(function () { inp.focus(); }, 0);
          if (idx === 0 && !focusId) ctx.focusTarget = inp;
        });
        syncMain(); syncAdd();
      }
      addBtn.addEventListener('click', function () {
        var n = { id: newId(), text: '' };
        t.list.push(n); draw(n.id); ctx.update();
      });
      draw();
      wrap.appendChild(list);
      wrap.appendChild(addBtn);
      if (note) wrap.appendChild(note);
      return wrap;
    },
    text: function (it, d) {
      var main = it.star ? mainThoughtId(d, it.key) : null;
      return orderedThoughts(d, it.key, it.star).map(function (x, i) {
        return (x.id === main ? '★ (מחשבה עיקרית) ' : '• ') + trim(x.text);
      }).join('\n');
    }
  };

  /* בחירת רגשות */
  TYPES.emotions = {
    complete: function (it, d) { return emotionList(d, it.key).length > 0; },
    render: function (it, d, ctx) {
      var v = d[it.key] = d[it.key] || { sel: [], other: '' };
      var wrap = el('div', { class: 'emo-groups' });
      L.EMOTION_GROUPS.forEach(function (g, gi) {
        var pills = el('div', { class: 'pills', role: 'group', 'aria-labelledby': 'eg' + gi });
        g.items.forEach(function (name) {
          var on = v.sel.indexOf(name) !== -1;
          var b = el('button', { type: 'button', class: 'pill' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', text: name });
          b.addEventListener('click', function () {
            var i = v.sel.indexOf(name);
            if (i === -1) v.sel.push(name); else v.sel.splice(i, 1);
            var now = i === -1;
            b.classList.toggle('on', now);
            b.setAttribute('aria-pressed', now ? 'true' : 'false');
            ctx.update();
          });
          pills.appendChild(b);
        });
        wrap.appendChild(el('section', { class: 'emo-card' }, [
          el('h3', { class: 'emo-title', id: 'eg' + gi, text: g.title }), pills
        ]));
      });
      var other = el('input', { type: 'text', class: 'field', id: 'emo-other', placeholder: 'רגש אחר…' });
      other.value = v.other;
      other.addEventListener('input', function () { v.other = other.value; ctx.update(); });
      wrap.appendChild(el('section', { class: 'emo-card' }, [
        el('h3', { class: 'emo-title' }, [el('label', { for: 'emo-other', text: 'אחר' })]), other
      ]));
      return wrap;
    },
    text: function (it, d) { return emotionList(d, it.key).join(', '); }
  };

  /* סליידר 0-100 שמתחיל "לא נבחר" */
  function slider(label, value, onSet, compareText, range) {
    var min = range ? range.min : 0, max = range ? range.max : 100, mid = Math.round((min + max) / 2);
    var id = 'sl' + newId();
    var out = el('output', { class: 'slider-val', for: id });
    var inp = el('input', { type: 'range', min: min, max: max, step: 1, id: id, class: 'range' });
    function show(v) {
      if (isNum(v)) { out.textContent = String(v); inp.classList.remove('unset'); }
      else { out.textContent = '—'; inp.classList.add('unset'); }
      inp.style.setProperty('--p', ((isNum(v) ? v : mid) - min) / (max - min) * 100 + '%');
    }
    inp.value = isNum(value) ? value : mid;
    show(value);
    function set() { var n = Number(inp.value); show(n); onSet(n); }
    inp.addEventListener('input', set);
    inp.addEventListener('change', set);
    inp.addEventListener('pointerup', set);
    inp.addEventListener('keyup', set);
    return el('div', { class: 'slider-row' }, [
      el('div', { class: 'slider-head' }, [
        el('label', { for: id, class: 'slider-label', text: label }),
        out
      ]),
      compareText ? el('p', { class: 'compare', text: compareText }) : null,
      inp,
      el('div', { class: 'slider-scale', 'aria-hidden': 'true' }, range
        ? [el('span', { text: String(min) }), el('span', { text: String(max) })]
        : [el('span', { text: '0' }), el('span', { text: '50' }), el('span', { text: '100' })])
    ]);
  }

  /* דירוג רגשות */
  TYPES.emoRate = {
    complete: function (it, d) {
      var list = emotionList(d, it.source);
      var r = d[it.key] || {};
      return list.length > 0 && list.every(function (n) { return isNum(r[n]); });
    },
    render: function (it, d, ctx) {
      var r = d[it.key] = d[it.key] || {};
      var cmp = it.compare ? (d[it.compare] || {}) : null;
      var wrap = el('div', { class: 'sliders' });
      var hint = el('p', { class: 'hint', text: 'הזיזו את הסמן לכל רגש. המספר יופיע ליד שם הרגש.' });
      wrap.appendChild(hint);
      emotionList(d, it.source).forEach(function (name) {
        wrap.appendChild(slider(name, r[name], function (v) { r[name] = v; ctx.update(); },
          cmp && isNum(cmp[name]) ? it.compareLabel + ': ' + cmp[name] : ''));
      });
      return wrap;
    },
    text: function (it, d) {
      var r = d[it.key] || {};
      return emotionList(d, it.source).map(function (n) { return n + ' – ' + r[n]; }).join('\n');
    }
  };

  /* דירוג אמונה במחשבות */
  TYPES.thoughtRate = {
    complete: function (it, d) {
      var list = filledThoughts(d, it.source);
      var r = d[it.key] || {};
      return list.length > 0 && list.every(function (t) { return isNum(r[t.id]); });
    },
    render: function (it, d, ctx) {
      var r = d[it.key] = d[it.key] || {};
      var cmp = it.compare ? (d[it.compare] || {}) : null;
      var main = mainThoughtId(d, it.source);
      var wrap = el('div', { class: 'sliders' });
      wrap.appendChild(el('p', { class: 'hint', text: '0 = לא מאמין/ה בכלל, 100 = מאמין/ה לגמרי.' }));
      orderedThoughts(d, it.source, ctx.hasStar(it.source)).forEach(function (t) {
        wrap.appendChild(slider((t.id === main && ctx.hasStar(it.source) ? '★ ' : '') + trim(t.text), r[t.id],
          function (v) { r[t.id] = v; ctx.update(); },
          cmp && isNum(cmp[t.id]) ? it.compareLabel + ': ' + cmp[t.id] : ''));
      });
      return wrap;
    },
    text: function (it, d, ctx) {
      var r = d[it.key] || {};
      var main = mainThoughtId(d, it.source);
      return orderedThoughts(d, it.source, ctx.hasStar(it.source)).map(function (t) {
        return (t.id === main ? '★ ' : '• ') + trim(t.text) + ' – ' + r[t.id];
      }).join('\n');
    }
  };

  /* כרטיס עיוות חשיבה (איור, כותרת, הסבר ותיבת סימון) – משותף לכל הטפסים */
  function distCard(dd, id, sel, onChange) {
    var cb = el('input', { type: 'checkbox', id: id, class: 'dist-check' });
    cb.checked = sel.indexOf(dd.n) !== -1;
    var card = el('label', { class: 'dist-card' + (cb.checked ? ' on' : ''), for: id }, [
      el('span', { class: 'dist-icon', html: L.DISTORTION_ICONS[dd.n] }),
      el('span', { class: 'dist-body' }, [
        el('span', { class: 'dist-title', text: dd.n + '. ' + dd.title }),
        el('span', { class: 'dist-text', text: dd.text })
      ]),
      cb
    ]);
    cb.addEventListener('change', function () {
      var i = sel.indexOf(dd.n);
      if (cb.checked && i === -1) sel.push(dd.n);
      if (!cb.checked && i !== -1) sel.splice(i, 1);
      sel.sort(function (a, b) { return a - b; });
      card.classList.toggle('on', cb.checked);
      onChange();
    });
    return card;
  }

  /* עיוותי חשיבה לכל מחשבה */
  TYPES.distortions = {
    complete: function (it, d) {
      var main = mainThoughtId(d, it.source);
      var v = d[it.key] || {};
      return !!main && !!(v[main] && v[main].length);
    },
    render: function (it, d, ctx) {
      var v = d[it.key] = d[it.key] || {};
      var thoughts = orderedThoughts(d, it.source, true);
      var main = mainThoughtId(d, it.source);
      var current = ctx.local.distThought;
      if (!thoughts.some(function (t) { return t.id === current; })) current = main;

      var wrap = el('div', { class: 'distortions' });
      var tabs = el('div', { class: 'thought-tabs', role: 'tablist', 'aria-label': 'בחירת מחשבה' });
      var cards = el('div', { class: 'dist-cards', role: 'tabpanel' });
      var quote = el('blockquote', { class: 'quote' });

      function count(id) { return (v[id] || []).length; }
      function drawTabs() {
        tabs.innerHTML = '';
        thoughts.forEach(function (t, i) {
          var on = t.id === current;
          var b = el('button', {
            type: 'button', role: 'tab', class: 'tab' + (on ? ' on' : ''), 'aria-selected': on ? 'true' : 'false',
            text: (t.id === main ? '★ ' : '') + 'מחשבה ' + (i + 1) + (count(t.id) ? ' (' + count(t.id) + ')' : '')
          });
          b.addEventListener('click', function () { current = t.id; ctx.local.distThought = current; drawTabs(); drawCards(); });
          tabs.appendChild(b);
        });
      }
      function drawCards() {
        var t = thoughts.filter(function (x) { return x.id === current; })[0];
        quote.textContent = (current === main ? '★ מחשבה עיקרית: ' : '') + '"' + trim(t.text) + '"';
        cards.innerHTML = '';
        var sel = v[current] = v[current] || [];
        L.DISTORTIONS.forEach(function (dd) {
          cards.appendChild(distCard(dd, 'd' + dd.n + '-' + current, sel, function () { drawTabs(); ctx.update(); }));
        });
      }
      ctx.local.distThought = current;
      drawTabs(); drawCards();
      if (thoughts.length > 1) wrap.appendChild(tabs);
      wrap.appendChild(quote);
      wrap.appendChild(cards);
      return wrap;
    },
    text: function (it, d) {
      var v = d[it.key] || {};
      var main = mainThoughtId(d, it.source);
      return orderedThoughts(d, it.source, true).map(function (t) {
        var names = (v[t.id] || []).map(function (n) { return L.DISTORTIONS[n - 1].title; });
        return (t.id === main ? '★ ' : '• ') + trim(t.text) + '\n   ← ' + (names.length ? names.join(', ') : 'לא נבחר עיוות');
      }).join('\n');
    }
  };

  /* בחירה מרובה של עיוותי חשיבה (בלי שיוך למחשבה מסוימת) */
  TYPES.distPick = {
    complete: function (it, d) { return !!(d[it.key] && d[it.key].length); },
    render: function (it, d, ctx) {
      var sel = d[it.key] = d[it.key] || [];
      var cards = el('div', { class: 'dist-cards' });
      L.DISTORTIONS.forEach(function (dd) {
        cards.appendChild(distCard(dd, 'dp' + dd.n, sel, function () { ctx.update(); }));
      });
      return el('div', { class: 'distortions' }, [cards]);
    },
    text: function (it, d) {
      return (d[it.key] || []).map(function (n) { return L.DISTORTIONS[n - 1].title; }).join(', ');
    }
  };

  /* דירוג בסליידר בטווח שמוגדר בפריט (למשל 1-10) */
  TYPES.rating = {
    complete: function (it, d) { return isNum(d[it.key]); },
    render: function (it, d, ctx) {
      return el('div', { class: 'sliders' }, [
        slider(it.sliderLabel || it.label, d[it.key], function (v) { d[it.key] = v; ctx.update(); }, null, { min: it.min, max: it.max })
      ]);
    },
    text: function (it, d) { return String(d[it.key]) + ' מתוך ' + it.max; }
  };

  /* מסך הסבר בלבד – אין מה למלא */
  TYPES.info = {
    complete: function () { return true; },
    render: function () { return el('div'); },
    text: function () { return ''; }
  };

  /* כמה שדות טקסט במסך אחד, כולם חובה */
  TYPES.fields = {
    complete: function (it, d) {
      var v = d[it.key] || {};
      return it.fields.every(function (f) { return !!trim(v[f.key]); });
    },
    render: function (it, d, ctx) {
      var v = d[it.key] = d[it.key] || {};
      var box = el('div', { class: 'stack' });
      it.fields.forEach(function (f, i) {
        var id = 'fld-' + it.key + '-' + f.key;
        var ta = el('textarea', { class: 'field', rows: 4, id: id, placeholder: 'כתבו כאן…' });
        ta.value = v[f.key] || '';
        ta.addEventListener('input', function () { v[f.key] = ta.value; ctx.update(); });
        if (i === 0) ctx.focusTarget = ta;
        box.appendChild(el('label', { class: 'field-label', for: id, text: f.label + ' *' }));
        box.appendChild(ta);
      });
      return box;
    },
    text: function (it, d) {
      var v = d[it.key] || {};
      return it.fields.map(function (f) { return f.label + ' ' + trim(v[f.key]); }).join('\n');
    }
  };

  /* מחשבה חלופית למחשבה העיקרית */
  TYPES.altThought = {
    complete: function (it, d) { return !!trim(d[it.key]); },
    render: function (it, d, ctx) {
      var main = filledThoughts(d, it.source).filter(function (t) { return t.id === mainThoughtId(d, it.source); })[0];
      var ta = el('textarea', { class: 'field', rows: 5, 'aria-label': it.label, placeholder: 'כתבו כאן את המחשבה החלופית…' });
      ta.value = d[it.key] || '';
      ta.addEventListener('input', function () { d[it.key] = ta.value; ctx.update(); });
      ctx.focusTarget = ta;
      return el('div', { class: 'stack' }, [
        el('blockquote', { class: 'quote', text: '★ המחשבה העיקרית: "' + (main ? trim(main.text) : '') + '"' }),
        ta
      ]);
    },
    text: function (it, d) {
      var main = filledThoughts(d, it.source).filter(function (t) { return t.id === mainThoughtId(d, it.source); })[0];
      return 'למחשבה: "' + (main ? trim(main.text) : '') + '"\n' + trim(d[it.key]);
    }
  };

  /* סולם 0-10 */
  TYPES.scale = {
    complete: function (it, d) { return isNum(d[it.key]); },
    render: function (it, d, ctx) {
      var grid = el('div', { class: 'scale', role: 'radiogroup', 'aria-label': it.label });
      for (var n = it.min; n <= it.max; n++) {
        (function (n) {
          var on = d[it.key] === n;
          var b = el('button', { type: 'button', role: 'radio', class: 'scale-btn' + (on ? ' on' : ''), 'aria-checked': on ? 'true' : 'false', text: String(n) });
          b.addEventListener('click', function () {
            d[it.key] = n;
            Array.prototype.forEach.call(grid.children, function (c) { c.classList.remove('on'); c.setAttribute('aria-checked', 'false'); });
            b.classList.add('on'); b.setAttribute('aria-checked', 'true');
            ctx.update();
          });
          grid.appendChild(b);
        })(n);
      }
      return el('div', { class: 'stack' }, [
        grid,
        el('div', { class: 'scale-ends' }, [el('span', { text: it.min + ' – ' + it.minLabel }), el('span', { text: it.max + ' – ' + it.maxLabel })])
      ]);
    },
    text: function (it, d) { return String(d[it.key]) + ' מתוך ' + it.max; }
  };

  /* בחירה אחת מתוך רשימה */
  function choiceRender(options, it, d, ctx, after) {
    var g = el('div', { class: 'choices', role: 'radiogroup', 'aria-label': it.prompt });
    options.forEach(function (o) {
      var on = d[it.key] === o.v;
      var b = el('button', { type: 'button', role: 'radio', class: 'choice' + (on ? ' on' : ''), 'aria-checked': on ? 'true' : 'false' }, [
        typeof o.v === 'number' ? el('span', { class: 'choice-num', text: String(o.v) }) : null,
        el('span', { text: o.label })
      ]);
      b.addEventListener('click', function () {
        d[it.key] = o.v;
        Array.prototype.forEach.call(g.children, function (c) { c.classList.remove('on'); c.setAttribute('aria-checked', 'false'); });
        b.classList.add('on'); b.setAttribute('aria-checked', 'true');
        if (after) after();
        ctx.update();
      });
      g.appendChild(b);
    });
    return g;
  }
  TYPES.choice = {
    complete: function (it, d) { return d[it.key] !== undefined; },
    render: function (it, d, ctx) { return choiceRender(it.options, it, d, ctx); },
    text: function (it, d) {
      var o = it.options.filter(function (x) { return x.v === d[it.key]; })[0];
      return o ? o.label : '';
    }
  };

  /* פריט שאלון 0-3 */
  TYPES.freq = {
    complete: function (it, d) { return isNum(d[it.key]); },
    render: function (it, d, ctx) {
      var safety = null;
      function syncSafety() { if (safety) safety.hidden = !(d[it.key] > 0); }
      var g = choiceRender(L.FREQ_OPTIONS, it, d, ctx, syncSafety);
      if (it.safety) {
        safety = el('div', { class: 'safety', role: 'note' }, [
          el('p', { text: 'תודה על השיתוף. אם את/ה במצוקה עכשיו, לא צריך להתמודד עם זה לבד: אפשר לפנות לער"ן בטלפון 1201 (24 שעות ביממה), ובמצב חירום למד"א בטלפון 101. כדאי לשתף גם את המטפל/ת.' })
        ]);
        syncSafety();
      }
      return el('div', { class: 'stack' }, [g, safety]);
    },
    text: function (it, d) {
      var o = L.FREQ_OPTIONS[d[it.key]];
      return o ? o.v + ' – ' + o.label : '';
    }
  };

  /* ---------- טופס: צעדים ---------- */
  /* צעד 0 = שם; צעדים 1..n = פריטים; n+1 = סקירה */
  function stepsCount(form) { return form.items.length + 1; }
  function nameComplete() { return !!(trim(STATE.person.first) && trim(STATE.person.last)); }
  function itemComplete(form, idx) {
    var it = form.items[idx];
    return TYPES[it.type].complete(it, fs(form.id).data);
  }
  function allComplete(form) {
    if (!nameComplete()) return false;
    for (var i = 0; i < form.items.length; i++) if (!itemComplete(form, i)) return false;
    return true;
  }
  function firstIncomplete(form) {
    if (!nameComplete()) return 0;
    for (var i = 0; i < form.items.length; i++) if (!itemComplete(form, i)) return i + 1;
    return -1;
  }
  function itemText(form, it) {
    return TYPES[it.type].text(it, fs(form.id).data, { hasStar: function (k) { return formHasStar(form, k); } });
  }
  function score(form) {
    var d = fs(form.id).data, s = 0;
    for (var i = 1; i <= form.scoredCount; i++) s += Number(d['q' + i]) || 0;
    return s;
  }

  /* ---------- ייצוא טקסט ---------- */
  function formBody(form) {
    var lines = [];
    form.items.forEach(function (it, i) {
      if (it.type === 'freq') {
        lines.push(it.num + '. ' + it.label);
        lines.push('   ' + itemText(form, it));
      } else if (it.type === 'info') {
        lines.push((it.no !== undefined ? it.no : i + 1) + '. ' + it.label);
      } else {
        lines.push((form.group ? '' : (it.no !== undefined ? it.no : i + 1) + '. ') + it.label + (/[?:]$/.test(it.label) ? '' : ':'));
        lines.push(indent(itemText(form, it)));
      }
      lines.push('');
    });
    if (form.group) lines.push('סך הנקודות ' + form.shortName + ' (פריטים 1-' + form.scoredCount + '): ' + score(form) + ' מתוך ' + form.maxScore);
    return lines.join('\n').replace(/\n+$/, '');
  }
  /* טפסים שייכללו בייצוא: בשאלונים – כל שאלון שמולא במלואו */
  function exportForms(form) {
    if (!form.group) return [form];
    return ['phq9', 'gad7'].map(function (id) { return L.FORMS[id]; }).filter(function (f) { return allComplete(f); });
  }
  function exportTitle(form) {
    var list = exportForms(form);
    if (form.group && list.length === 2) return 'שאלוני PHQ-9 ו-GAD-7';
    return list.length ? list[0].title : form.title;
  }
  function buildExport(form) {
    var list = exportForms(form);
    var sep = '──────────';
    var out = [exportTitle(form), 'שם מלא: ' + fullName(), ''];
    list.forEach(function (f, i) {
      if (form.group) {
        out.push(sep);
        if (list.length > 1) out.push(f.title);
        out.push(f.instruction);
        out.push('');
      }
      out.push(formBody(f));
      out.push('');
      if (i < list.length - 1) out.push('');
    });
    if (form.group && list.length === 2) {
      out.push(sep);
      out.push('סיכום ציונים:');
      list.forEach(function (f) { out.push('• ' + f.shortName + ': ' + score(f) + ' מתוך ' + f.maxScore); });
    }
    return out.join('\n').replace(/\n+$/, '');
  }

  /* רמת חומרה לפי ספי הניקוד המקובלים (Kroenke & Spitzer) */
  function severity(form) {
    var s = score(form);
    if (form.id === 'phq9') return s <= 4 ? 'מינימלית' : s <= 9 ? 'קלה' : s <= 14 ? 'בינונית' : s <= 19 ? 'בינונית-חמורה' : 'חמורה';
    return s <= 4 ? 'מינימלית' : s <= 9 ? 'קלה' : s <= 14 ? 'בינונית' : 'חמורה';
  }
  function todayText() {
    var d = new Date();
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
  }
  /* ייצוא מקוצר לשאלונים (למייל ולוואטסאפ): מספר פריט ותשובה בלבד, בלי נוסח השאלות.
     הנוסח המלא נשאר בכפתור "העתק". */
  function buildShortExport(form) {
    var list = exportForms(form);
    var sep = '──────────';
    var out = [exportTitle(form), 'שם מלא: ' + fullName(), 'תאריך: ' + todayText()];
    list.forEach(function (f) {
      var d = fs(f.id).data;
      out.push(sep);
      out.push(f.shortName);
      f.items.forEach(function (it) {
        if (it.type === 'freq') out.push(it.num + '. ' + d[it.key]);
        else out.push('קושי בתפקוד: ' + itemText(f, it));
      });
      out.push('סכום: ' + score(f) + ' מתוך ' + f.maxScore + ' · רמה: ' + severity(f));
    });
    return out.join('\n');
  }
  /* הטקסט שנשלח בקישור: מקוצר בשאלונים, מלא ביומנים */
  function sendText(form) { return form.group ? buildShortExport(form) : buildExport(form); }
  function mailUrl(form) {
    var subject = exportTitle(form) + ' – ' + fullName();
    return 'mailto:?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(sendText(form));
  }
  function waUrl(form) { return 'https://wa.me/?text=' + encodeURIComponent(sendText(form)); }

  /* ---------- העתקה / מייל / וואטסאפ ---------- */
  function copyText(text) {
    function fallback() {
      return new Promise(function (resolve, reject) {
        var ta = el('textarea', { 'aria-hidden': 'true', readonly: true });
        ta.value = text;
        ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select(); ta.setSelectionRange(0, text.length);
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error('copy failed'));
      });
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(fallback);
    }
    return fallback();
  }
  function doCopy(form) {
    copyText(buildExport(form)).then(function () {
      toast('התוכן הועתק ללוח ✓');
    }, function () {
      showManualCopy(form, 'לא הצלחנו להעתיק אוטומטית. אפשר לסמן את הטקסט ולהעתיק ידנית:');
    });
  }
  function doMail(form) {
    var url = mailUrl(form);
    if (url.length > MAX_URL_LENGTH) {
      tooLong(form, 'המייל ארוך מדי כדי לפתוח אותו אוטומטית בתוכנת הדואר.');
      return;
    }
    window.location.href = url;
    toast('אם תוכנת הדואר לא נפתחה – אפשר להשתמש בכפתור "העתק".');
  }
  function doWhatsApp(form) {
    modal({
      title: 'לפני השליחה בוואטסאפ',
      body: [
        el('p', { text: 'ההודעה עשויה להכיל מידע אישי ורגיש. ודא/י שבחרת בנמען הנכון.' }),
        el('p', { text: 'ברגע שההודעה נשלחת, היא עשויה להישמר אצל הנמען ובמערכות שירות ההודעות.' })
      ],
      buttons: [
        { label: 'המשך', primary: true, onClick: function (close) { close(); openWhatsApp(form); } },
        { label: 'ביטול', onClick: function (close) { close(); } }
      ]
    });
  }
  function openWhatsApp(form) {
    /* הקישור נבנה רק עכשיו, אחרי לחיצה מפורשת על "המשך" */
    var url = waUrl(form);
    if (url.length > MAX_URL_LENGTH) {
      tooLong(form, 'ההודעה ארוכה מדי לשליחה דרך קישור וואטסאפ (מעל ' + MAX_URL_LENGTH.toLocaleString('he-IL') + ' תווים בקישור המקודד).');
      return;
    }
    var w = null;
    try { w = window.open(url, '_blank'); } catch (e) { w = null; }
    if (w) {
      try { w.opener = null; } catch (e2) { /* ignore */ }
      return;
    }
    /* חלון חסום – מציעים קישור ידני או העתקה */
    modal({
      title: 'לא הצלחנו לפתוח את וואטסאפ',
      body: [
        el('p', { text: 'ייתכן שהדפדפן חסם את פתיחת החלון. אפשר לנסות שוב בלחיצה על הקישור, או להעתיק את התוכן ללוח ולהדביק אותו בוואטסאפ.' }),
        el('a', { class: 'btn btn-primary', href: url, target: '_blank', rel: 'noopener noreferrer', text: 'פתיחת וואטסאפ' })
      ],
      buttons: [
        { label: 'העתק ללוח', primary: true, onClick: function (close) { close(); doCopy(form); } },
        { label: 'סגירה', onClick: function (close) { close(); } }
      ]
    });
  }
  function tooLong(form, msg) {
    modal({
      title: 'ההודעה ארוכה מדי',
      body: [el('p', { text: msg }), el('p', { text: 'אפשר להעתיק את כל התוכן ללוח ולהדביק אותו ידנית בהודעה.' })],
      buttons: [
        { label: 'העתק ללוח', primary: true, onClick: function (close) { close(); doCopy(form); } },
        { label: 'סגירה', onClick: function (close) { close(); } }
      ]
    });
  }
  function showManualCopy(form, msg) {
    var ta = el('textarea', { class: 'field', rows: 10, readonly: true });
    ta.value = buildExport(form);
    modal({
      title: 'העתקה ידנית',
      body: [el('p', { text: msg }), ta],
      buttons: [{ label: 'סגירה', primary: true, onClick: function (close) { close(); } }]
    });
    setTimeout(function () { ta.focus(); ta.select(); }, 50);
  }

  /* ---------- חלון ודיאלוג ---------- */
  function modal(opts) {
    var prev = document.activeElement;
    var back = el('div', { class: 'modal-back' });
    var box = el('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'modal-title' });
    var btns = el('div', { class: 'modal-actions' });
    function close() {
      document.removeEventListener('keydown', onKey, true);
      if (back.parentNode) back.parentNode.removeChild(back);
      if (prev && prev.focus) prev.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') {
        var f = box.querySelectorAll('button, a[href], textarea, input');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    opts.buttons.forEach(function (b) {
      btns.appendChild(el('button', { type: 'button', class: 'btn ' + (b.primary ? 'btn-primary' : 'btn-soft'), text: b.label, onclick: function () { b.onClick(close); } }));
    });
    box.appendChild(el('h2', { id: 'modal-title', class: 'modal-title', text: opts.title }));
    opts.body.forEach(function (n) { box.appendChild(n); });
    box.appendChild(btns);
    back.appendChild(box);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.body.appendChild(back);
    document.addEventListener('keydown', onKey, true);
    setTimeout(function () { btns.firstChild.focus(); }, 30);
    return close;
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  /* ---------- מצב תצוגה ---------- */
  var params = new URLSearchParams(window.location.search);
  var fromMenu = params.get('from') === 'menu';
  var current = null; // form object
  var local = {};     // מצב UI זמני (לא נתונים)

  function header(form) {
    var top = el('header', { class: 'form-header' }, [
      el('div', { class: 'form-header-row' }, [
        el('span', { class: 'logo-wrap', html: L.logoSVG({ small: true }) }),
        fromMenu ? el('a', { class: 'btn btn-soft btn-sm back-menu', href: 'index.html', text: '→ חזרה לתפריט', onclick: confirmLeave }) : null
      ]),
      /* כותרת גרפית (שם הטופס כקווים) במקום כותרת הטקסט; ה-h1 נשאר לקוראי מסך */
      el('img', { class: 'form-art', src: 'images/forms/' + form.art + '.svg', width: '900', height: '190', alt: form.artAlt || form.title }),
      el('h1', { class: 'form-title visually-hidden', text: form.title })
    ]);
    return top;
  }
  function confirmLeave(e) {
    var hasData = trim(STATE.person.first) || trim(STATE.person.last) ||
      Object.keys(STATE.forms).some(function (k) { return Object.keys(STATE.forms[k].data).length; });
    if (!hasData) return;
    e.preventDefault();
    var href = e.currentTarget.getAttribute('href');
    modal({
      title: 'חזרה לתפריט',
      body: [el('p', { text: 'התשובות שמילאת לא נשמרות ויימחקו במעבר לתפריט. להמשיך?' })],
      buttons: [
        { label: 'כן, חזרה לתפריט', primary: true, onClick: function (close) { close(); window.location.href = href; } },
        { label: 'ביטול', onClick: function (close) { close(); } }
      ]
    });
  }
  function privacy() {
    return el('p', { class: 'privacy', role: 'note' }, [
      el('span', { class: 'privacy-icon', 'aria-hidden': 'true', text: '🔒' }),
      el('span', { text: 'האתר אינו שומר שום מידע. התשובות נשארות במכשיר שלך עד שתבחר/י להעתיק או לשלוח אותן. מה שנשלח במייל או בוואטסאפ נשמר אצל הנמען ואצל שירות ההודעות.' })
    ]);
  }
  function centerFooter() {
    return el('aside', { class: 'center-info', 'aria-label': 'פרטי המרכז' }, [
      el('strong', { text: 'דולב – המרכז הישראלי לניהול כעס' }),
      el('span', {}, [el('a', { href: 'mailto:amit@zahav.net.il', dir: 'ltr', text: 'amit@zahav.net.il' })]),
      el('span', {}, [el('a', { href: 'tel:0524593957', dir: 'ltr', text: '052-4593957' })]),
      el('span', { text: 'ת.ד. 117, מושב שילת, 7318800' })
    ]);
  }
  function progress(form, step) {
    var total = stepsCount(form);
    var shown = Math.min(step + 1, total);
    var pct = Math.round((step / total) * 100);
    return el('div', { class: 'progress' }, [
      el('div', { class: 'progress-text', text: step >= total ? 'סקירה' : 'שלב ' + shown + ' מתוך ' + total }),
      el('div', { class: 'progress-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct, 'aria-label': 'התקדמות' }, [
        el('span', { style: 'width:' + pct + '%' })
      ])
    ]);
  }

  function render() {
    var form = current;
    var st = fs(form.id);
    var app = $('#app');
    app.innerHTML = '';
    document.title = form.title + ' | LI CBT';
    app.appendChild(header(form));
    app.appendChild(privacy());

    var total = stepsCount(form);
    if (st.step >= total) renderReview(form, app);
    else renderStep(form, app);

    if (form.footer === 'center') app.appendChild(centerFooter());
    window.scrollTo(0, 0);
  }

  function renderStep(form, app) {
    var st = fs(form.id);
    var step = st.step;
    var card = el('main', { class: 'card step', id: 'main' });
    var ctx = { update: null, focusTarget: null, local: local, hasStar: function (k) { return formHasStar(form, k); } };
    var nextBtn = el('button', { type: 'button', class: 'btn btn-primary' });
    var reviewBtn = null;
    var isComplete;

    app.appendChild(progress(form, step));

    if (step === 0) {
      var fi = el('input', { type: 'text', class: 'field', id: 'first', autocomplete: 'off', required: true });
      var li = el('input', { type: 'text', class: 'field', id: 'last', autocomplete: 'off', required: true });
      fi.value = STATE.person.first; li.value = STATE.person.last;
      fi.addEventListener('input', function () { STATE.person.first = fi.value; ctx.update(); });
      li.addEventListener('input', function () { STATE.person.last = li.value; ctx.update(); });
      ctx.focusTarget = fi;
      card.appendChild(el('h2', { class: 'step-title', tabindex: '-1', text: 'פרטים' }));
      card.appendChild(el('p', { class: 'step-prompt', text: 'מה שמך?' }));
      card.appendChild(el('div', { class: 'stack' }, [
        el('label', { class: 'field-label', for: 'first', text: 'שם פרטי *' }), fi,
        el('label', { class: 'field-label', for: 'last', text: 'שם משפחה *' }), li
      ]));
      isComplete = nameComplete;
    } else {
      var it = form.items[step - 1];
      if (form.group) {
        card.appendChild(el('p', { class: 'instruction', text: form.instruction }));
        card.appendChild(el('h2', { class: 'step-title', tabindex: '-1', text: it.type === 'freq' ? 'שאלה ' + it.num + ' מתוך ' + form.scoredCount : 'שאלה מסכמת' }));
      } else {
        if (it.section) card.appendChild(el('p', { class: 'instruction', text: it.section }));
        card.appendChild(el('h2', { class: 'step-title', tabindex: '-1', text: (it.no && it.section ? it.no + '. ' : '') + it.label }));
      }
      if (it.prompt) card.appendChild(el('p', { class: 'step-prompt', text: it.prompt }));
      if (it.hint) card.appendChild(el('p', { class: 'hint', text: it.hint }));
      card.appendChild(TYPES[it.type].render(it, st.data, ctx));
      isComplete = function () { return itemComplete(form, step - 1); };
    }

    var isLast = step === form.items.length;
    nextBtn.textContent = isLast ? 'לסקירה ←' : 'הבא ←';
    var missing = el('p', { class: 'missing', 'aria-live': 'polite' });

    ctx.update = function () {
      var ok = isComplete();
      nextBtn.disabled = !ok;
      nextBtn.setAttribute('aria-disabled', ok ? 'false' : 'true');
      missing.textContent = ok ? '' : 'יש למלא את הפריט כדי להמשיך';
      if (reviewBtn) reviewBtn.disabled = !(ok && allComplete(form));
    };

    nextBtn.addEventListener('click', function () {
      if (!isComplete()) return;
      go(form, step + 1);
    });

    var nav = el('div', { class: 'nav' });
    if (step > 0) {
      nav.appendChild(el('button', { type: 'button', class: 'btn btn-soft', text: '→ חזרה', onclick: function () { go(form, step - 1); } }));
    } else {
      nav.appendChild(el('span'));
    }
    nav.appendChild(nextBtn);

    card.appendChild(missing);
    card.appendChild(nav);

    if (st.editing && !isLast) {
      reviewBtn = el('button', { type: 'button', class: 'btn btn-soft btn-block', text: 'שמירה וחזרה לסקירה', onclick: function () { if (allComplete(form)) go(form, stepsCount(form)); } });
      card.appendChild(reviewBtn);
    }

    app.appendChild(card);
    ctx.update();
    var t = card.querySelector('.step-title');
    if (t) setTimeout(function () { t.focus({ preventScroll: true }); }, 0);
  }

  function go(form, step) {
    var st = fs(form.id);
    var total = stepsCount(form);
    if (step >= total) {
      /* לסקירה רק אם הכול מולא */
      var miss = firstIncomplete(form);
      if (miss !== -1) { step = miss; toast('נשאר פריט שצריך להשלים'); }
      else { st.editing = false; st.reviewed = true; }
    }
    st.step = Math.max(0, Math.min(step, total));
    render();
  }

  function renderReview(form, app) {
    var st = fs(form.id);
    app.appendChild(progress(form, stepsCount(form)));
    var card = el('main', { class: 'card review', id: 'main' });
    card.appendChild(el('h2', { class: 'step-title', tabindex: '-1', text: 'סקירת התשובות' }));
    card.appendChild(el('p', { class: 'hint', text: 'בדקו את התשובות. אפשר לחזור לכל פריט בלחיצה על "עריכה".' }));

    var list = el('ol', { class: 'review-list' });
    function row(label, value, step) {
      return el('li', { class: 'review-item' }, [
        el('div', { class: 'review-head' }, [
          el('span', { class: 'review-label', text: label }),
          el('button', {
            type: 'button', class: 'btn btn-soft btn-sm', text: 'עריכה', 'aria-label': 'עריכה: ' + label,
            onclick: function () { st.editing = true; go(form, step); }
          })
        ]),
        el('div', { class: 'review-value', text: value })
      ]);
    }
    list.appendChild(row('שם מלא', fullName(), 0));
    form.items.forEach(function (it, i) {
      if (it.type === 'info') return;
      var label = it.type === 'freq' ? it.num + '. ' + it.label : (it.section ? it.no + '. ' : '') + it.label;
      list.appendChild(row(label, itemText(form, it), i + 1));
    });
    card.appendChild(list);

    if (form.group) {
      card.appendChild(el('p', { class: 'score' }, [
        'סך הנקודות (פריטים 1-' + form.scoredCount + '): ',
        el('strong', { text: score(form) + ' מתוך ' + form.maxScore })
      ]));
    }
    app.appendChild(card);

    /* פעולות */
    var actions = el('section', { class: 'card actions', 'aria-label': 'שליחה והעתקה' });
    if (form.group) {
      var inc = exportForms(form).map(function (f) { return f.shortName; });
      actions.appendChild(el('p', { class: 'hint', text: 'ייכלל בהעתקה ובשליחה: ' + inc.join(' + ') }));
    }
    actions.appendChild(el('div', { class: 'action-buttons' }, [
      el('button', { type: 'button', class: 'btn btn-primary', text: 'העתק', onclick: function () { doCopy(form); } }),
      el('button', { type: 'button', class: 'btn btn-primary', text: 'שלח במייל', onclick: function () { doMail(form); } }),
      el('button', { type: 'button', class: 'btn btn-primary btn-wa', text: 'שלח בוואטסאפ', onclick: function () { doWhatsApp(form); } })
    ]));
    if (form.group) {
      var other = L.FORMS[form.other];
      var otherDone = allComplete(other);
      actions.appendChild(el('button', {
        type: 'button', class: 'btn btn-soft btn-block next-q',
        text: otherDone ? 'מעבר ל' + other.menuTitle + ' ←' : 'המשך ל' + other.menuTitle + ' ←',
        onclick: function () { switchQuestionnaire(other.id); }
      }));
    }
    app.appendChild(actions);
    setTimeout(function () { var t = card.querySelector('.step-title'); if (t) t.focus({ preventScroll: true }); }, 0);
  }

  /* ---------- שאלונים משולבים (עמוד אחד, ניתוב לפי hash) ---------- */
  function switchQuestionnaire(id) {
    if (window.location.hash !== '#' + id) window.location.hash = id; // hashchange יציג
    else showQuestionnaire(id);
  }
  function showQuestionnaire(id) {
    if (id !== 'phq9' && id !== 'gad7') id = 'phq9';
    current = L.FORMS[id];
    var st = fs(id);
    /* אם השם כבר הוזן – לא מבקשים שוב */
    if (st.step === 0 && nameComplete() && !st.visited) { st.step = 1; st.skippedName = true; }
    st.visited = true;
    local = {};
    render();
  }

  /* ---------- דף ראשי ---------- */
  function renderMenu() {
    var app = $('#app');
    app.innerHTML = '';
    /* הלוגו כולל את השם ואת LI CBT, ולכן אין כותרת טקסט נפרדת */
    app.appendChild(el('header', { class: 'menu-header' }, [
      el('h1', { class: 'menu-logo', html: L.logoSVG() })
    ]));
    var diaries = el('nav', { class: 'tiles tiles-diaries', 'aria-label': 'יומנים' });
    var quests = el('nav', { class: 'tiles tiles-quest', 'aria-label': 'שאלונים' });
    L.MENU.forEach(function (id) {
      var f = L.FORMS[id];
      var grid = f.group ? quests : diaries;
      var href = f.group ? 'questionnaires.html?from=menu#' + id : f.file + '?from=menu';
      var name = f.menuTitle || f.title;
      var m = name.match(/^(.*) \((.*)\)$/);
      var nameEl = m
        ? el('span', { class: 'tile-name' }, [m[1] + ' ', el('bdi', { class: 'nowrap', text: '(' + m[2] + ')' })])
        : el('span', { class: 'tile-name', text: name });
      grid.appendChild(el('a', { class: 'tile', href: href }, [
        el('img', { class: 'tile-art', src: 'images/forms/' + f.art + '-icon.svg', width: '120', height: '100', alt: '', 'aria-hidden': 'true' }),
        nameEl
      ]));
    });
    app.appendChild(diaries);
    app.appendChild(el('h2', { class: 'menu-divider' }, [el('span', { text: 'שאלונים' })]));
    app.appendChild(quests);
  }

  /* ---------- אתחול ---------- */
  function init() {
    var page = document.body.getAttribute('data-page');
    if (page === 'menu') { renderMenu(); return; }
    if (page === 'questionnaires') {
      window.addEventListener('hashchange', function () { showQuestionnaire(window.location.hash.slice(1)); });
      showQuestionnaire(window.location.hash.slice(1));
      return;
    }
    current = L.FORMS[page];
    render();
  }

  /* חשיפה לבדיקות בלבד (קריאה; אין שמירה) */
  L._test = {
    STATE: STATE,
    buildExport: function (id) { return buildExport(L.FORMS[id]); },
    buildShortExport: function (id) { return buildShortExport(L.FORMS[id]); },
    mailUrl: function (id) { return mailUrl(L.FORMS[id]); },
    waUrl: function (id) { return waUrl(L.FORMS[id]); },
    score: function (id) { return score(L.FORMS[id]); },
    MAX_URL_LENGTH: MAX_URL_LENGTH
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
