import { UsefulLink, UsefulLinkPayload } from '@edifice.io/client';
import { useState } from 'react';

import { useTranslation } from 'react-i18next';

import { useToast } from '../../../../hooks';

import { useUsefulLinksContainer } from './hooks/useUsefulLinksContainer';
import { LinkForm } from './LinkForm';
import { UsefulLinks } from './UsefulLinks';
import { UsefulLinksModal } from './UsefulLinksModal';

type View =
  | { name: 'closed' }
  | { name: 'manage' }
  | { name: 'add' }
  | { name: 'edit'; link: UsefulLink };

export function UsefulLinksContainer() {
  const { t } = useTranslation();
  const toast = useToast();
  const [view, setView] = useState<View>({ name: 'closed' });
  const {
    links,
    isLoading,
    canAddLink,
    createLink,
    isCreating,
    updateLink,
    isUpdating,
    deleteLink,
  } = useUsefulLinksContainer();

  const closeAll = () => setView({ name: 'closed' });
  const backToManage = () => setView({ name: 'manage' });

  const handleSubmit = async (payload: UsefulLinkPayload) => {
    try {
      if (view.name === 'edit') {
        await updateLink(view.link.id, payload);
        toast.success(t('homepage.usefulLinks.form.edit.success'));
      } else {
        await createLink(payload);
        toast.success(t('homepage.usefulLinks.form.add.success'));
      }
      backToManage();
    } catch {
      // On failure the form stays open so the user doesn't lose their input.
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteLink(id);
      toast.success(t('homepage.usefulLinks.modal.delete.success'));
    } catch {
      // On failure the mutation restores the previous links.
    }
  };

  return (
    <>
      <UsefulLinks
        links={links}
        isLoading={isLoading}
        onEditClick={() => setView({ name: 'manage' })}
      />

      <UsefulLinksModal
        isOpen={view.name === 'manage'}
        links={links}
        canAddLink={canAddLink}
        onClose={closeAll}
        onAddClick={() => setView({ name: 'add' })}
        onEditLink={(link) => setView({ name: 'edit', link })}
        onDeleteLink={handleDelete}
      />

      {(view.name === 'add' || view.name === 'edit') && (
        <LinkForm
          mode={view.name}
          link={view.name === 'edit' ? view.link : undefined}
          isSubmitting={view.name === 'edit' ? isUpdating : isCreating}
          onCancel={backToManage}
          onClose={closeAll}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}
