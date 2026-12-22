import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, EmptyState, Field, Modal, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { errorMessage } from '../../lib/format';
import { refresh } from '../../lib/queries';
import { useForm } from '../../lib/useForm';

const PROFILE = '/freelancer/profile';

const EntryModal = ({ kind, entry, onClose }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const initial = Object.fromEntries(kind.fields.map(({ name, initial: value = '' }) => [name, entry?.[name] ?? value]));
  const form = useForm(initial, async (values) => {
    await (entry ? api.put(`${kind.path}/${entry[kind.idKey]}`, values) : api.post(kind.path, values));
    await refresh(client, PROFILE);
    notify('Saved.');
    onClose();
  });
  return (
    <Modal title={`${entry ? 'Edit' : 'Add'} ${kind.name}`} onClose={onClose}>
      <form className="ui-form" onSubmit={form.submit}>
        {kind.fields.map(({ name, input }) => (
          <Field key={name} {...input} {...form.field(name)} disabled={entry && name === kind.fixedField} />
        ))}
        <div className="is-wide"><Alert>{form.error}</Alert></div>
        <div className="ui-form__actions">
          <Button variant="quiet" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={form.isSaving}>Save</Button>
        </div>
      </form>
    </Modal>
  );
};

// A list on the profile that people can add to, edit and remove from.
// `kind` describes the entries: see entryKinds.js.
const EntryList = ({ kind, entries }) => {
  const client = useQueryClient();
  const { notify, confirm } = useNotify();
  // null: closed, {}: adding, { entry }: editing
  const [editor, setEditor] = useState(null);

  const remove = async (entry) => {
    if (!(await confirm({ title: `Remove this ${kind.name}?`, message: kind.title(entry), action: 'Remove', danger: true }))) return;
    try {
      await api.delete(`${kind.path}/${entry[kind.idKey]}`);
      await refresh(client, PROFILE);
    } catch (error) {
      notify(errorMessage(error), 'bad');
    }
  };

  return (
    <Card title={kind.heading} actions={<Button size="sm" variant="outline" icon="plus-lg" onClick={() => setEditor({})}>Add</Button>}>
      {entries.length === 0 ? <EmptyState icon={kind.icon} title={`No ${kind.heading.toLowerCase()} yet`} /> : (
        <ul className="ui-list">
          {entries.map((entry) => (
            <li key={entry[kind.idKey]}>
              <div>
                <h3>{kind.title(entry)}</h3>
                {kind.lines(entry).filter(Boolean).map((line) => <p key={line}>{line}</p>)}
              </div>
              <div className="ui-item__actions">
                <Button size="sm" variant="quiet" icon="pencil" aria-label={`Edit ${kind.title(entry)}`} onClick={() => setEditor({ entry })} />
                <Button size="sm" variant="quiet" icon="trash" aria-label={`Remove ${kind.title(entry)}`} onClick={() => remove(entry)} />
              </div>
            </li>
          ))}
        </ul>
      )}
      {editor && <EntryModal kind={kind} entry={editor.entry} onClose={() => setEditor(null)} />}
    </Card>
  );
};

export default EntryList;
