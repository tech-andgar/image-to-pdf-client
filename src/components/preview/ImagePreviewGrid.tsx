import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  rectIntersection,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { rectSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import { memo, useCallback, useLayoutEffect, useRef } from 'react';
import type { ImageFile } from '../../types/image';
import { SortableImageItem } from './SortableImageItem';

const POINTER_SENSOR_OPTIONS = { activationConstraint: { distance: 5 } };
const TOUCH_SENSOR_OPTIONS = {
  activationConstraint: { delay: 150, tolerance: 8 },
};

interface ImagePreviewGridProps {
  readonly uploadedImages: ImageFile[];
  readonly selectedIds: Set<string>;
  readonly onToggleSelect: (id: string) => void;
  readonly onRemoveImage: (imageId: string) => void;
  readonly onReorderImages: (oldIndex: number, newIndex: number) => void;
  readonly onPreviewImage: (imageIndex: number) => void;
}

export const ImagePreviewGrid = memo(function ImagePreviewGrid({
  uploadedImages,
  selectedIds,
  onToggleSelect,
  onRemoveImage,
  onReorderImages,
  onPreviewImage,
}: ImagePreviewGridProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, POINTER_SENSOR_OPTIONS),
    useSensor(TouchSensor, TOUCH_SENSOR_OPTIONS),
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;
      const activeId = active.id as string;
      const overId = over.id as string;
      if (activeId !== overId) {
        const oldIndex = uploadedImages.findIndex((img) => img.id === activeId);
        const newIndex = uploadedImages.findIndex((img) => img.id === overId);
        if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
          onReorderImages(oldIndex, newIndex);
        }
      }
    },
    [uploadedImages, onReorderImages],
  );

  // Keep a ref to the latest images array so handlePreviewById can read the
  // current index without taking uploadedImages as a dependency — this keeps
  // the callback identity stable across image removals, preserving memo()
  // bailout on every surviving SortableImageItem.
  const uploadedImagesRef = useRef(uploadedImages);
  useLayoutEffect(() => {
    uploadedImagesRef.current = uploadedImages;
  });

  const handlePreviewById = useCallback(
    (imageId: string) => {
      const idx = uploadedImagesRef.current.findIndex(
        (img) => img.id === imageId,
      );
      if (idx !== -1) onPreviewImage(idx);
    },
    [onPreviewImage],
  );

  if (uploadedImages.length === 0) return null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={rectIntersection}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={uploadedImages.map((img) => img.id)}
        strategy={rectSortingStrategy}
      >
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 relative">
          {uploadedImages.map((image) => (
            <SortableImageItem
              key={image.id}
              image={image}
              isSelected={selectedIds.has(image.id)}
              onToggleSelect={onToggleSelect}
              onRemoveImage={onRemoveImage}
              onPreviewImage={handlePreviewById}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
});
