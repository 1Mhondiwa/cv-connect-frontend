import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, EmptyState, QueryView, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { pdfProblem, toFormData } from '../../lib/files';
import { errorMessage } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';
import ContractCard from './ContractCard';

const CONTRACTS = '/freelancer/hiring/history';

const SignedUpload = ({ contract }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const [isUploading, setIsUploading] = useState(false);

  const upload = async (event) => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    const problem = pdfProblem(file);
    if (problem) {
      notify(problem, 'bad');
      return;
    }
    setIsUploading(true);
    try {
      await api.post(`/freelancer/contract/${contract.hire_id}/upload-signed`, toFormData({ signed_contract: file }));
      await refresh(client, CONTRACTS);
      notify('Your signed contract was sent.');
    } catch (error) {
      notify(errorMessage(error, 'The contract was not uploaded. Please try again.'), 'bad');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <label className="ui-button ui-button--primary ui-button--sm ui-file">
      <i className="bi bi-upload" aria-hidden="true" />
      {isUploading ? 'Uploading…' : contract.signed_contract_pdf_path ? 'Replace signed copy' : 'Upload signed copy'}
      <input type="file" accept="application/pdf" disabled={isUploading} onChange={upload} />
    </label>
  );
};

// A freelancer's contracts
const MyContracts = () => (
  <Card>
    <QueryView
      query={useApi(CONTRACTS)}
      select={(data) => data.hiring_history}
      empty={<EmptyState icon="file-earmark-text" title="No contracts yet">A complete profile helps companies choose you.</EmptyState>}
    >
      {(contracts) => (
        <div className="ui-grid">
          {contracts.map((contract) => (
            <ContractCard key={contract.hire_id} contract={contract} person={{ name: contract.company_name || contract.company_contact, email: contract.company_email }}>
              <SignedUpload contract={contract} />
            </ContractCard>
          ))}
        </div>
      )}
    </QueryView>
  </Card>
);

export default MyContracts;
