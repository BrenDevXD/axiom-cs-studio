import type React from 'react';

/**
 * WAI-ARIA Authoring Practices Guide (APG) keyboard navigation for horizontal
 * tablists. Supports ArrowRight, ArrowLeft, Home, and End with wrap-around,
 * moving both selection and DOM focus to the newly active tab.
 */
export function handleTabListKeyDown<T extends string>(
  event: React.KeyboardEvent<HTMLElement>,
  items: readonly T[],
  currentValue: T,
  onSelect: (nextValue: T) => void
): void {
  if (items.length === 0) return;

  const currentIndex = items.indexOf(currentValue);
  if (currentIndex === -1) return;

  let nextIndex: number | null = null;

  switch (event.key) {
    case 'ArrowRight':
      nextIndex = (currentIndex + 1) % items.length;
      break;
    case 'ArrowLeft':
      nextIndex = (currentIndex - 1 + items.length) % items.length;
      break;
    case 'Home':
      nextIndex = 0;
      break;
    case 'End':
      nextIndex = items.length - 1;
      break;
    default:
      return;
  }

  event.preventDefault();
  const nextValue = items[nextIndex];
  onSelect(nextValue);

  const tablist = event.currentTarget.closest('[role="tablist"]');
  if (tablist) {
    const tabs = tablist.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs[nextIndex]?.focus();
  }
}
