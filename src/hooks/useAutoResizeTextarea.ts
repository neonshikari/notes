import { useEffect, RefObject } from 'react';

/**
 * Hook that auto-adjusts the height of a textarea element to fit its content smoothly.
 */
export function useAutoResizeTextarea(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
  value: string,
  minHeight: number = 420
) {
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Reset height temporarily to correctly compute scrollHeight
    textarea.style.height = 'auto';
    const newHeight = Math.max(textarea.scrollHeight, minHeight);
    textarea.style.height = `${newHeight}px`;
  }, [textareaRef, value, minHeight]);
}
