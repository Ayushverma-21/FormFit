import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Download,
  ExternalLink,
  GraduationCap,
  Sliders,
} from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import { examDirectory } from '../../data/examDirectory';
import { addToast } from '../../store/uiSlice';
import { compressToTargetRange } from '../../utils/compressionUtils';
import {
  downloadBlob,
  extensionForMime,
  formatBytes,
  loadImageFromFile,
} from '../../utils/imageUtils';
import useTaskGuard from '../../hooks/useTaskGuard';
import { planExamImage, describeDimensionRange } from '../../utils/examPlan';
import { validateGeneratedOutput } from '../../utils/validationUtils';

export default function ExamToolkitPage({
  slug = 'exam-photo-resizer',
  title = 'Government Exam Photo & Document Toolkit',
  description = 'Choose an exam to find its official website. Use the latest notice for dimensions and file limits.',
  canonicalPath = '/exam-tools',
  defaultCategorySlug = '',
  defaultExamSlug = '',
}) {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const processing = useRef(false);

  const [categories, setCategories] = useState([]);
  const [exams, setExams] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [requirements, setRequirements] = useState([]);

  const [selectedCat, setSelectedCat] = useState(
    searchParams.get('category') || defaultCategorySlug
  );
  const [selectedExam, setSelectedExam] = useState(
    searchParams.get('exam') || defaultExamSlug
  );
  const [selectedNotifId, setSelectedNotifId] = useState('');
  const [selectedReqId, setSelectedReqId] = useState('');

  const [loadingExams, setLoadingExams] = useState(false);
  const [source, setSource] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [errorInfo, setErrorInfo] = useState(null);

  useEffect(() => {
    let current = true;
    examDirectory
      .getExamCategories({ page_size: 50 })
      .then((res) => { if (current) setCategories(res.data?.items || []); })
      .catch(() => { if (current) setCategories([]); });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    let current = true;
    setLoadingExams(true);
    setExams([]);
    examDirectory
      .getExams({ category: selectedCat || undefined, page_size: 100 })
      .then((res) => { if (current) setExams(res.data?.items || []); })
      .catch(() => { if (current) setExams([]); })
      .finally(() => { if (current) setLoadingExams(false); });
    return () => { current = false; };
  }, [selectedCat]);

  useEffect(() => {
    let current = true;
    setNotifications([]);
    setSelectedNotifId('');
    setRequirements([]);
    setSelectedReqId('');
    if (!selectedExam) return;

    examDirectory
      .getExamNotifications(selectedExam)
      .then((res) => {
        if (!current) return;
        const list = res.data?.data || [];
        setNotifications(list);
        if (list.length > 0) {
          setSelectedNotifId(list[0].id);
        }
      })
      .catch(() => { if (current) setNotifications([]); });
    return () => { current = false; };
  }, [selectedExam]);

  useEffect(() => {
    let current = true;
    setRequirements([]);
    setSelectedReqId('');
    if (!selectedNotifId) return;

    examDirectory
      .getNotificationRequirements(selectedNotifId)
      .then((res) => {
        if (!current) return;
        const list = res.data?.data || [];
        setRequirements(list);
        if (list.length > 0) {
          setSelectedReqId(list[0].id);
        }
      })
      .catch(() => { if (current) setRequirements([]); });
    return () => { current = false; };
  }, [selectedNotifId]);

  useEffect(() => {
    task.cancel(); setResult(null); setErrorInfo(null);
  }, [selectedCat, selectedExam, selectedNotifId, selectedReqId]);

  useEffect(() => () => source?.url && URL.revokeObjectURL(source.url), [source]);
  useEffect(() => () => result?.url && URL.revokeObjectURL(result.url), [result]);

  const activeNotif = notifications.find((n) => n.id === selectedNotifId) || null;
  const activeReq = requirements.find((r) => r.id === selectedReqId) || null;

  const handleFile = async (file) => {
    const token = task.start();
    try {
      const loaded = await loadImageFromFile(file);
      if (!task.current(token)) { URL.revokeObjectURL(loaded.url); return; }
      setSource(loaded);
      setResult(null);
      setErrorInfo(null);
    } catch (err) {
      if (task.current(token)) dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const handleProcessPreset = async () => {
    if (!source || !activeReq || processing.current) return;
    processing.current = true;
    const token = task.start();
    setIsProcessing(true);
    setErrorInfo(null);
    setResult(null);

    try {
      const plan = planExamImage(activeReq, source);
      const compressed = await compressToTargetRange({ sourceImg: source.img, ...plan });
      if (!task.current(token)) return;

      if (!compressed.achievable) {
        setErrorInfo({ reason: compressed.reason, suggestions: compressed.suggestions || [] });
        return;
      }

      const validation = validateGeneratedOutput({
        blob: compressed.blob,
        width: compressed.width,
        height: compressed.height,
        mimeType: compressed.mimeType,
        minBytes: activeReq.min_file_size_bytes,
        maxBytes: activeReq.max_file_size_bytes,
        ...plan.bounds,
        allowedFormats: plan.formatList,
      });

      if (!validation.valid) {
        setErrorInfo({ reason: validation.errors.join(' '), suggestions: [] });
        return;
      }

      setResult({
        ...compressed,
        url: URL.createObjectURL(compressed.blob),
      });
      dispatch(addToast({ type: 'success', message: 'File size, pixel dimensions and format checked. Review the remaining official requirements.' }));
    } catch (err) {
      if (!task.current(token)) return;
      setErrorInfo({ reason: err.message, suggestions: [] });
    } finally {
      processing.current = false;
      setIsProcessing(false);
    }
  };

  return (
    <ToolPageLayout
      title={title}
      description={description}
      canonicalPath={canonicalPath}
      categoryLabel="Government Exam Tools"
      categoryPath="/exam-tools"
      instructions={[
        'Select your examination category, exam name, verified notification cycle, and document type.',
        'Review the verified file size, dimensions, DPI, background, and upload method rules.',
        'Upload your photo, signature, or document to resize and compress locally.',
        'Always verify final portal instructions on the official notification URL linked below.',
      ]}
      relatedSlugs={['photo-resizer', 'signature-resizer', 'passport-photo-maker']}
    >
      <div className="space-y-6">
        {/* Preset Selector */}
        <div className="ff-card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-ff-heading">
            <GraduationCap className="h-5 w-5 text-[#2563EB] dark:text-ff-link" />
            <span>Step 1–4: Select Verified Examination Preset</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-ff-muted">1. Category</label>
              <select
                aria-label="Examination category"
                value={selectedCat}
                onChange={(e) => {
                  setSelectedCat(e.target.value);
                  setSelectedExam('');
                }}
                className="ff-input"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-ff-muted">2. Examination</label>
              <select
                aria-label="Examination"
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                disabled={loadingExams}
                className="ff-input"
              >
                <option value="">Select Exam</option>
                {exams.map((ex) => (
                  <option key={ex.id} value={ex.slug}>
                    {ex.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-ff-muted">
                3. Notification Cycle
              </label>
              <select
                aria-label="Notification cycle"
                value={selectedNotifId}
                onChange={(e) => setSelectedNotifId(e.target.value)}
                disabled={!notifications.length}
                className="ff-input"
              >
                <option value="">
                  {selectedExam
                    ? notifications.length
                      ? 'Select Cycle'
                      : 'No verified cycles published'
                    : 'Select Exam first'}
                </option>
                {notifications.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.recruitment_cycle}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-ff-muted">
                4. Document Type
              </label>
              <select
                aria-label="Document type"
                value={selectedReqId}
                onChange={(e) => setSelectedReqId(e.target.value)}
                disabled={!requirements.length}
                className="ff-input"
              >
                <option value="">
                  {selectedNotifId ? 'Select Document' : 'Select Cycle first'}
                </option>
                {requirements.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.document_type.replace(/_/g, ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedExam && notifications.length === 0 && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-ff-warning-border dark:bg-ff-warning-bg dark:text-ff-warning">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                No verified preset is published for this examination yet (unverified drafts are hidden). Use the custom{' '}
                <a href="/photo-resizer" className="font-semibold underline">
                  Photo Resizer
                </a>{' '}
                with your official notice values.{' '}
                {exams.filter(exam => exam.slug === selectedExam && exam.official_website).map(exam =>
                  <a key={exam.slug} href={exam.official_website} target="_blank" rel="noopener noreferrer" className="underline">Official website</a>
                )}
              </span>
            </div>
          )}
        </div>

        {/* Active Verified Requirement Summary */}
        {activeReq && activeNotif && (
          <div className="ff-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-ff-border">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#16A34A] dark:text-ff-success dark:bg-ff-success-bg">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified Preset
                </span>
                <span className="text-xs text-slate-500 dark:text-ff-muted">
                  Last verified:{' '}
                  {activeNotif.last_verified_at
                    ? new Date(activeNotif.last_verified_at).toLocaleDateString()
                    : 'N/A'}
                </span>
              </div>
              <a
                href={activeNotif.official_source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-ff-link hover:underline"
              >
                <span>Official Source</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {activeReq.upload_method === 'live_camera' && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-ff-warning-border dark:bg-ff-warning-bg dark:text-ff-warning"
              >
                <Camera className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-ff-warning" />
                <div>
                  <p className="font-bold">Live Camera Capture Notice</p>
                  <p className="mt-0.5 text-xs leading-relaxed">
                    This portal specifies <strong>live camera/webcam capture</strong> for this document. Pre-uploaded image files may not be accepted on the official application portal. Check the official notification carefully.
                  </p>
                </div>
              </div>
            )}

            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-ff-card/60">
                <dt className="text-xs text-slate-500 dark:text-ff-muted">File Size Range</dt>
                <dd className="mt-0.5 font-semibold">
                  {formatBytes(activeReq.min_file_size_bytes)} –{' '}
                  {formatBytes(activeReq.max_file_size_bytes)}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-ff-card/60">
                <dt className="text-xs text-slate-500 dark:text-ff-muted">Dimensions</dt>
                <dd className="mt-0.5 font-semibold">
                  <span className="block">Width: {describeDimensionRange(activeReq.min_width, activeReq.max_width, activeReq.dimension_unit)}</span>
                  <span className="block">Height: {describeDimensionRange(activeReq.min_height, activeReq.max_height, activeReq.dimension_unit)}</span>
                  {activeReq.dpi ? <span className="block">{activeReq.dpi} DPI specified</span> : null}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-ff-card/60">
                <dt className="text-xs text-slate-500 dark:text-ff-muted">Allowed Formats</dt>
                <dd className="mt-0.5 font-semibold uppercase">
                  {(activeReq.allowed_formats || []).join(', ')}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-ff-card/60">
                <dt className="text-xs text-slate-500 dark:text-ff-muted">Background</dt>
                <dd className="mt-0.5 font-semibold">
                  {activeReq.background_requirement || 'See official instructions'}
                </dd>
              </div>
            </dl>

            {activeReq.instructions && (
              <p className="mt-3 text-xs text-slate-600 dark:text-ff-muted">
                <strong>Instructions:</strong> {activeReq.instructions}
              </p>
            )}
          </div>
        )}

        <p className="rounded-xl border border-amber-300 dark:border-ff-warning-border p-4 text-sm">Checks cover file size, pixel dimensions and image format only. DPI metadata, background, identity, document content and portal acceptance are not verified. Physical dimensions are converted using the stated DPI with pixel rounding; no DPI is assumed. Image proportions are preserved; incompatible dimensions require a crop you review before processing. Review the original notification and final file.</p>

        {/* Upload & Process Workspace */}
        {activeReq && (
          <div className="space-y-4">
            {!source ? (
              <FileDropzone
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onFilesSelected={handleFile}
                title={`Upload ${activeReq.document_type.replace(/_/g, ' ')} to format for preset`}
              />
            ) : (
              <div className="ff-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm">
                    <span className="font-semibold">{source.name}</span>
                    <span className="ml-2 text-xs text-slate-500 dark:text-ff-muted">
                      {source.width}×{source.height} px • {formatBytes(source.sizeBytes)}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleProcessPreset}
                      disabled={isProcessing}
                      className="ff-btn-primary"
                    >
                      <Sliders className="h-4 w-4" />
                      <span>{isProcessing ? 'Processing...' : 'Resize & Validate for Exam'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        task.cancel();
                        setSource(null);
                        setResult(null);
                        setErrorInfo(null);
                      }}
                      className="ff-btn-secondary"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {errorInfo && (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-ff-error-border dark:bg-ff-error-bg dark:text-ff-error">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626] dark:text-ff-error" />
                      <div>
                        <p className="font-semibold">{errorInfo.reason}</p>
                        {errorInfo.suggestions?.map((s) => (
                          <p key={s} className="mt-1 text-xs">{s}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {result && (
                  <div className="grid gap-4 border-t border-slate-200 pt-4 dark:border-ff-border sm:grid-cols-2">
                    <div className="flex h-48 items-center justify-center rounded-lg bg-slate-100 dark:bg-ff-card">
                      <img src={result.url} alt="Exam preset output" className="max-h-full max-w-full object-contain" />
                    </div>
                    <div className="flex flex-col justify-between">
                      <div className="space-y-1 text-sm">
                        <p className="inline-flex items-center gap-1.5 font-semibold text-[#16A34A] dark:text-ff-success">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>File size, pixel dimensions and format checked</span>
                        </p>
                        <p className="text-xs text-slate-600 dark:text-ff-muted">
                          Actual Size: <strong>{formatBytes(result.actualBytes)}</strong>
                        </p>
                        <p className="text-xs text-slate-600 dark:text-ff-muted">
                          Actual Dimensions: <strong>{result.width} × {result.height} px</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          downloadBlob(
                            result.blob,
                            `${selectedExam}-${activeReq.document_type}.${extensionForMime(result.mimeType)}`
                          )
                        }
                        className="ff-btn-primary mt-4"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download processed file</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
}
