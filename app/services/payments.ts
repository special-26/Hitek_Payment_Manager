export const usePayments = () => {
  const supabase = useSupabaseClient()

  const create = async (payment: {
    service_record_id: string
    payment_date: string
    amount: number
    payment_method: 'upi' | 'cash' | 'bank_transfer' | 'cheque' | 'other'
    notes?: string | null
  }) => {
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('You must be logged in to record a payment.')
    }

    const { data, error } = await supabase
      .from('payment_transactions')
      .insert({
        ...payment,
        owner_id: user.id,
      })
      .select()
      .single()

    if (error) throw error

    return data
  }

  const getByServiceRecord = async (serviceRecordId: string) => {
    const { data, error } = await supabase
      .from('payment_transactions')
      .select('*')
      .eq('service_record_id', serviceRecordId)
      .order('payment_date', { ascending: false })

    if (error) throw error

    return data
  }

  const getAll = async () => {
    const { data, error } = await supabase
      .from('payment_transactions')
      .select(`
        *,
        service_records (
          customer_name,
          phone,
          vehicle_number
        )
      `)
      .order('payment_date', { ascending: false })

    if (error) throw error

    return data
  }

  return {
    create,
    getByServiceRecord,
    getAll
  }
}