/* The Dancing Men: a line of text written in the cipher of Conan Doyle's
   "The Adventure of the Dancing Men" (1903). Each little man is a letter; a
   flag marks the last letter of a word.

   Any element with data-message becomes such a line:
     <button class="dancing-men" type="button" data-message="ELEMENTARY"></button>
   Pointing at it, or pressing it, shows the letters underneath (class
   is-solved). The element is empty without JavaScript, and its look is in the
   page's styles.

   The figures are redrawn from the pictures printed with the story. They cover
   only letters that occur there; Doyle never gave signs for F, J, K, Q, U, W,
   X and Z, so a message has to do without those. */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  // Drawn in a box 24 wide and 40 high. Each figure is a list of
  // strokes, with the head added below; strokes that several share have names.
  var SPINE = 'M12 8V22';
  var ARMS_UP = 'M3.5 8.5 12 15.5 20.5 8';
  var LEGS_BENT = 'M1.5 34.5H5.5L5 25.5 12 22 18.5 27 15 36.5 19 37.5';
  var LEFT_BACK = 'M1.5 31 5 32 5.5 24.5 12 22';

  var FIGURES = {
    A: [SPINE, ARMS_UP, 'M5.5 37H9L12 22 18 25.5 16 35 20 35.5'],
    C: [SPINE, 'M3.5 10.5 12 15.5', LEGS_BENT],
    E: [SPINE, ARMS_UP, 'M3.5 37H7L12 22 17 37H20.5'],
    H: ['M12 8V33', ARMS_UP, 'M7 37.5 12 33 17 37.5'],
    L: [SPINE, 'M5 6.5 5.5 15 12 15.5', 'M12 13 18.5 16 12 20', LEFT_BACK, 'M12 22 17.5 28 14 37 18 38'],
    M: [SPINE, ARMS_UP, LEGS_BENT],
    N: [SPINE, 'M12 13 5.5 15.5 11.5 20.5', 'M12 15.5 20.5 9', LEFT_BACK, 'M12 22 17.5 27 15.5 37H19.5'],
    O: [SPINE, ARMS_UP, LEFT_BACK, 'M12 22 12.5 37H16.5'],
    R: [SPINE, ARMS_UP, 'M6.5 37H10.5L12 22', 'M12 22.5 20 24 22.5 19'],
    T: ['M12 32V17.5', 'M2 8.5 5.5 4.5 12 17.5 18.5 4.5 22 8.5', 'M5 35 12 25.5 19 35'],
    Y: [SPINE, 'M12 15.5 21 8', LEGS_BENT]
  };
  var UPSIDE_DOWN = { T: true };

  // The flag is held in the right hand, which is up for every letter that ends
  // a word here except the upside-down T. (C and L have no free right hand.)
  var FLAG = 'M20.5 8 23-.5 29 .5 27.5 5.5 22 4.5';
  var FLAG_DOWN = 'M19 35 21.5 44 27.5 43 26 37.5 20 39';

  var LABELS = {
    en: 'The cipher of the Dancing Men, from Sherlock Holmes',
    zh: '福尔摩斯《跳舞的小人》中的密码',
    de: 'Die Geheimschrift der tanzenden Männchen aus Sherlock Holmes'
  };

  function svgEl(name, attrs) {
    var el = document.createElementNS(SVG_NS, name);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function man(letter, endsWord, index) {
    var box = document.createElement('span');
    box.className = 'man' + (endsWord ? ' ends-word' : '');
    box.style.setProperty('--i', index);

    var svg = svgEl('svg', { viewBox: '0 0 24 40', 'aria-hidden': 'true' });
    FIGURES[letter].forEach(function (d) { svg.appendChild(svgEl('path', { d: d })); });
    if (endsWord) svg.appendChild(svgEl('path', { d: UPSIDE_DOWN[letter] ? FLAG_DOWN : FLAG }));
    svg.appendChild(svgEl('circle', { cx: 12, cy: UPSIDE_DOWN[letter] ? 35 : 5, r: 3 }));

    var plain = document.createElement('span');
    plain.className = 'man-letter';
    plain.textContent = letter;

    box.appendChild(svg);
    box.appendChild(plain);
    return box;
  }

  function label(el) {
    var lang = document.documentElement.getAttribute('data-lang');
    var about = LABELS[lang] || LABELS.en;
    el.title = about;
    el.setAttribute('aria-label', about + ': ' + el.dataset.message);
  }

  var lines = document.querySelectorAll('[data-message]');
  Array.prototype.forEach.call(lines, function (el) {
    var index = 0;
    el.dataset.message.toUpperCase().split(/\s+/).forEach(function (word) {
      for (var i = 0; i < word.length; i++) {
        if (FIGURES[word[i]]) el.appendChild(man(word[i], i === word.length - 1, index++));
      }
    });
    label(el);
    // A mouse solves the line while it is over it. Touch screens and keyboards
    // have no hover: there one press solves it and the next one hides it.
    function hover(on) {
      return function (e) { if (e.pointerType === 'mouse') el.classList.toggle('is-solved', on); };
    }
    el.addEventListener('pointerenter', hover(true));
    el.addEventListener('pointerleave', hover(false));
    el.addEventListener('click', function (e) {
      if (e.pointerType !== 'mouse') el.classList.toggle('is-solved');
    });
    el.addEventListener('blur', function () { el.classList.remove('is-solved'); });
  });

  if (lines.length && 'MutationObserver' in window) {
    new MutationObserver(function () { Array.prototype.forEach.call(lines, label); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  }
})();
