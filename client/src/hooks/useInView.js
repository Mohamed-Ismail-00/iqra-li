// True once the element has scrolled into view (R-02). One IntersectionObserver per element, which
// stops watching after the first time. Without the API (old browsers, tests) it is true at once.
import { useEffect, useRef, useState } from "react";

export default function useInView() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(typeof window.IntersectionObserver === "undefined");

  useEffect(() => {
    if (visible || !ref.current) return;
    const observer = new window.IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  return [ref, visible];
}
