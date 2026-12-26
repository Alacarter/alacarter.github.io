// Turns every .slideshow (a list of <figure><img><figcaption></figure>)
// into a one-at-a-time slideshow with prev/next buttons, a counter and
// a thumbnail strip. Without JavaScript the figures simply show stacked.
document.querySelectorAll('.slideshow').forEach(function (show) {
  var slides = Array.prototype.slice.call(show.querySelectorAll('figure'));
  if (!slides.length) return;
  var current = 0;

  var stage = document.createElement('div');
  stage.className = 'slideshow-stage';
  slides.forEach(function (s) { stage.appendChild(s); });

  var prev = document.createElement('button');
  prev.className = 'slideshow-nav slideshow-prev';
  prev.setAttribute('aria-label', 'Previous photo');
  prev.innerHTML = '&#10094;';
  var next = document.createElement('button');
  next.className = 'slideshow-nav slideshow-next';
  next.setAttribute('aria-label', 'Next photo');
  next.innerHTML = '&#10095;';
  stage.appendChild(prev);
  stage.appendChild(next);

  var counter = document.createElement('div');
  counter.className = 'slideshow-counter';

  var thumbs = document.createElement('div');
  thumbs.className = 'slideshow-thumbs';
  slides.forEach(function (s, i) {
    var t = document.createElement('img');
    t.src = s.querySelector('img').src;
    t.alt = '';
    t.loading = 'lazy';
    t.addEventListener('click', function () { go(i); });
    thumbs.appendChild(t);
  });

  show.appendChild(stage);
  show.appendChild(counter);
  show.appendChild(thumbs);
  show.classList.add('slideshow-ready');
  show.tabIndex = 0;

  function go(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, j) { s.classList.toggle('active', j === current); });
    Array.prototype.forEach.call(thumbs.children, function (t, j) {
      t.classList.toggle('active', j === current);
    });
    // Scroll only the thumbnail strip (scrollIntoView would also scroll the page).
    var t = thumbs.children[current];
    thumbs.scrollLeft = t.offsetLeft - (thumbs.clientWidth - t.offsetWidth) / 2;
    counter.textContent = (current + 1) + ' / ' + slides.length;
  }

  prev.addEventListener('click', function () { go(current - 1); });
  next.addEventListener('click', function () { go(current + 1); });
  show.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') go(current - 1);
    if (e.key === 'ArrowRight') go(current + 1);
  });

  go(0);
});
