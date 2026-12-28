import { createContext, type ReactNode, useContext } from 'react';
import type { WorkflowState } from '../hooks/useImageWorkflow';
import { useImageWorkflow } from '../hooks/useImageWorkflow';

// Five independent slice contexts so consumers only re-render when their
// specific slice changes, not when any part of the workflow state updates.
const UploadContext = createContext<WorkflowState['upload'] | undefined>(
  undefined,
);
const SelectionContext = createContext<WorkflowState['selection'] | undefined>(
  undefined,
);
const PreviewContext = createContext<WorkflowState['preview'] | undefined>(
  undefined,
);
const CompressionContext = createContext<
  WorkflowState['compression'] | undefined
>(undefined);
const ExportContext = createContext<WorkflowState['export'] | undefined>(
  undefined,
);

interface WorkflowProviderProps {
  readonly children: ReactNode;
}

export function WorkflowProvider({ children }: WorkflowProviderProps) {
  const {
    upload,
    selection,
    preview,
    compression,
    export: exp,
  } = useImageWorkflow();
  return (
    <UploadContext value={upload}>
      <SelectionContext value={selection}>
        <PreviewContext value={preview}>
          <CompressionContext value={compression}>
            <ExportContext value={exp}>{children}</ExportContext>
          </CompressionContext>
        </PreviewContext>
      </SelectionContext>
    </UploadContext>
  );
}

function useSlice<T>(ctx: React.Context<T | undefined>, name: string): T {
  const value = useContext(ctx);
  if (value === undefined) {
    throw new Error(`use${name} must be used within a WorkflowProvider.`);
  }
  return value;
}

export const useUpload = () => useSlice(UploadContext, 'Upload');
export const useSelection = () => useSlice(SelectionContext, 'Selection');
export const usePreview = () => useSlice(PreviewContext, 'Preview');
export const useCompression = () => useSlice(CompressionContext, 'Compression');
export const useExport = () => useSlice(ExportContext, 'Export');

/** @deprecated Use the specific slice hooks (useUpload, useSelection, etc.) */
export function useWorkflow() {
  return {
    upload: useUpload(),
    selection: useSelection(),
    preview: usePreview(),
    compression: useCompression(),
    export: useExport(),
  };
}
