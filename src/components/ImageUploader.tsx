import { AlertCircle, CheckSquare, Square, Trash2, X } from 'lucide-react';
import { lazy, memo, Suspense, useCallback } from 'react';
import {
  usePreview,
  useSelection,
  useUpload,
  WorkflowProvider,
} from '../context/WorkflowContext';

const ImagePreviewModal = lazy(() =>
  import('./preview/ImagePreviewModal').then((m) => ({
    default: m.ImagePreviewModal,
  })),
);

const CompressionControls = lazy(() =>
  import('./compression/CompressionControls').then((m) => ({
    default: m.CompressionControls,
  })),
);
const ExportSection = lazy(() =>
  import('./export/ExportSection').then((m) => ({ default: m.ExportSection })),
);

const ImagePreviewGrid = lazy(() =>
  import('./preview/ImagePreviewGrid').then((m) => ({
    default: m.ImagePreviewGrid,
  })),
);

import { UploadArea } from './upload/UploadArea';

const UploadErrorBanner = memo(function UploadErrorBanner() {
  const upload = useUpload();
  const { uploadError, clearUploadError } = upload;
  if (!uploadError) return null;
  return (
    <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="flex-1">{uploadError}</span>
      <button
        type="button"
        onClick={clearUploadError}
        className="opacity-60 hover:opacity-100"
        aria-label="Cerrar"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
});

const AllowDuplicatesToggle = memo(function AllowDuplicatesToggle() {
  const upload = useUpload();
  const { allowDuplicates, setAllowDuplicates } = upload;
  return (
    <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
      <input
        type="checkbox"
        checked={allowDuplicates}
        onChange={(e) => setAllowDuplicates(e.target.checked)}
        className="rounded border-border focus:ring-2 focus:ring-ring focus:ring-offset-2"
      />
      Permitir duplicadas
    </label>
  );
});

const ImageUploaderContent = memo(function ImageUploaderContent() {
  const upload = useUpload();
  const preview = usePreview();
  const selection = useSelection();
  const {
    images,
    isDragOver,
    isProcessing,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileSelect,
    reorderImages,
    handleRemoveImage,
    clearAllImages,
  } = upload;
  const {
    modal: previewModal,
    open: openPreviewModal,
    close: closePreviewModal,
    setImage: setPreviewImage,
  } = preview;
  const { selectedIds, toggle, selectAll, selectNone } = selection;

  const hasImages = images.length > 0;
  const selectedCount = selectedIds.size;
  const allSelected = selectedCount === images.length && images.length > 0;

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => handleDrop(e.dataTransfer.files),
    [handleDrop],
  );
  const onFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) =>
      handleFileSelect(e.target.files),
    [handleFileSelect],
  );

  return (
    <div className="w-full space-y-4">
      <UploadArea
        isDragOver={isDragOver}
        isProcessing={isProcessing}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={onDrop}
        onFileSelect={onFileSelect}
      />

      <UploadErrorBanner />

      <div className="flex items-center justify-between">
        <AllowDuplicatesToggle />
        {hasImages && (
          <button
            type="button"
            onClick={clearAllImages}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Limpiar todo
          </button>
        )}
      </div>

      {hasImages && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <button
            type="button"
            onClick={allSelected ? selectNone : selectAll}
            className="flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            {allSelected ? (
              <CheckSquare className="h-3.5 w-3.5" />
            ) : (
              <Square className="h-3.5 w-3.5" />
            )}
            {allSelected ? 'Deseleccionar todo' : 'Seleccionar todo'}
          </button>
          {selectedCount > 0 && (
            <span className="text-primary font-medium">
              {selectedCount} de {images.length} seleccionadas → exportar
            </span>
          )}
        </div>
      )}

      {hasImages && (
        <Suspense fallback={null}>
          <ImagePreviewGrid
            uploadedImages={images}
            selectedIds={selectedIds}
            onToggleSelect={toggle}
            onRemoveImage={handleRemoveImage}
            onReorderImages={reorderImages}
            onPreviewImage={openPreviewModal}
          />
        </Suspense>
      )}

      {hasImages && (
        <Suspense fallback={null}>
          <CompressionControls />
        </Suspense>
      )}

      {hasImages && (
        <Suspense fallback={null}>
          <ExportSection />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <ImagePreviewModal
          images={images}
          currentIndex={previewModal.currentIndex}
          isOpen={previewModal.isOpen}
          onClose={closePreviewModal}
          onImageSelect={setPreviewImage}
        />
      </Suspense>
    </div>
  );
});

export function ImageUploader() {
  return (
    <WorkflowProvider>
      <ImageUploaderContent />
    </WorkflowProvider>
  );
}
