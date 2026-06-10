import { ref, watch, type WatchSource } from 'vue';

export function useAutoScroll(...sources: WatchSource[]): { containerRef: ReturnType<typeof ref<HTMLElement | null>> } {
  const containerRef = ref<HTMLElement | null>(null);

  function scrollToBottom() {
    const el = containerRef.value;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: 'smooth',
    });
  }

  watch(sources, scrollToBottom, { flush: 'post' });

  return { containerRef, scrollToBottom };
}
