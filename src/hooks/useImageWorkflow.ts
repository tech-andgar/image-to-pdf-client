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

  // ── Destructure every field used in the return so useMemo deps are
  //    primitive values or stable function refs, not whole sub-hook objects.
  const {
    uploadedImages,
    isDragOver,
    isProcessing,
    allowDuplicates,
    setAllowDuplicates,
    uploadError,
    clearUploadError,
    reorderImages,
    handleDragOver,
    handleDragLeave,
    handleDrop: uploadHandleDrop,
    handleFileSelect: uploadHandleFileSelect,
    removeImage,
    clearAllImages: uploadClearAllImages,
    updateImages,
  } = upload;

  const {
    compressImages,
    resetCompression,
    resetCompressionState,
    changePreset,
    isPresetCached,
    originalImages,
    currentPreset,
    isCompressing,
    compressionError,
    clearError: clearCompressionError,
    compressionProgress,
    formattedStats,
    hasSignificantSavings,
  } = compression;

  const { previewModal, openPreviewModal, closePreviewModal, setPreviewImage } =
    modal;
  const { isOpen: modalIsOpen, currentIndex: modalCurrentIndex } = previewModal;

  const {
    isGenerating,
    isSharing,
    isLoadingLibrary,
    exportError,
    clearExportError,
    shareResult,
    clearShareResult,
    filename,
    setFilename,
    previewFilename,
    lastPdfSize,
    exportToPDF: doExport,
    shareToPDF: doShare,
  } = export_;

  const {
    syncWithImages,
    getSelected,
    toggle,
    selectAll: selSelectAll,
    selectNone,
    selectedIds,
  } = selection;

  // Keep selection in sync when images are removed
  useEffect(() => {
    syncWithImages(uploadedImages);
  }, [uploadedImages, syncWithImages]);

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
    [
      originalImages,
      uploadedImages,
      changePreset,
      resetCompressionState,
      updateImages,
      isPresetCached,
      compressImages,
    ],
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
    () =>
      uploadedImages.length > 0 &&
      uploadedImages.every((img) => !!img.pdfSource),
    [uploadedImages],
  );

  const currentPresetCached = useMemo(
    () => isPresetCached(uploadedImages, currentPreset),
    [isPresetCached, uploadedImages, currentPreset],
  );

  // Stable modal object: only rebuild when modal state primitives change
  const previewModalStable = useMemo(
    () => ({ isOpen: modalIsOpen, currentIndex: modalCurrentIndex }),
    [modalIsOpen, modalCurrentIndex],
  );

  // Each slice is memoized independently — only the changed slice gets a new
  // object reference, so only the matching context fires, and only its
  // consumers re-render.
  const uploadSlice = useMemo(
    () => ({
      images: uploadedImages,
      isDragOver,
      isProcessing,
      allowDuplicates,
      setAllowDuplicates,
      uploadError,
      clearUploadError,
      reorderImages,
      handleDragOver,
      handleDragLeave,
      handleDrop,
      handleFileSelect,
      handleRemoveImage,
      clearAllImages,
    }),
    [
      uploadedImages,
      isDragOver,
      isProcessing,
      allowDuplicates,
      setAllowDuplicates,
      uploadError,
      clearUploadError,
      reorderImages,
      handleDragOver,
      handleDragLeave,
      handleDrop,
      handleFileSelect,
      handleRemoveImage,
      clearAllImages,
    ],
  );

  const selectionSlice = useMemo(
    () => ({ selectedIds, selectedImages, toggle, selectAll, selectNone }),
    [selectedIds, selectedImages, toggle, selectAll, selectNone],
  );

  const previewSlice = useMemo(
    () => ({
      modal: previewModalStable,
      open: openPreviewModal,
      close: closePreviewModal,
      setImage: setPreviewImage,
    }),
    [previewModalStable, openPreviewModal, closePreviewModal, setPreviewImage],
  );

  const compressionSlice = useMemo(
    () => ({
      isCompressing,
      error: compressionError,
      clearError: clearCompressionError,
      currentPreset,
      progress: compressionProgress,
      formattedStats,
      hasSignificantSavings,
      currentPresetCached,
      allPdfSourced,
      handleCompress,
      handlePresetChange,
    }),
    [
      isCompressing,
      compressionError,
      clearCompressionError,
      currentPreset,
      compressionProgress,
      formattedStats,
      hasSignificantSavings,
      currentPresetCached,
      allPdfSourced,
      handleCompress,
      handlePresetChange,
    ],
  );

  const exportSlice = useMemo(
    () => ({
      isGenerating,
      isLoadingLibrary,
      isSharing,
      error: exportError,
      clearError: clearExportError,
      shareResult,
      clearShareResult,
      filename,
      setFilename,
      previewFilename,
      lastPdfSize,
      exportToPDF,
      shareToPDF,
    }),
    [
      isGenerating,
      isLoadingLibrary,
      isSharing,
      exportError,
      clearExportError,
      shareResult,
      clearShareResult,
      filename,
      setFilename,
      previewFilename,
      lastPdfSize,
      exportToPDF,
      shareToPDF,
    ],
  );

  return {
    upload: uploadSlice,
    selection: selectionSlice,
    preview: previewSlice,
    compression: compressionSlice,
    export: exportSlice,
  };
}

export type WorkflowState = ReturnType<typeof useImageWorkflow>;
