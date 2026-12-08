/* הגדרות הטפסים. כל פריט = מסך אחד. */
'use strict';

window.LICBT = window.LICBT || {};

(function () {
  var EMO_HINT = 'אפשר לבחור כמה רגשות. אם הרגש לא ברשימה, כתבו אותו בשדה "אחר".';

  LICBT.FORMS = {
    mood1: {
      id: 'mood1',
      file: 'mood1.html',
      art: 'mood-diary-1',
      title: 'יומן מצב רוח 1',
      items: [
        { key: 'event', type: 'text', label: 'אירוע', prompt: 'מה קרה? עם מי? במה הבחנתי? למה הגבתי?' },
        { key: 'thoughts', type: 'thoughts', star: true, label: 'מחשבות', prompt: 'מה עבר לי בראש? מה הכי הטריד אותי?' },
        { key: 'emotions', type: 'emotions', label: 'רגשות', prompt: 'אילו רגשות הרגשתי?', hint: EMO_HINT },
        { key: 'intensity', type: 'emoRate', source: 'emotions', label: 'עוצמת הרגשות (0‑100)', prompt: 'מה הייתה עוצמת כל רגש, מ-0 עד 100?' },
        { key: 'behavior', type: 'text', label: 'התנהגות', prompt: 'כיצד התנהגתי?' },
        { key: 'body', type: 'text', label: 'סימפטומים גופניים', prompt: 'האם הרגשות לוו בתחושות גופניות? איזה?' }
      ]
    },

    mood2: {
      id: 'mood2',
      file: 'mood2.html',
      art: 'mood-diary-2',
      title: 'יומן מצב רוח 2',
      items: [
        { key: 'event', type: 'text', label: 'אירוע', prompt: 'מה קרה? עם מי? איפה ומתי?' },
        { key: 'thoughts', type: 'thoughts', star: true, label: 'מחשבות', prompt: 'מה עבר לי בראש?' },
        { key: 'emotions', type: 'emotions', label: 'רגשות', prompt: 'אילו רגשות הרגשתי?', hint: EMO_HINT },
        { key: 'intensity', type: 'emoRate', source: 'emotions', label: 'עוצמת הרגשות (0‑100)', prompt: 'מה הייתה עוצמת כל רגש, מ-0 עד 100?' },
        { key: 'distortions', type: 'distortions', source: 'thoughts', label: 'עיוותי חשיבה', prompt: 'איזה עיוות חשיבה יש בכל מחשבה?', hint: 'בחירת עיוות חובה למחשבה העיקרית (★). לשאר המחשבות – לפי הצורך.' },
        { key: 'alternative', type: 'altThought', source: 'thoughts', label: 'מחשבה חלופית', prompt: 'איזו מחשבה חלופית, מבוססת עובדות מציאות, אני יכול/ה לומר לעצמי?' },
        { key: 'rerate', type: 'emoRate', source: 'emotions', compare: 'intensity', compareLabel: 'קודם', label: 'דירוג נוסף של הרגשות (0‑100)', prompt: 'ועכשיו – מה עוצמת כל אחד מהרגשות, מ-0 עד 100?' }
      ]
    },

    mood3: {
      id: 'mood3',
      file: 'mood3.html',
      art: 'mood-diary-3',
      title: 'יומן מצב רוח 3',
      items: [
        { key: 'event', type: 'text', label: 'אירוע / מצב', prompt: 'מה קרה? באיזה מצב הייתי?' },
        { key: 'emotions', type: 'emotions', label: 'רגשות', prompt: 'אילו רגשות הרגשתי?', hint: EMO_HINT },
        { key: 'emoBefore', type: 'emoRate', source: 'emotions', label: 'עוצמת רגש – לפני (0‑100)', prompt: 'מה עוצמת כל רגש, מ-0 עד 100?' },
        { key: 'thoughts', type: 'thoughts', star: true, label: 'מחשבות שליליות', prompt: 'אילו מחשבות שליליות עברו לי בראש?' },
        { key: 'beliefBefore', type: 'thoughtRate', source: 'thoughts', label: 'אמונה במחשבה – לפני (0‑100)', prompt: 'עד כמה אני מאמין/ה בכל מחשבה, מ-0 עד 100?' },
        { key: 'distortions', type: 'distortions', source: 'thoughts', label: 'עיוותי חשיבה', prompt: 'איזה עיוות חשיבה יש בכל מחשבה?', hint: 'בחירת עיוות חובה למחשבה העיקרית (★). לשאר המחשבות – לפי הצורך.' },
        { key: 'alternative', type: 'altThought', source: 'thoughts', label: 'מחשבה חלופית חיובית', prompt: 'איזו מחשבה חלופית חיובית, מבוססת עובדות מציאות, אני יכול/ה לומר לעצמי?' },
        { key: 'beliefAfter', type: 'thoughtRate', source: 'thoughts', compare: 'beliefBefore', compareLabel: 'לפני', label: 'אמונה במחשבה – אחרי (0‑100)', prompt: 'ועכשיו – עד כמה אני מאמין/ה בכל מחשבה, מ-0 עד 100?' },
        { key: 'emoAfter', type: 'emoRate', source: 'emotions', compare: 'emoBefore', compareLabel: 'לפני', label: 'עוצמת רגש – אחרי (0‑100)', prompt: 'ועכשיו – מה עוצמת כל רגש, מ-0 עד 100?' }
      ]
    },

    anger1: {
      id: 'anger1',
      file: 'anger1.html',
      art: 'anger-diary-1',
      title: 'יומן כעס 1',
      items: [
        { key: 'when', type: 'datetime', label: 'תאריך ושעה', prompt: 'מתי זה קרה?' },
        { key: 'event', type: 'text', label: 'אירוע', prompt: 'מה קרה בדיוק לפני שהרגשת כעס?' },
        { key: 'emotion', type: 'text', label: 'רגש', prompt: 'מה היה הרגש שלך באותו רגע?' },
        { key: 'physio', type: 'text', label: 'פיזיולוגי', prompt: 'מה היו התחושות שלך בגוף?' },
        { key: 'thoughts', type: 'thoughts', star: false, label: 'מחשבות', prompt: 'מה היו המחשבות שלך באותו רגע?' },
        { key: 'behavior', type: 'text', label: 'התנהגות', prompt: 'איך הגבת? מה היו הפעולות שלך?' },
        { key: 'results', type: 'text', label: 'תוצאות', prompt: 'מה קרה אחר כך ואיך הרגשת כתוצאה מהפעולות שלך?' }
      ]
    },

    anger2: {
      id: 'anger2',
      file: 'anger2.html',
      art: 'anger-diary-2',
      title: 'יומן כעס 2',
      footer: 'center',
      items: [
        { key: 'date', type: 'date', label: 'תאריך', prompt: 'באיזה תאריך?', hint: 'היום בשבוע יוצג אוטומטית.' },
        { key: 'time', type: 'time', label: 'שעה', prompt: 'באיזו שעה?' },
        { key: 'event', type: 'text', label: 'האירוע', prompt: 'מה היה האירוע?' },
        { key: 'myFeelings', type: 'text', label: 'שלי – רגשות', prompt: 'שלי: אילו רגשות הרגשתי?' },
        { key: 'myNeeds', type: 'text', label: 'שלי – צרכים', prompt: 'שלי: מה היו הצרכים שלי?' },
        { key: 'otherFeelings', type: 'text', label: 'של האחר – רגשות', prompt: 'של האחר: אילו רגשות לדעתי הרגיש/ה?' },
        { key: 'otherNeeds', type: 'text', label: 'של האחר – צרכים', prompt: 'של האחר: מה היו הצרכים שלו/ה?' },
        { key: 'anger', type: 'scale', min: 0, max: 10, minLabel: 'בכלל לא', maxLabel: 'כעס עצום', label: 'רמת הכעס (0‑10)', prompt: 'מה הייתה רמת הכעס שלי?' },
        { key: 'aggression', type: 'scale', min: 0, max: 10, minLabel: 'בכלל לא', maxLabel: 'תוקפנות רבה', label: 'רמת התוקפנות (0‑10)', prompt: 'מה הייתה רמת התוקפנות שלי?' }
      ]
    },

    worry: {
      id: 'worry',
      file: 'worry.html',
      art: 'worry-form',
      title: 'טופס דאגה רציונלית',
      items: [
        { no: 1, key: 'trigger', type: 'text', label: 'גירוי לדאגה – מה מדאיג אותי?' },
        { no: 2, key: 'cognitive', type: 'text', label: 'התייחסות קוגניטיבית: מחשבות אוטומטיות, דמיונות' },
        { no: 3, key: 'belief', type: 'rating', min: 1, max: 10, label: 'עד כמה אני מאמין/ה במחשבות אלו?', sliderLabel: 'מידת האמונה (1-10)' },
        { no: 4, key: 'distortions', type: 'distPick', label: 'עיוותי חשיבה שמצאתי במחשבות המדאיגות', hint: 'אפשר לבחור כמה עיוותים. יש לבחור לפחות אחד.' },
        { no: 5, key: 'challengeIntro', type: 'info', label: 'אתגור מחשבות/דאגות: מציאת מחשבות חלופיות',
          prompt: 'בארבעת המסכים הבאים נבחן את הדאגה מכמה כיוונים: האם יש תוצאות אחרות, מה התרחיש הגרוע ביותר, מה הטוב ביותר, ומה הכי סביר. המטרה היא למצוא מחשבות חלופיות, מאוזנות ומבוססות יותר.' },
        { no: 'א', section: 'אתגור מחשבות/דאגות: מציאת מחשבות חלופיות', key: 'otherOutcome', type: 'text', label: 'האם קיימת אפשרות לתוצאה אחרת?' },
        { no: 'ב', section: 'אתגור מחשבות/דאגות: מציאת מחשבות חלופיות', key: 'worst', type: 'text', label: 'מה הכי גרוע שיקרה?' },
        { no: 'ג', section: 'אתגור מחשבות/דאגות: מציאת מחשבות חלופיות', key: 'best', type: 'text', label: 'מה הכי טוב שיכול לקרות?' },
        { no: 'ד', section: 'אתגור מחשבות/דאגות: מציאת מחשבות חלופיות', key: 'likely', type: 'text', label: 'מה הסיכוי הסביר ביותר שיקרה?' },
        { no: 6, key: 'rational', type: 'fields', label: 'תגובה רציונלית (החלפת מחשבות)',
          fields: [{ key: 'evenIf', label: 'אפילו שאני חושש/ת ש...' }, { key: 'likelyIs', label: 'סביר שמה שיקרה הוא...' }] }
      ]
    },

    phq9: {
      id: 'phq9',
      file: 'questionnaires.html#phq9',
      art: 'depression-questionnaire',
      artAlt: 'שאלון דיכאון',
      group: 'questionnaires',
      other: 'gad7',
      shortName: 'PHQ-9',
      menuTitle: 'שאלון דיכאון (PHQ-9)',
      title: 'שאלון בריאות המטופל – PHQ-9',
      instruction: 'במהלך השבועיים האחרונים, באיזו תדירות היית מוטרד/ת מכל אחת מן הבעיות הבאות',
      scoredCount: 9,
      maxScore: 27,
      items: [
        'עניין או הנאה מועטים מעשיית דברים',
        'תחושת דכדוך, דיכאון, או חוסר תקווה',
        'קשיים בהירדמות או בשינה רציפה, או עודף שינה',
        'תחושה של עייפות או אנרגיה מועטה',
        'תיאבון מועט או אכילת יתר',
        'הרגשה רעה לגבי עצמך - מרגיש/ה שאת/ה כישלון או שאכזבת את עצמך או את משפחתך',
        'קושי להתרכז בדברים, כמו קריאה בעיתון או צפייה בטלוויזיה',
        'דיבור או תנועה באיטיות רבה מהרגיל או להיפך, חוסר שקט כה רב עד כי צריך להסתובב יותר מן הרגיל',
        'מחשבות שהיה עדיף לו היית מת/ה או מחשבות על פגיעה בעצמך בדרך כלשהי'
      ].map(function (t, i) {
        return { key: 'q' + (i + 1), type: 'freq', num: i + 1, label: t, prompt: t, safety: i === 8 };
      }).concat([{
        key: 'difficulty', type: 'choice', label: 'השפעה על התפקוד',
        prompt: 'אם סימנת בעיות כלשהן, עד כמה הקשו עליך לבצע את עבודתך, לטפל בדברים בבית, או להסתדר עם אנשים אחרים?',
        options: [
          { v: 'none', label: 'לא הקשו כלל' },
          { v: 'some', label: 'הקשו במידת מה' },
          { v: 'very', label: 'הקשו מאד' },
          { v: 'extreme', label: 'הקשו באופן קיצוני' }
        ]
      }])
    },

    gad7: {
      id: 'gad7',
      file: 'questionnaires.html#gad7',
      art: 'anxiety-questionnaire',
      artAlt: 'שאלון חרדה',
      group: 'questionnaires',
      other: 'phq9',
      shortName: 'GAD-7',
      menuTitle: 'שאלון חרדה (GAD-7)',
      title: 'שאלון לאבחון חרדה מוכללת – GAD-7',
      instruction: 'במהלך השבועיים האחרונים עד כמה היית מוטרד/ת מהנושאים הבאים?',
      scoredCount: 7,
      maxScore: 21,
      items: [
        'הרגשתי עצבנות, חרדה או מתח רב',
        'לא הייתי מסוגל/ת להפסיק לדאוג או לשלוט בחרדה',
        'הייתי מודאג/ת יותר מדי בקשר לדברים שונים',
        'התקשיתי להירגע',
        'הייתי כל כך חסר/ת מנוחה שהיה לי קשה לשבת בלי לנוע',
        'התעצבנתי או התרגזתי בקלות',
        'פחדתי שמשהו נורא עומד לקרות'
      ].map(function (t, i) {
        return { key: 'q' + (i + 1), type: 'freq', num: i + 1, label: t, prompt: t };
      })
    }
  };

  /* סדר האריחים בדף הראשי */
  LICBT.MENU = ['mood1', 'mood2', 'mood3', 'anger1', 'anger2', 'worry', 'phq9', 'gad7'];
})();
