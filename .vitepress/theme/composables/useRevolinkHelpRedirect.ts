import { onBeforeUnmount, onMounted } from 'vue'

// Keep bookmarks to sections that moved from the setup guide to the FAQ.
export function useRevolinkHelpRedirect() {
  function openMovedSection() {
    const { hash } = window.location
    if (['#verify', '#troubleshooting', '#error-codes', '#actions'].includes(hash)) {
      window.location.replace('./revolink-qa' + hash)
    }
  }

  onMounted(() => {
    openMovedSection()
    window.addEventListener('hashchange', openMovedSection)
  })
  onBeforeUnmount(() => window.removeEventListener('hashchange', openMovedSection))
}
