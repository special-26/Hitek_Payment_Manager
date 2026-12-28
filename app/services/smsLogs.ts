export const useSmsLogs = () => {
  const supabase = useSupabaseClient()

  const getAll = async () => {
    const { data, error } = await supabase
      .from('sms_logs')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    return data
  }

  return {
    getAll,
  }
}