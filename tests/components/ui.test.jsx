import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Alert, Button, DataTable, Details, Field, Modal, NotifyProvider, QueryView, RatingField, StatusBadge, useNotify } from '../../src/components/ui';

describe('Field', () => {
  it('ties the label, the hint and the error to the input', () => {
    const { rerender } = render(<Field label="Email" hint="Work address" />);
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Work address');
    rerender(<Field label="Email" error="Not valid" />);
    expect(screen.getByLabelText('Email')).toBeInvalid();
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Not valid');
  });
  it('becomes a select when it has options', () => {
    render(<Field label="Paid" options={[['hourly', 'Per hour'], 'Other']} />);
    expect(screen.getByRole('option', { name: 'Per hour' })).toHaveValue('hourly');
    expect(screen.getByRole('option', { name: 'Other' })).toHaveValue('Other');
  });
});

describe('Button', () => {
  it('cannot be pressed twice while it is working', () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Save</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('QueryView', () => {
  it('shows loading, an error with a retry, the empty state, then the content', () => {
    const refetch = vi.fn();
    const show = (query) => <QueryView query={query} empty={<p>Nothing</p>}>{(items) => <p>{items.join()}</p>}</QueryView>;
    const { rerender } = render(show({ isPending: true }));
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    rerender(show({ isError: true, error: new Error('x'), refetch }));
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(refetch).toHaveBeenCalled();
    rerender(show({ data: [] }));
    expect(screen.getByText('Nothing')).toBeInTheDocument();
    rerender(show({ data: ['a', 'b'] }));
    expect(screen.getByText('a,b')).toBeInTheDocument();
  });
});

describe('Modal', () => {
  it('has a name and closes from its button, Escape and the space around it', () => {
    const onClose = vi.fn();
    render(<Modal title="Hire" onClose={onClose}>Text</Modal>);
    const dialog = screen.getByRole('dialog', { name: 'Hire' });
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    fireEvent.click(dialog);
    fireEvent.click(screen.getByText('Text'));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});

describe('confirm', () => {
  const Asker = ({ onAnswer }) => {
    const { confirm } = useNotify();
    return <button onClick={async () => onAnswer(await confirm({ title: 'Remove it?', message: 'For good', action: 'Remove' }))}>Ask</button>;
  };
  it.each([['Remove', true], ['Cancel', false]])('answers %s with %s', async (button, expected) => {
    const onAnswer = vi.fn();
    render(<NotifyProvider><Asker onAnswer={onAnswer} /></NotifyProvider>);
    fireEvent.click(screen.getByText('Ask'));
    fireEvent.click(await screen.findByRole('button', { name: button }));
    await vi.waitFor(() => expect(onAnswer).toHaveBeenCalledWith(expected));
  });
});

describe('small pieces', () => {
  it('names statuses in words and picks a tone', () => {
    render(<StatusBadge status="no_hire" />);
    expect(screen.getByText('No hire')).toHaveClass('ui-badge--bad');
  });
  it('leaves empty details out', () => {
    render(<Details items={[['Phone', ''], ['Email', 'a@b.c']]} />);
    expect(screen.queryByText('Phone')).toBeNull();
    expect(screen.getByText('a@b.c')).toBeInTheDocument();
  });
  it('shows a dash for an empty cell', () => {
    render(<DataTable caption="People" rowKey="id" rows={[{ id: 1 }]} columns={[{ header: 'Rate', cell: () => null }]} />);
    expect(screen.getByRole('cell')).toHaveTextContent('–');
  });
  it('rates by button', () => {
    const onChange = vi.fn();
    render(<RatingField label="Overall" value={2} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: '4 out of 5' }));
    expect(onChange).toHaveBeenCalledWith(4);
  });
  it('shows no alert without a message', () => {
    const { container } = render(<Alert>{''}</Alert>);
    expect(container).toBeEmptyDOMElement();
  });
});
