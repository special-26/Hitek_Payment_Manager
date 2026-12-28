<script setup>
  const reportType = ref('outstanding')
  const dateFrom = ref('')
  const dateTo = ref('')

  const { getAll: getAllRecords } = useServiceRecords()
  const { getAll: getAllPayments } = usePayments()

  const records = ref([])
  const payments = ref([])
  const loading = ref(true)
  const errorMessage = ref('')

  const loadReportData = async () => {
    loading.value = true
    errorMessage.value = ''

    try {
      const [recordsData, paymentsData] = await Promise.all([
        getAllRecords(),
        getAllPayments(),
      ])

      records.value = recordsData
      payments.value = paymentsData
    } catch (error) {
      console.error(error)
      errorMessage.value = error.message || 'Unable to load report data.'
    } finally {
      loading.value = false
    }
  }

  onMounted(loadReportData)

  const reportRows = computed(() => {
    if (reportType.value === 'collection') {
      return payments.value.filter(payment => {
        const matchesFrom =
          !dateFrom.value || payment.payment_date >= dateFrom.value

        const matchesTo =
          !dateTo.value || payment.payment_date <= dateTo.value

        return matchesFrom && matchesTo
      })
    }

    return records.value.filter(record => {
      if (record.record_status !== 'active') return false

      const matchesFrom =
        !dateFrom.value || record.service_date >= dateFrom.value

      const matchesTo =
        !dateTo.value || record.service_date <= dateTo.value

      const hasBalance = Number(record.balance_amount) > 0

      if (reportType.value === 'outstanding') {
        return hasBalance && matchesFrom && matchesTo
      }

      if (reportType.value === 'overdue') {
        return record.is_overdue && hasBalance && matchesFrom && matchesTo
      }

      if (reportType.value === 'services') {
        return matchesFrom && matchesTo
      }

      return false
    })
  })

  const formatCurrency = (amount) => {
    return `₹${Number(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }

  const exportCSV = () => {
    const headers = reportType.value === 'collection'
      ? ['Payment Date', 'Customer', 'Vehicle', 'Payment Method', 'Amount']
      : ['Service Date', 'Customer', 'Vehicle', 'Service', 'Invoice', 'Paid', 'Balance']

    const rows = reportRows.value.map(row => {
      if (reportType.value === 'collection') {
        return [
          row.payment_date,
          row.service_records?.customer_name || '',
          row.service_records?.vehicle_number || '',
          row.payment_method,
          row.amount,
        ]
      }

      return [
        row.service_date,
        row.customer_name,
        row.vehicle_number,
        row.service_name,
        row.invoice_amount,
        row.paid_amount,
        row.balance_amount,
      ]
    })

    const escapeCSV = (value) => {
      const text = String(value ?? '')
      return `"${text.replace(/"/g, '""')}"`
    }

    const csvContent = [
      headers,
      ...rows,
    ].map(row => row.map(escapeCSV).join(',')).join('\n')

    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `${reportType.value}-report-${new Date().toISOString().slice(0, 10)}.csv`

    link.click()

    URL.revokeObjectURL(url)
  }

</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold">Reports</h1>
      <p class="text-base-content/60">
        Review collections, outstanding balances and service records.
      </p>
    </div>

    <div class="card border border-base-300 bg-base-100 shadow-sm">
      <div class="card-body gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="card-title">Report Filters</h2>

          <button
            class="btn btn-outline btn-primary"
            @click="exportCSV"
          >
            Export CSV
          </button>
        </div>

        <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
          <select v-model="reportType" class="select select-bordered w-full">
            <option value="outstanding">Outstanding Report</option>
            <option value="overdue">Overdue Report</option>
            <option value="collection">Collection Report</option>
            <option value="services">Service Records Report</option>
          </select>

          <input v-model="dateFrom" type="date" class="input input-bordered w-full" />
          <input v-model="dateTo" type="date" class="input input-bordered w-full" />
        </div>

        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr v-if="reportType === 'collection'">
                <th>Payment Date</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Payment Method</th>
                <th>Amount</th>
              </tr>

              <tr v-else>
                <th>Service Date</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Service</th>
                <th>Invoice</th>
                <th>Paid</th>
                <th>Balance</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="loading">
                <td colspan="7" class="py-12 text-center">
                  <span class="loading loading-spinner loading-md"></span>
                  <p class="mt-2 text-sm text-base-content/60">Loading report...</p>
                </td>
              </tr>

              <tr v-else-if="errorMessage">
                <td colspan="7" class="py-12 text-center text-error">
                  {{ errorMessage }}
                </td>
              </tr>

              <tr v-else-if="reportRows.length === 0">
                <td colspan="7" class="py-12 text-center text-base-content/60">
                  No report data available for the selected filters.
                </td>
              </tr>

              <template v-else-if="reportType === 'collection'">
                <tr v-for="payment in reportRows" :key="payment.id">
                  <td>{{ payment.payment_date }}</td>
                  <td>{{ payment.service_records?.customer_name || '—' }}</td>
                  <td>{{ payment.service_records?.vehicle_number || '—' }}</td>
                  <td>{{ payment.payment_method.replace('_', ' ') }}</td>
                  <td class="font-semibold text-success">
                    {{ formatCurrency(payment.amount) }}
                  </td>
                </tr>
              </template>

              <template v-else>
                <tr v-for="record in reportRows" :key="record.id">
                  <td>{{ record.service_date }}</td>
                  <td>{{ record.customer_name }}</td>
                  <td>{{ record.vehicle_number }}</td>
                  <td>{{ record.service_name }}</td>
                  <td>{{ formatCurrency(record.invoice_amount) }}</td>
                  <td class="text-success">{{ formatCurrency(record.paid_amount) }}</td>
                  <td class="font-semibold">{{ formatCurrency(record.balance_amount) }}</td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>