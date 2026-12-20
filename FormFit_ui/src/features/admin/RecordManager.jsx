import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../services/api';
import { canManageRecords, canReviewRecords, recordConfigs, recordPayload, recordValues } from './recordConfig';

const recordName = row => row.name || row.recruitment_cycle || row.document_type || row.page_slug || row.slot_name || row.id;

function ReferenceSelect({ field, registration, value, disabled }) {
  const [rows, setRows] = useState([]), [page, setPage] = useState(1), [total, setTotal] = useState(1);
  const [loading, setLoading] = useState(false), [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let current = true;
    setLoading(true); setError('');
    adminApi[recordConfigs[field.source].list]({ page, page_size: 100 }).then(response => {
      if (!current) return;
      setRows(previous => page === 1 ? response.data.items : [...previous, ...response.data.items]);
      setTotal(response.data.meta.total_pages);
    }).catch(() => { if (current) setError('Could not load choices.'); }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [field.source, page, retry]);
  return <>
    <select {...registration} className="ff-input" disabled={disabled} required>
      <option value="">Select {field.label.toLowerCase()}</option>
      {value && !rows.some(row => row.id === value) && <option value={value}>{value}</option>}
      {rows.map(row => <option key={row.id} value={row.id}>{recordName(row)}{row.is_active === false ? ' (inactive)' : ''}</option>)}
    </select>
    {loading && <span role="status">Loading choices…</span>}
    {error && <span role="alert">{error} <button type="button" onClick={() => setRetry(v => v + 1)}>Retry</button></span>}
    {!loading && !error && page < total && <button type="button" className="ff-btn-secondary mt-2" onClick={() => setPage(p => p + 1)}>Load more choices</button>}
  </>;
}

export default function RecordManager({ resource, role }) {
  const config = recordConfigs[resource];
  const [rows, setRows] = useState([]), [page, setPage] = useState(1), [total, setTotal] = useState(1);
  const [search, setSearch] = useState(''), [query, setQuery] = useState(''), [status, setStatus] = useState('');
  const [revision, setRevision] = useState(0), [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false), [saving, setSaving] = useState(false);
  const [error, setError] = useState(''), [message, setMessage] = useState('');
  const lock = useRef(false), mounted = useRef(true), formHeading = useRef(null);
  const { register, handleSubmit, reset, watch } = useForm({ defaultValues: recordValues(config) });
  const canEdit = canManageRecords(role, resource), canReview = canReviewRecords(role);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    let current = true;
    setLoading(true); setError('');
    adminApi[config.list]({ page, page_size: 20, ...(config.search && { search: query || undefined }), ...(resource === 'notifications' && { status: status || undefined }) }).then(response => {
      if (!current) return;
      if (page > response.data.meta.total_pages) { setPage(response.data.meta.total_pages); return; }
      setRows(response.data.items); setTotal(response.data.meta.total_pages);
    }).catch(() => { if (current) { setRows([]); setError('Could not load records. Retry to refresh the list.'); } }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [config, resource, page, query, status, revision]);

  const mutate = async (operation, success, after) => {
    if (lock.current) return;
    lock.current = true; setSaving(true); setError(''); setMessage('');
    try {
      await operation();
      if (mounted.current) { setMessage(success); setRevision(v => v + 1); after?.(); }
    } catch (failure) {
      if (mounted.current) setError(failure.response?.data?.error?.message || 'Save failed. Check the fields and your permissions; your input has been preserved.');
    } finally { lock.current = false; if (mounted.current) setSaving(false); }
  };
  const clear = () => { setEditing(null); reset(recordValues(config)); };
  return <section className="space-y-5">
    <h1 className="text-2xl font-bold">{config.title}</h1>
    {error && <p role="alert" className="rounded-lg border border-red-300 p-3 text-red-700 dark:text-red-300">{error} <button type="button" className="underline" onClick={() => setRevision(v => v + 1)}>Retry list</button></p>}
    {message && <p role="status" className="rounded-lg border border-green-300 p-3">{message}</p>}
    {canEdit && <form className="ff-card space-y-4 p-5" onSubmit={handleSubmit(values => mutate(
      () => editing ? adminApi[config.update](editing.id, recordPayload(config, values, true)) : adminApi[config.create](recordPayload(config, values)),
      resource === 'requirements' || resource === 'notifications' ? 'Saved. Changes to requirements or source details require review before publication.' : 'Record saved.', clear,
    ))}>
      <h2 ref={formHeading} tabIndex={-1} className="text-lg font-semibold">{editing ? 'Edit record' : 'Create record'}</h2>
      {resource === 'requirements' && <p>Copy only requirements stated in the official source. Leave unspecified dimensions, DPI and background blank.</p>}
      {resource === 'ads' && <p>Slots do not load advertisements by themselves. Approval, valid publisher configuration and consent are still required.</p>}
      <fieldset disabled={saving} className="grid min-w-0 gap-4 sm:grid-cols-2">
        {config.fields.map(field => <label key={field.name} className="block min-w-0 text-sm font-medium">
          {field.label}{field.required ? ' *' : ''}
          {field.type === 'reference' ? <ReferenceSelect field={field} registration={register(field.name)} value={watch(field.name)} disabled={Boolean(editing && field.immutable)} /> : field.type === 'select' ? <select className="ff-input mt-1" {...register(field.name)} required={field.required}><option value="">Select</option>{field.values.map(value => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}</select> : field.type === 'textarea' ? <textarea className="ff-input mt-1" rows={3} {...register(field.name)} required={field.required} minLength={field.minLength} maxLength={field.maxLength} /> : <input className={field.type === 'checkbox' ? 'ml-3 h-4 w-4' : 'ff-input mt-1'} {...register(field.name)} type={field.type === 'formats' ? 'text' : field.type} required={field.required} min={field.min} max={field.max} step={field.step} minLength={field.minLength} maxLength={field.maxLength} pattern={field.pattern} />}
        </label>)}
      </fieldset>
      <div className="flex gap-3"><button className="ff-btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>{editing && <button type="button" className="ff-btn-secondary" disabled={saving} onClick={clear}>Cancel editing</button>}</div>
    </form>}
    <form className="flex flex-wrap items-end gap-3" onSubmit={event => { event.preventDefault(); setQuery(search); setPage(1); }}>
      {config.search && <label className="min-w-0 flex-1">Search<input className="ff-input" type="search" value={search} onChange={event => setSearch(event.target.value)} /></label>}
      {resource === 'notifications' && <label>Verification status<select className="ff-input" value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}><option value="">All</option>{['draft', 'verified', 'archived'].map(value => <option key={value}>{value}</option>)}</select></label>}
      {config.search && <button className="ff-btn-secondary">Search</button>}
    </form>
    {loading ? <p role="status">Loading records…</p> : <ul className="space-y-3">{rows.map(row => <li key={row.id} className="ff-card space-y-3 p-4">
      <h2 className="break-words font-semibold">{recordName(row)}</h2>
      <p className="break-all text-sm text-slate-600 dark:text-slate-300">{row.slug || row.official_source_url || row.page_location || row.meta_title || row.notification_id}</p>
      {'is_active' in row && <p>{row.is_active ? 'Active' : 'Inactive'}</p>}
      {resource === 'notifications' && <p>Review: {row.verification_status} · Publication: {row.publication_status}</p>}
      <div className="flex flex-wrap gap-3">
        {canEdit && <><button className="ff-btn-secondary" disabled={saving} onClick={() => { setEditing(row); reset(recordValues(config, row)); formHeading.current?.focus(); formHeading.current?.scrollIntoView({ block: 'nearest' }); }}>Edit</button>
          {'is_active' in row && <button className="ff-btn-secondary" disabled={saving} onClick={() => mutate(() => adminApi[config.update](row.id, { is_active: !row.is_active }), 'Active status updated.')}>{row.is_active ? 'Deactivate' : 'Activate'}</button>}
          <button className="ff-btn-secondary" disabled={saving} onClick={() => { if (window.confirm(`Delete ${recordName(row)}? Related records may also be removed. This cannot be undone.`)) mutate(() => adminApi[config.remove](row.id), 'Record deleted.', () => { if (editing?.id === row.id) clear(); }); }}>Delete</button></>}
        {resource === 'notifications' && canReview && <>
          {row.verification_status !== 'verified' && <button className="ff-btn-secondary" disabled={saving} onClick={() => mutate(() => adminApi.updateNotification(row.id, { verification_status: 'verified' }), 'Verified. Publish separately after reviewing the requirements.')}>Mark verified</button>}
          {row.verification_status === 'verified' && <button className="ff-btn-secondary" disabled={saving || (!row.is_active && row.publication_status !== 'published')} onClick={() => mutate(() => adminApi.updateNotification(row.id, { publication_status: row.publication_status === 'published' ? 'draft' : 'published' }), 'Publication updated.')}>{row.publication_status === 'published' ? 'Unpublish' : 'Publish'}</button>}
          <button className="ff-btn-secondary" disabled={saving} onClick={() => mutate(() => adminApi.updateNotification(row.id, { verification_status: 'draft', publication_status: 'draft' }), 'Returned to draft.')}>Return to draft</button>
        </>}
      </div>
    </li>)}</ul>}
    {!loading && !rows.length && !error && <p>No records match this view.</p>}
    <nav aria-label="Record pages" className="flex items-center gap-4"><button className="ff-btn-secondary" disabled={loading || page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button><span>Page {page} of {total}</span><button className="ff-btn-secondary" disabled={loading || page >= total} onClick={() => setPage(p => p + 1)}>Next</button></nav>
  </section>;
}
