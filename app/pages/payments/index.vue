<script setup>
  const searchQuery = ref('')
  const methodFilter = ref('all')
  const dateFrom = ref('')
  const dateTo = ref('')

  const { getAll } = usePayments()

  const payments = ref([])
  const loading = ref(true)
  const errorMessage = ref('')

  const loadPayments = async () => {
    loading.value = true
    errorMessage.value = ''

    try {
      payments.value = await getAll()
    } catch (error) {
      console.error(error)
      errorMessage.value = error.message || 'Unable to load payments.'
    } finally {
      loading.value = false
    }
  }

  onMounted(loadPayments)

  const filteredPayments = computed(() => {
    return payments.value.filter(payment => {
      const customer = payment.service_records?.customer_name?.toLowerCase() || ''
      const vehicle = payment.service_records?.vehicle_number?.toLowerCase() || ''
      const query = searchQuery.value.toLowerCase().trim()

      const matchesSearch =
        !query ||
        customer.includes(query) ||
        vehicle.includes(query)

      const matchesMethod =
        methodFilter.value === 'all' ||
        payment.payment_method === methodFilter.value

      const matchesDateFrom =
        !dateFrom.value ||
        payment.payment_date >= dateFrom.value

      const matchesDateTo =
        !dateTo.value ||
        payment.payment_date <= dateTo.value

      return (
        matchesSearch &&
        matchesMethod &&
        matchesDateFrom &&
        matchesDateTo
      )
    })
  })

  const totalCollected = computed(() => {
    return payments.value.reduce(
      (total, payment) => total + Number(payment.amount),
      0
    )
  })

  const today = new Date().toISOString().slice(0, 10)

  const collectedToday = computed(() => {
    return payments.value
      .filter(payment => payment.payment_date === today)
      .reduce((total, payment) => total + Number(payment.amount), 0)
  })
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold">Payments</h1>
      <p class="text-base-content/60">
        Track all payments received from customers.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <div class="card border border-base-300 bg-base-100 shadow-sm">
        <div class="card-body">
          <p class="text-sm text-base-content/60">Total Collected</p>
          <p class="text-2xl font-bold">
            ₹{{ totalCollected.toLocaleString('en-IN', { minimumFractionDigits: 2 }) }}
          </p>
        </div>
      </div>

      <div class="card border border-base-300 bg-base-100 shadow-sm">
        <div class="card-body">
          <p class="text-sm text-base-content/60">Transactions</p>
          <p class="text-2xl font-bold">{{ payments.length }}</p>
        </div>
      </div>

      <div class="card border border-base-300 bg-base-100 shadow-sm">
        <div class="card-body">
          <p class="text-sm text-base-content/60">Collected Today</p>
          <p class="text-2xl font-bold">
            ₹{{ collectedToday.toLocaleString('en-IN', { minimumFractionDigits: 2 }) }}
          </p>
        </div>
      </div>
    </div>

    <div class="card border border-base-300 bg-base-100 shadow-sm">
      <div class="card-body gap-4">
        <div>
          <h2 class="card-title">Payment Transactions</h2>
          <p class="text-sm text-base-content/60">
            Search and filter payment history.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <input
            v-model="searchQuery"
            placeholder="Search customer or vehicle..."
            class="input input-bordered w-full"
          />

          <select v-model="methodFilter" class="select select-bordered w-full">
            <option value="all">All Methods</option>
            <option value="upi">UPI</option>
            <option value="cash">Cash</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="cheque">Cheque</option>
            <option value="other">Other</option>
          </select>

          <input v-model="dateFrom" type="date" class="input input-bordered w-full" />
          <input v-model="dateTo" type="date" class="input input-bordered w-full" />
        </div>

        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Payment Method</th>
                <th>Amount</th>
                <th>Notes</th>
                <th>Action</th>
              </tr>
            </thead>
            
            <tbody>
              <tr v-if="loading">
                <td colspan="7" class="py-12 text-center">
                  <span class="loading loading-spinner loading-md"></span>
                  <p class="mt-2 text-sm text-base-content/60">Loading payments...</p>
                </td>
              </tr>

              <tr v-else-if="errorMessage">
                <td colspan="7" class="py-12 text-center text-error">
                  {{ errorMessage }}
                </td>
              </tr>

              <tr v-else-if="filteredPayments.length === 0">
                <td colspan="7" class="py-12 text-center text-base-content/60">
                  No payment transactions found.
                </td>
              </tr>

              <tr v-for="payment in filteredPayments" :key="payment.id">
                <td>{{ payment.payment_date }}</td>

                <td>
                  <div class="font-semibold">
                    {{ payment.service_records?.customer_name || '—' }}
                  </div>
                  <div class="text-xs text-base-content/60">
                    {{ payment.service_records?.phone || '—' }}
                  </div>
                </td>

                <td class="font-semibold">
                  {{ payment.service_records?.vehicle_number || '—' }}
                </td>

                <td class="capitalize">
                  {{ payment.payment_method.replace('_', ' ') }}
                </td>

                <td class="font-semibold">
                  ₹{{ Number(payment.amount).toLocaleString('en-IN') }}
                </td>

                <td>{{ payment.notes || '—' }}</td>

                <td>
                  <NuxtLink
                    :to="`/service-records/${payment.service_record_id}`"
                    class="btn btn-ghost btn-sm"
                  >
                    View Record
                  </NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>