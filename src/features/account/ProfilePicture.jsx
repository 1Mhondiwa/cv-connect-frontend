import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Avatar, Button, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { toFormData } from '../../lib/files';
import { errorMessage } from '../../lib/format';
import { refresh } from '../../lib/queries';

// Shows, changes and removes a picture. `role` is the API path of its owner.
const ProfilePicture = ({ role, name, src }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const [isSaving, setIsSaving] = useState(false);

  const save = async (request) => {
    setIsSaving(true);
    try {
      await request();
      await refresh(client, `/${role}/profile`);
    } catch (error) {
      notify(errorMessage(error), 'bad');
    } finally {
      setIsSaving(false);
    }
  };
  const upload = (event) => {
    const [image] = event.target.files;
    event.target.value = '';
    if (image) save(() => api.post(`/${role}/profile-image`, toFormData({ image })));
  };

  return (
    <div className="ui-person">
      <Avatar name={name} src={src} size={80} />
      <div className="ui-item__actions">
        <label className="ui-button ui-button--outline ui-button--sm ui-file">
          <i className="bi bi-camera" aria-hidden="true" />{isSaving ? 'Saving…' : src ? 'Change picture' : 'Add picture'}
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={isSaving} onChange={upload} />
        </label>
        {src && <Button size="sm" variant="quiet" disabled={isSaving} onClick={() => save(() => api.delete(`/${role}/profile-image`))}>Remove</Button>}
      </div>
    </div>
  );
};

export default ProfilePicture;
