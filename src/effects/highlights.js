/* TESTIMONIALS: the marker runs over the key words of a quote once they are well on the screen. */
export function highlights(box, signal) {
  const watch = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries)
        if (isIntersecting) {
          target.classList.add('drawn');
          watch.unobserve(target);
        }
    },
    { rootMargin: '0px 0px -28% 0px' },
  );
  for (const mark of box.querySelectorAll('mark')) watch.observe(mark);
  signal.addEventListener('abort', () => watch.disconnect());
}
