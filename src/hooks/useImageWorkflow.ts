import { useCallback, useEffect, useMemo } from 'react';
import type { CompressionPreset } from '../types/image';
import { useImageCompression } from './compression/useImageCompression';
import { usePdfExport } from './export/usePdfExport';
import { usePreviewModal } from './preview/usePreviewModal';
import { useImageUpload } from './upload/useImageUpload';
import { useImageSelection } from './useImageSelection';

export function useImageWorkflow() {
  const upload = useImageUpload();
  const export_ = usePdfExport();
  const compression = useImageCompression();
  const modal = usePreviewModal();
  const selection = useImageSelection();

  const { syncWithImages } = selection;
  const { uploadedImages } = upload;

  // Keep selection in sync when images are removed
  useEffect(() => {
    syncWithImages(uploadedImages);
  }, [uploadedImages, syncWithImages]);

  const {
    compressImages,
    resetCompression,
    resetCompressionState,
    changePreset,
    isPresetCached,
    originalImages,
    currentPreset,
  } = compression;
  const {
    updateImages,
    handleDrop: uploadHandleDrop,
    handleFileSelect: uploadHandleFileSelect,
    removeImage,
    clearAllImages: uploadClearAllImages,
  } = upload;
  const { exportToPDF: doExport, shareToPDF: doShare } = export_;
  const { getSelected, toggle, selectAll: selSelectAll, selectNone } = selection;

  const handleCompress = useCallback(async () => {
    const compressed = await compressImages(uploadedImages);
    updateImages(compressed);
  }, [compressImages, uploadedImages, updateImages]);

  const handlePresetChange = useCallback(
    async (preset: CompressionPreset) => {
      const originals = originalImages ?? uploadedImages;
      changePreset(preset);
      resetCompressionState();
      updateImages(originals);
      if (isPresetCached(originals, preset)) {
        const compressed = await compressImages(originals, preset);
        updateImages(compressed);
      }
    },
    [originalImages, uploadedImages, changePreset, resetCompressionState, updateImages, isPresetCached, compressImages],
  );

  const handleDrop = useCallback(
    (files: FileList) => {
      uploadHandleDrop(files);
      resetCompression();
    },
    [uploadHandleDrop, resetCompression],
  );

  const handleFileSelect = useCallback(
    (files: FileList | null) => {
      uploadHandleFileSelect(files);
      resetCompression();
    },
    [uploadHandleFileSelect, resetCompression],
  );

  const handleRemoveImage = useCallback(
    (id: string) => {
      removeImage(id);
      resetCompression();
    },
    [removeImage, resetCompression],
  );

  const clearAllImages = useCallback(() => {
    uploadClearAllImages();
    resetCompression();
  }, [uploadClearAllImages, resetCompression]);

  const selectedImages = useMemo(
    () => getSelected(uploadedImages),
    [getSelected, uploadedImages],
  );

  const selectAll = useCallback(
    () => selSelectAll(uploadedImages),
    [selSelectAll, uploadedImages],
  );

  const exportToPDF = useCallback(
    () => doExport(selectedImages, currentPreset),
    [doExport, selectedImages, currentPreset],
  );

  const shareToPDF = useCallback(
    () => doShare(selectedImages, currentPreset),
    [doShare, selectedImages, currentPreset],
  );

  const allPdfSourced = useMemo(
    () => uploadedImages.length > 0 && uploadedImages.every((img) => !!img.pdfSource),
    [uploadedImages],
  );

  const currentPresetCached = useMemo(
    () => isPresetCached(uploadedImages, currentPreset),
    [isPresetCached, uploadedImages, currentPreset],
  );

  return useMemo(() => ({
    upload: {
      images: uploadedImages,
      isDragOver: upload.isDragOver,
      isProcessing: upload.isProcessing,
      allowDuplicates: upload.allowDuplicates,
      setAllowDuplicates: upload.setAllowDuplicates,
      uploadError: upload.uploadError,
      clearUploadError: upload.clearUploadError,
      reorderImages: upload.reorderImages,
      handleDragOver: upload.handleDragOver,
      handleDragLeave: upload.handleDragLeave,
      handleDrop,
      handleFileSelect,
      handleRemoveImage,
      clearAllImages,
    },
    selection: {
      selectedIds: selection.selectedIds,
      selectedImages,
      toggle,
      selectAll,
      selectNone,
    },
    preview: {
      modal: modal.previewModal,
      open: modal.openPreviewModal,
      close: modal.closePreviewModal,
      setImage: modal.setPreviewImage,
    },
    compression: {
      isCompressing: compression.isCompressing,
      error: compression.compressionError,
      clearError: compression.clearError,
      currentPreset,
      progress: compression.compressionProgress,
      formattedStats: compression.formattedStats,
      hasSignificantSavings: compression.hasSignificantSavings,
      currentPresetCached,
      allPdfSourced,
      handleCompress,
      handlePresetChange,
    },
    export: {
      isGenerating: export_.isGenerating,
      isLoadingLibrary: export_.isLoadingLibrary,
      isSharing: export_.isSharing,
      error: export_.exportError,
      clearError: export_.clearExportError,
      shareResult: export_.shareResult,
      clearShareResult: export_.clearShareResult,
      filename: export_.filename,
      setFilename: export_.setFilename,
      previewFilename: export_.previewFilename,
      lastPdfSize: export_.lastPdfSize,
      exportToPDF,
      shareToPDF,
    },
  }), [
    uploadedImages, upload, handleDrop, handleFileSelect, handleRemoveImage, clearAllImages,
    selection.selectedIds, selectedImages, toggle, selectAll, selectNone,
    modal, compression, currentPreset, currentPresetCached, allPdfSourced, handleCompress, handlePresetChange,
    export_, exportToPDF, shareToPDF,
  ]);
}

export type WorkflowState = ReturnType<typeof useImageWorkflow>;
