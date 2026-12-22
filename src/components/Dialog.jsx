import { useEffect, useRef } from 'react';

// A pop-up built on the browser's own <dialog>, which handles focus and the Escape key.
// Show it by rendering it, and remove it in onClose.
export default function Dialog({ title, onClose, children, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose(); // a click on the backdrop
      }}
      className={`m-auto w-[min(34rem,calc(100vw-2rem))] rounded-lg bg-ground p-0 text-ink ${className}`}
    >
      <div className="p-5 sm:p-6">{children}</div>
    </dialog>
  );
}
