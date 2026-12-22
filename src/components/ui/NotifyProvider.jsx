import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import Button from './Button';
import Modal from './Modal';

const NotifyContext = createContext(null);

// `notify(message, tone)` shows a short message. `confirm({...})` asks a
// question and resolves to true or false.
// eslint-disable-next-line react-refresh/only-export-components -- hook used with its provider
export const useNotify = () => useContext(NotifyContext);

export const NotifyProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState(null);
  const nextId = useRef(0);

  const notify = useCallback((message, tone = 'good') => {
    const id = nextId.current++;
    setMessages((list) => [...list, { id, message, tone }]);
    setTimeout(() => setMessages((list) => list.filter((item) => item.id !== id)), 5000);
  }, []);

  const confirm = useCallback((options) => new Promise((resolve) => setQuestion({ ...options, resolve })), []);
  const answer = (value) => {
    question.resolve(value);
    setQuestion(null);
  };

  const value = useMemo(() => ({ notify, confirm }), [notify, confirm]);

  return (
    <NotifyContext.Provider value={value}>
      {children}
      <div className="ui-toasts" aria-live="polite">
        {messages.map(({ id, message, tone }) => <div key={id} className={`ui-toast ui-toast--${tone}`}>{message}</div>)}
      </div>
      {question && (
        <Modal
          title={question.title}
          size="sm"
          onClose={() => answer(false)}
          footer={(
            <>
              <Button variant="quiet" onClick={() => answer(false)}>Cancel</Button>
              <Button variant={question.danger ? 'danger' : 'primary'} onClick={() => answer(true)}>{question.action}</Button>
            </>
          )}
        >
          <p className="mb-0">{question.message}</p>
        </Modal>
      )}
    </NotifyContext.Provider>
  );
};
