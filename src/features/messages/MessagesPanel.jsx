import { useEffect, useRef, useState } from 'react';
import { Avatar, Button, Card, EmptyState, QueryView, useNotify } from '../../components/ui';
import { errorMessage, formatDateTime, formatDay } from '../../lib/format';
import './Messages.css';

const nameOf = (conversation) => conversation?.freelancer_name || conversation?.associate_name || 'Conversation';
// A freelancer also sees which company the person writes for.
const titleOf = (conversation) => [nameOf(conversation), conversation?.associate_company].filter(Boolean).join(', ');

const ConversationList = ({ items, selected, onOpen }) => (
  <ul className="chat__list">
    {items.map((item) => (
      <li key={item.conversation_id}>
        <button type="button" className="chat__person" aria-current={item.conversation_id === selected} onClick={() => onOpen(item.conversation_id)}>
          <Avatar name={nameOf(item)} />
          <span className="chat__summary">
            <strong>{nameOf(item)}</strong>
            <small>{item.last_message || 'No messages yet'}</small>
          </span>
          {Number(item.unread_count) > 0
            ? <span className="chat__unread" aria-label={`${item.unread_count} unread`}>{item.unread_count}</span>
            : <small>{item.last_message_time && formatDay(item.last_message_time)}</small>}
        </button>
      </li>
    ))}
  </ul>
);

const Bubble = ({ message, isMine, onDelete }) => (
  <article className={`chat__bubble ${isMine ? 'chat__bubble--mine' : ''}`}>
    <p>{message.content}</p>
    <footer>
      <time dateTime={message.sent_at}>{formatDateTime(message.sent_at)}</time>
      {isMine && <button type="button" aria-label="Delete message" onClick={onDelete}><i className="bi bi-trash" aria-hidden="true" /></button>}
    </footer>
  </article>
);

const MessageForm = ({ onSend, onTyping }) => {
  const { notify } = useNotify();
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || isSending) return;
    setIsSending(true);
    try {
      await onSend(content);
      setDraft('');
    } catch (error) {
      notify(errorMessage(error, 'Your message was not sent. Please try again.'), 'bad');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form className="chat__form" onSubmit={submit}>
      <input
        className="form-control"
        aria-label="Message"
        placeholder="Write a message"
        maxLength={5000}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          onTyping();
        }}
      />
      <Button type="submit" icon="send" loading={isSending} disabled={!draft.trim()}>Send</Button>
    </form>
  );
};

// `chat` is the value of useMessages, which the dashboard owns so that the
// unread count stays current on every screen.
const MessagesPanel = ({ chat, userId }) => {
  const { notify, confirm } = useNotify();
  const logRef = useRef(null);
  const { conversations, messages, selected, isTyping } = chat;
  const conversation = conversations.data?.conversations.find((item) => item.conversation_id === selected);
  const count = messages.data?.messages.length;

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [selected, count, isTyping]);

  const remove = async (messageId) => {
    const agreed = await confirm({ title: 'Delete this message?', message: 'It disappears for both of you.', action: 'Delete', danger: true });
    if (!agreed) return;
    try {
      await chat.remove(messageId);
    } catch (error) {
      notify(errorMessage(error, 'The message was not deleted. Please try again.'), 'bad');
    }
  };

  return (
    <div className={`chat ${selected === null ? '' : 'chat--open'}`}>
      <Card title="Conversations">
        <QueryView
          query={conversations}
          select={(data) => data.conversations}
          empty={<EmptyState icon="chat-dots" title="No conversations yet">They appear here once a company and a freelancer start talking.</EmptyState>}
        >
          {(items) => <ConversationList items={items} selected={selected} onOpen={chat.open} />}
        </QueryView>
      </Card>

      <Card
        title={selected === null ? 'Messages' : titleOf(conversation)}
        actions={selected !== null && <Button className="chat__back" size="sm" variant="quiet" icon="arrow-left" onClick={() => chat.open(null)}>All conversations</Button>}
      >
        {selected === null ? (
          <EmptyState icon="chat-left-text" title="Choose a conversation" />
        ) : (
          <>
            <QueryView query={messages} select={(data) => data.messages}>
              {(items) => (
                <div ref={logRef} className="chat__log" role="log" aria-label={`Messages with ${nameOf(conversation)}`} tabIndex={0}>
                  {items.map((message) => (
                    <Bubble key={message.message_id} message={message} isMine={message.sender_id === userId} onDelete={() => remove(message.message_id)} />
                  ))}
                  {isTyping && <p className="chat__typing" role="status">{nameOf(conversation)} is typing…</p>}
                </div>
              )}
            </QueryView>
            <MessageForm key={selected} onSend={chat.send} onTyping={chat.notifyTyping} />
          </>
        )}
      </Card>
    </div>
  );
};

export default MessagesPanel;
