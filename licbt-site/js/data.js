/* נתונים קבועים: רגשות, עיוותי חשיבה, איורים ולוגו. אין כאן שום מידע של משתמש. */
'use strict';

window.LICBT = window.LICBT || {};

LICBT.EMOTION_GROUPS = [
  { title: 'עצב', items: ['עצב', 'דיכאון', 'אומללות', 'נוגה', 'דכדוך'] },
  { title: 'חרדה', items: ['חרדה', 'דאגה', 'בהלה', 'ביעות', 'מתח', 'פחד', 'לחץ'] },
  { title: 'אשמה ובושה', items: ['אשמה', 'חרטה', 'בושה', 'ייסורי מצפון'] },
  { title: 'ערך עצמי', items: ['נחות/ה', 'לקוי/ה', 'פגום/ה', 'דפוק/ה', 'חוסר ערך', 'לא מוצלח/ת'] },
  { title: 'בדידות', items: ['בודד/ה', 'דחוי/ה', 'נטוש/ה', 'לא אהוב/ה', 'לבד'] },
  { title: 'מבוכה', items: ['מבוכה', 'אווילות', 'השפלה', 'אי נוחות'] },
  { title: 'ייאוש', items: ['חוסר תקווה', 'ייאוש', 'פסימי'] },
  { title: 'תסכול', items: ['תסכול', 'תקיעות', 'מובס/ת', 'מנוצח/ת'] },
  { title: 'כעס', items: ['כעס', 'רוגז', 'זעם', 'מרמור', 'עצבנות', 'רותח/ת', 'פגוע/ה'] }
];

LICBT.DISTORTIONS = [
  { n: 1, title: 'הכל או כלום', text: 'רואה הכל בשחור או לבן, בלי גוונים' },
  { n: 2, title: 'הכללה', text: 'אירוע בודד נראה כמו דפוס קבוע שלא ישתנה לעולם' },
  { n: 3, title: 'מסננת שלילית', text: 'רואה את השלילי ומתעלם/ת מהחיובי' },
  { n: 4, title: 'הקטנה בערך של תכונות חיוביות', text: 'מתעלם/ת מהתכונות החיוביות שלך' },
  { n: 5, title: 'קפיצה למסקנות', text: 'קפיצה למסקנה חסרת בסיס' },
  { n: 6, title: 'קריאת מחשבות', text: 'מנחש/ת ומניח/ה שאנשים חושבים עליך דברים רעים' },
  { n: 7, title: 'ראיית העתיד', text: 'רואה שחורות ומניח/ה שדברים יתפתחו לרעה' },
  { n: 8, title: 'העצמה או הקטנה', text: 'מוציא/ה דברים מפרופורציה או מקטין/ה את חשיבותם' },
  { n: 9, title: 'טיעון רגשי', text: 'מסיק/ה מסקנות על סמך רגשות ולא עובדות: "אני מרגיש/ה מטומטם/ת, לכן אני מטומטם/ת"' },
  { n: 10, title: '"צריך" ו"חייב"', text: 'שימוש במילים אסור, חייב, מוכרח, צריך, אמור' },
  { n: 11, title: 'שימוש בתוויות', text: 'במקום "עשיתי טעות" אומר/ת "אני דפוק/ה, אני אפס"' },
  { n: 12, title: 'האשמה עצמית', text: 'מאשים/ה את עצמך בדברים שלא היית אחראי/ת להם באופן מלא' },
  { n: 13, title: 'האשמת אחרים', text: 'מאשים/ה אחרים ומתעלם/ת מהדרכים שבהן תרמת לבעיה' }
];

/* סקאלת השאלונים */
LICBT.FREQ_OPTIONS = [
  { v: 0, label: 'כלל לא' },
  { v: 1, label: 'מספר ימים' },
  { v: 2, label: 'ביותר ממחצית הימים' },
  { v: 3, label: 'כמעט כל יום' }
];

LICBT.WEEKDAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

/* ---------- איורים (SVG קווי, גוונים נודיים) ---------- */
(function () {
  var S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  function icon(inner) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<path class="blob" d="M33 5c12 0 25 7 26 21s-6 30-22 33S6 52 5 36 18 5 33 5z"/>' +
      '<g ' + S + '>' + inner + '</g></svg>';
  }

  /* 13 אייקונים לעיוותי החשיבה */
  LICBT.DISTORTION_ICONS = {
    1: icon('<circle cx="32" cy="32" r="15"/><path d="M32 17a15 15 0 0 0 0 30z" fill="currentColor" stroke="none" opacity=".75"/>'),
    2: icon('<circle cx="18" cy="32" r="4"/><circle cx="32" cy="32" r="4"/><circle cx="46" cy="32" r="4"/><path d="M14 44h36M44 40l6 4-6 4"/>'),
    3: icon('<path d="M16 20h32l-11 14v10l-10 5V34z"/><path d="M24 12l2 3M32 10v4M40 12l-2 3"/>'),
    4: icon('<path d="M32 14l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z"/><path d="M22 52h20"/>'),
    5: icon('<path d="M12 46c6-22 22-26 32-12"/><path d="M40 30l5 5 1-7"/><path d="M10 50h12M42 50h12"/>'),
    6: icon('<path d="M20 48v-8c-6-4-8-14-2-21 6-6 18-6 22 2 2 3 2 6 1 8l4 6-4 1v5c0 3-3 4-6 4h-3v3"/><circle cx="48" cy="16" r="5"/><circle cx="42" cy="25" r="1.5"/>'),
    7: icon('<circle cx="32" cy="28" r="13"/><path d="M22 46h20l-3-6H25z"/><path d="M26 24c2-4 6-5 9-4"/>'),
    8: icon('<circle cx="28" cy="28" r="12"/><path d="M37 37l11 11"/><path d="M24 28h8M28 24v8"/>'),
    9: icon('<path d="M20 24c0-5 7-7 9-2 2-5 9-3 9 2 0 6-9 11-9 11s-9-5-9-11z"/><path d="M30 42v8M26 46l4 4 4-4"/><path d="M44 18h6M44 26h6"/>'),
    10: icon('<path d="M14 18h36v22H30l-9 8v-8h-7z"/><path d="M32 23v9M32 36v.5"/>'),
    11: icon('<path d="M14 30V16h14l22 22-14 14z"/><circle cx="22" cy="23" r="3"/>'),
    12: icon('<circle cx="40" cy="20" r="6"/><path d="M40 26v16M32 52l8-10 8 10M40 32l-12 2"/><path d="M14 34h12M22 30l4 4-4 4"/>'),
    13: icon('<circle cx="22" cy="20" r="6"/><path d="M22 26v16M14 52l8-10 8 10M22 32l10 2"/><path d="M36 34h14M46 30l4 4-4 4"/>')
  };

  /* אריחים בדף הראשי */
  LICBT.TILE_ICONS = {
    mood1: icon('<path d="M18 12h26a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H18z"/><path d="M18 12v42M14 20h6M14 30h6M14 40h6"/><path d="M27 31c0-4 5-5 6-1 1-4 6-3 6 1 0 4-6 8-6 8s-6-4-6-8z"/>'),
    mood2: icon('<path d="M18 12h26a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H18z"/><path d="M18 12v42"/><path d="M26 22c0-4 4-6 8-5 3-3 9-1 9 3 3 1 3 6-1 7H28c-3 0-4-3-2-5z"/><path d="M27 38h14M27 45h10"/>'),
    mood3: icon('<circle cx="22" cy="40" r="9"/><circle cx="42" cy="24" r="9"/><path d="M28 33l8-3M33 27l3 3-4 2"/><path d="M19 41c1 1 5 1 6 0M39 23c1 2 5 2 6 0"/>'),
    anger1: icon('<path d="M32 10c2 9 14 14 14 28a14 14 0 0 1-28 0c0-7 4-11 6-15 1 5 3 7 6 8-1-8 0-15 2-21z"/><path d="M32 52a6 6 0 0 1-6-6c0-4 3-6 5-9 2 3 7 5 7 9a6 6 0 0 1-6 6z"/>'),
    anger2: icon('<path d="M28 38V16a4 4 0 0 1 8 0v22a9 9 0 1 1-8 0z"/><path d="M32 30v12"/><circle cx="32" cy="45" r="3"/><path d="M42 18h6M42 26h6M42 34h6"/>'),
    phq9: icon('<path d="M18 34c-5 0-7-7-2-10 0-7 9-10 14-5 4-5 14-3 14 4 6 0 7 9 1 11z"/><path d="M22 42l-2 6M32 42l-2 6M42 42l-2 6"/>'),
    gad7: icon('<path d="M10 26c5-6 9-6 13 0s9 6 13 0 9-6 13 0 7 4 7 4"/><path d="M10 38c5-6 9-6 13 0s9 6 13 0 9-6 13 0 7 4 7 4"/>')
  };

  /* לוגו: ראש בפרופיל עם קשקוש מחשבות, "LI CBT" בסריף מרווח, קו דק עם נקודה */
  LICBT.logoSVG = function (opts) {
    opts = opts || {};
    var cls = opts.small ? 'logo logo--small' : 'logo';
    return '' +
      '<svg class="' + cls + '" viewBox="0 0 240 190" role="img" aria-label="LI CBT">' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      // ראש בפרופיל
      '<path stroke="var(--rose-line)" stroke-width="1.6" d="M134 112c0-9 2-15 7-21 13-15 15-39 4-55-10-15-33-21-49-11-12 8-15 21-13 30l-8 11c-1 2 1 3 5 4l-1 4 3 3-2 3c0 5 3 9 10 9h5c2 4 2 16 2 23"/>' +
      // קשקוש מחשבות
      '<path stroke="var(--taupe)" stroke-width="1.1" opacity=".85" d="M100 48c5-11 21-12 24-2 3 9-13 14-15 6-2-9 15-15 23-6 7 8-3 19-12 15-8-3-2-17 9-16 9 1 9 14 2 17-8 3-17-3-18-9-1-7 6-10 10-8"/>' +
      '<circle cx="137" cy="40" r="2" fill="var(--rose-line)" stroke="none"/>' +
      '</g>' +
      '<text x="120" y="150" text-anchor="middle" font-family="Didot, \'Bodoni MT\', \'Playfair Display\', Georgia, \'Times New Roman\', serif" font-size="30" letter-spacing="9" fill="var(--text)">LI CBT</text>' +
      '<line x1="62" y1="168" x2="111" y2="168" stroke="var(--rose-line)" stroke-width="1"/>' +
      '<circle cx="120" cy="168" r="2.6" fill="var(--rose-line)"/>' +
      '<line x1="129" y1="168" x2="178" y2="168" stroke="var(--rose-line)" stroke-width="1"/>' +
      '</svg>';
  };
})();
