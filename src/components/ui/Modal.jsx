import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

// Built on the browser's own dialog, which keeps focus inside and closes on Escape.
const Modal = ({ title, onClose, size = 'md', footer, children }) => {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    document.body.classList.add('ui-modal-open');
    return () => {
      dialog.close();
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('ui-modal-open');
    };
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      className={`ui-modal ui-modal--${size}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === ref.current && onClose()}
    >
      <div className="ui-modal__panel">
        <header className="ui-modal__header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </header>
        <div className="ui-modal__body">{children}</div>
        {footer && <footer className="ui-modal__footer">{footer}</footer>}
      </div>
    </dialog>,
    document.body
  );
};

export default Modal;
