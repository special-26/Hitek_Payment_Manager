
export const useAppTheme = () => {
  const preference = useCookie('hitek-theme', {
    default: () => 'system',
    sameSite: 'lax',
  })

  const setTheme = (theme) => {
    if (!['light', 'dark', 'system'].includes(theme)) {
      return
    }

    preference.value = theme
  }

  useHead(() => ({
    htmlAttrs: {
      'data-theme': preference.value === 'system'
        ? undefined
        : preference.value,
    },
  }))

  return {
    preference,
    setTheme,
  }
}
