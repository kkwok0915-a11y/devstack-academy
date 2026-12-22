import { useEffect, useRef } from 'react';

// The heading of a page. It takes the focus when you move to a new page, so that people who
// use a screen reader or a keyboard start at the new content. Nothing moves on the first load.
export function PageTitle({ children, className = 'text-3xl sm:text-4xl' }) {
  const ref = useRef(null);
  useEffect(() => {
    const isFirstLoad = navigator.userActivation?.hasBeenActive === false;
    if (!isFirstLoad) ref.current.focus({ preventScroll: true });
  }, []);
  return (
    <h1 ref={ref} tabIndex={-1} className={className}>
      {children}
    </h1>
  );
}

export function Page({ children, narrow = false }) {
  return (
    <div className={`mx-auto px-4 py-8 sm:px-6 sm:py-12 ${narrow ? 'max-w-3xl' : 'max-w-6xl'}`}>
      {children}
    </div>
  );
}
