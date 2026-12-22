import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import BottomSheet from './BottomSheet';
import ChoiceGroup, { type Choice } from './ChoiceGroup';
import api from '@/lib/axios';
import { extractFilenameFromHeader } from '@/lib/utils';
import { formatFullDate } from '@/lib/date';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';
import { useCalendar } from '@/store/calendar.store';

export type ExportDocType = 'report' | 'statement';
export type ExportDocFormat = 'pdf' | 'docx' | 'csv';
export type ExportDocLang = 'en' | 'am' | 'ti';

export interface ExportSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: ExportDocType;
  reportParams?: {
    from: string;
    to: string;
  };
  customerId?: string;
  customerName?: string;
}

function saveToPhone(blob: Blob, filename: string) {
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
}

const LANGUAGES: readonly Choice<ExportDocLang>[] = [
  { value: 'am', label: 'አማርኛ', lang: 'am' },
  { value: 'ti', label: 'ትግርኛ', lang: 'ti' },
  { value: 'en', label: 'English', lang: 'en' },
];

export default function ExportSheet({
  open,
  onOpenChange,
  type,
  reportParams,
  customerId,
  customerName,
}: ExportSheetProps) {
  const { t, i18n } = useTranslation();

  // Normalize initial language to supported subset
  const currentLang: ExportDocLang =
    i18n.language === 'am' || i18n.language === 'ti' ? i18n.language : 'en';

  const [format, setFormat] = useState<ExportDocFormat>('pdf');
  const [lang, setLang] = useState<ExportDocLang>(currentLang);
  const calendar = useCalendar();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const [failure, setFailure] = useState('');
  const isOnline = useOnlineStatus();
  const showSaved = useSaveFeedbackStore((s) => s.showSaved);

  // Feature detection for Web Share API with file support
  const canSystemShare =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function';

  const title = type === 'report' ? t('export.exportReportTitle') : t('export.statement');

  const about =
    type === 'statement'
      ? customerName
      : reportParams &&
        (reportParams.from === reportParams.to
          ? formatFullDate(reportParams.from)
          : t('reports.rangeLine', {
              from: formatFullDate(reportParams.from),
              to: formatFullDate(reportParams.to),
            }));

  const executeFetch = async (): Promise<{ blob: Blob; filename: string }> => {
    if (!isOnline) {
      throw new Error('OFFLINE');
    }

    let url: string;
    let fallbackFilename: string;

    if (type === 'report' && reportParams) {
      const { from, to } = reportParams;
      url = `/reports/export?from=${from}&to=${to}&format=${format}&lang=${lang}&calendar=${calendar}`;
      fallbackFilename = `hisab-report-${from}_to_${to}.${format}`;
    } else if (type === 'statement' && customerId) {
      url = `/debt-customers/${customerId}/statement?format=${format}&lang=${lang}&calendar=${calendar}`;
      const safeName = (customerName || 'customer').replace(/[^\w-]/g, '_');
      fallbackFilename = `statement-${safeName}.${format}`;
    } else {
      throw new Error('Invalid export configuration');
    }

    // Use a longer timeout for server-side PDF and DOCX generation (60s)
    const response = await api.get(url, {
      responseType: 'blob',
      timeout: 60000,
    });

    const disposition = response.headers['content-disposition'] as string | undefined;
    const filename = extractFilenameFromHeader(disposition, fallbackFilename);
    const blob = response.data as Blob;

    return { blob, filename };
  };

  const done = (filename: string) => {
    showSaved({ kind: 'file', title: t('export.successToast'), name: filename });
    onOpenChange(false);
  };

  const handleDownload = async () => {
    setFailure('');
    setIsDownloading(true);
    try {
      const { blob, filename } = await executeFetch();

      saveToPhone(blob, filename);

      done(filename);
    } catch (err: unknown) {
      handleExportError(err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    setFailure('');
    setIsSharing(true);
    try {
      const { blob, filename } = await executeFetch();

      // Packaging the app later (e.g. Capacitor, Tauri, or Cordova) may need a native file write or Share plugin.
      const file = new File([blob], filename, {
        type:
          format === 'pdf'
            ? 'application/pdf'
            : format === 'docx'
              ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
              : 'text/csv',
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: filename,
        });
        onOpenChange(false);
      } else {
        // Fallback to standard download if system cannot share files
        saveToPhone(blob, filename);
        done(filename);
      }
    } catch (err: unknown) {
      if ((err as Error)?.name === 'AbortError') {
        // User cancelled share modal, don't show error
        return;
      }
      handleExportError(err);
    } finally {
      setIsSharing(false);
    }
  };

  const handleExportError = (err: unknown) => {
    const errorObj = err as {
      message?: string;
      code?: string;
      name?: string;
      response?: {
        status?: number;
        headers?: Record<string, string>;
        data?: { requestId?: string };
      };
    };

    if (errorObj?.message === 'OFFLINE' || !navigator.onLine) {
      setFailure(t('export.offlineError'));
      return;
    }

    if (errorObj?.code === 'ECONNABORTED' || errorObj?.response?.status === 408) {
      setFailure(t('export.timeoutError'));
      return;
    }

    const requestId =
      errorObj?.response?.headers?.['x-request-id'] || errorObj?.response?.data?.requestId;

    const baseMsg = t('export.serverError');
    setFailure(requestId ? `${baseMsg} (${t('errors.reference')}: ${requestId})` : baseMsg);
  };

  const isLoading = isDownloading || isSharing;

  const formats: Choice<ExportDocFormat>[] = [
    { value: 'pdf', label: 'PDF', hint: t('export.pdfFormat') },
    { value: 'docx', label: 'Word', hint: t('export.docxFormat') },
    ...(type === 'report'
      ? [{ value: 'csv' as const, label: 'Excel (CSV)', hint: t('export.csvFormat') }]
      : []),
  ];

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={title} description={about}>
      <div className="space-y-5">
        <div>
          <ChoiceGroup
            layout="stack"
            label={t('export.format')}
            choices={formats}
            value={format}
            onChange={setFormat}
          />
          {format === 'docx' && (
            <p className="mt-2 text-xs text-muted-foreground">{t('export.wordNotice')}</p>
          )}
        </div>

        <ChoiceGroup
          label={t('export.language')}
          choices={LANGUAGES}
          value={lang}
          onChange={setLang}
        />

        {(!isOnline || failure) && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {isOnline ? failure : t('export.offlineError')}
          </p>
        )}

        <div className="grid gap-3">
          <Button
            type="button"
            size="lg"
            loading={isDownloading}
            disabled={isLoading || !isOnline}
            onClick={handleDownload}
          >
            {!isDownloading && <Download aria-hidden="true" />}
            {t(isDownloading ? 'export.downloading' : 'export.download')}
          </Button>
          {canSystemShare && (
            <Button
              type="button"
              variant="outline"
              loading={isSharing}
              disabled={isLoading || !isOnline}
              onClick={handleShare}
            >
              {!isSharing && <Share2 aria-hidden="true" />}
              {t(isSharing ? 'export.sharing' : 'export.share')}
            </Button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
