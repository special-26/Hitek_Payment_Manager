export const useAuth = () => {
  const supabase = useSupabaseClient()

  const logout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      throw error
    }

    await navigateTo('/login')
  }

  return {
    logout,
  }
}