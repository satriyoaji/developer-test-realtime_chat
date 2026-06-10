import { ref, watch, nextTick } from 'vue';

export function useAutoScroll(dependency: unknown) {
  const containerRef = ref<HTMLElement | null>(null);

  function scrollToBottom() {
    const el = containerRef.value;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: 'smooth',
    });
  }

  watch(dependency, scrollToBottom, { flush: 'post' });

  return { containerRef, scrollToBottom };
}
