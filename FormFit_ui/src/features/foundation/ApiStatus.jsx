import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Button, StatusMessage } from '../../components/common/FoundationUI';

export default function ApiStatus() {
  const { t } = useTranslation('foundation');
  const [status, setStatus] = useState('checking');
  const pending = useRef(null);
  const check = useCallback(async () => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setStatus('checking');
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/health`, { timeout: 6000, signal: controller.signal, validateStatus: code => code === 200 || code === 503 });
      if (!controller.signal.aborted) setStatus(response.data.database === 'healthy' ? 'connected' : 'degraded');
    } catch {
      if (!controller.signal.aborted) setStatus('offline');
    }
  }, []);
  useEffect(() => { check(); return () => pending.current?.abort(); }, [check]);
  return <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700"><div><h3 className="mb-1 text-sm font-semibold">{t('apiTitle')}</h3><StatusMessage>{t(status)}</StatusMessage></div><Button secondary disabled={status === 'checking'} onClick={check}>{t('retry')}</Button></div>;
}
