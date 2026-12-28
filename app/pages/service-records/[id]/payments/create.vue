<script setup>
    const route = useRoute()
    const { getById } = useServiceRecords()

    const record = ref(null)
    const loading = ref(true)
    const errorMessage = ref('')

    const loadRecord = async () => {
        loading.value = true
        errorMessage.value = ''

        try {
            record.value = await getById(route.params.id)

            if (record.value.record_status !== 'active') {
            errorMessage.value = 'Payments cannot be recorded for a cancelled service record.'
            } else if (Number(record.value.balance_amount) <= 0) {
            errorMessage.value = 'This service record is already fully paid.'
            }
        } catch (error) {
            console.error(error)
            errorMessage.value = error.message || 'Unable to load service record.'
        } finally {
            loading.value = false
        }
    }

    onMounted(loadRecord)

    const { create } = usePayments()

    const saving = ref(false)
    const successMessage = ref('')

    const form = reactive({
        payment_date: new Date().toISOString().slice(0, 10),
        amount: '',
        payment_method: 'upi',
        notes: '',
    })

    const handleSubmit = async () => {
        errorMessage.value = ''
        successMessage.value = ''

        if (!form.payment_date || !form.amount || !form.payment_method) {
            errorMessage.value = 'Please fill in all required fields.'
            return
        }

        const amount = Number(form.amount)
        const balance = Number(record.value?.balance_amount)

        if (!Number.isFinite(amount) || amount <= 0) {
            errorMessage.value = 'Payment amount must be greater than zero.'
            return
        }

        if (amount > balance) {
            errorMessage.value = 'Payment amount cannot exceed the outstanding balance.'
            return
        }

        saving.value = true

        try {
            await create({
                service_record_id: route.params.id,
                payment_date: form.payment_date,
                amount,
                payment_method: form.payment_method,
                notes: form.notes.trim() || null,
            })

            successMessage.value = 'Payment recorded successfully.'
            await navigateTo(`/service-records/${route.params.id}`)
        } catch (error) {
            console.error(error)
            errorMessage.value = error.message || 'Unable to record payment.'
        } finally {
            saving.value = false
        }
    }
</script>


<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <div>
      <NuxtLink
        :to="`/service-records/${route.params.id}`"
        class="btn btn-ghost btn-sm"
      >
        ← Back to Service Record
      </NuxtLink>

      <h1 class="mt-3 text-2xl font-bold">Record Payment</h1>
      <p class="text-base-content/60">
        Record a full or partial payment for this service.
      </p>
    </div>

    <div v-if="loading" class="py-12 text-center">
      <span class="loading loading-spinner loading-lg"></span>
      <p class="mt-3 text-sm text-base-content/60">Loading service record...</p>
    </div>

    <div v-else-if="errorMessage && !record" class="alert alert-error">
      {{ errorMessage }}
    </div>

    <template v-else-if="record">
      <!-- Record Summary -->
      <div class="card border border-base-300 bg-base-100 shadow-sm">
        <div class="card-body">
          <h2 class="card-title">Service Record</h2>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs text-base-content/60">Customer</p>
              <p class="font-semibold">{{ record.customer_name }}</p>
            </div>

            <div>
              <p class="text-xs text-base-content/60">Vehicle</p>
              <p class="font-semibold">{{ record.vehicle_number }}</p>
            </div>

            <div>
              <p class="text-xs text-base-content/60">Invoice Amount</p>
              <p class="font-semibold">
                ₹{{ Number(record.invoice_amount).toLocaleString('en-IN') }}
              </p>
            </div>

            <div>
              <p class="text-xs text-base-content/60">Already Paid</p>
              <p class="font-semibold text-success">
                ₹{{ Number(record.paid_amount).toLocaleString('en-IN') }}
              </p>
            </div>
          </div>

          <div class="divider my-1"></div>

          <div class="flex items-center justify-between">
            <span class="font-medium">Outstanding Balance</span>
            <span class="text-xl font-bold text-error">
              ₹{{ Number(record.balance_amount).toLocaleString('en-IN') }}
            </span>
          </div>
        </div>
      </div>

      <!-- Payment Form -->
      <form
        v-if="record.record_status === 'active' && Number(record.balance_amount) > 0"
        @submit.prevent="handleSubmit"
        class="card border border-base-300 bg-base-100 shadow-sm"
      >
        <div class="card-body space-y-4">
          <h2 class="card-title">Payment Information</h2>

          <div v-if="errorMessage" class="alert alert-error">
            {{ errorMessage }}
          </div>

          <div>
            <label class="label">
              <span class="label-text font-medium">Payment Date *</span>
            </label>
            <input
              v-model="form.payment_date"
              type="date"
              class="input input-bordered w-full"
              required
            />
          </div>

          <div>
            <label class="label">
              <span class="label-text font-medium">Payment Amount (₹) *</span>
            </label>
            <input
              v-model="form.amount"
              type="number"
              min="0.01"
              :max="record.balance_amount"
              step="0.01"
              placeholder="Enter payment amount"
              class="input input-bordered w-full"
              required
            />
            <p class="mt-1 text-xs text-base-content/60">
              Maximum payable amount: ₹{{ Number(record.balance_amount).toLocaleString('en-IN') }}
            </p>
          </div>

          <div>
            <label class="label">
              <span class="label-text font-medium">Payment Method *</span>
            </label>
            <select
              v-model="form.payment_method"
              class="select select-bordered w-full"
              required
            >
              <option value="upi">UPI</option>
              <option value="cash">Cash</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label class="label">
              <span class="label-text font-medium">Notes</span>
            </label>
            <textarea
              v-model="form.notes"
              class="textarea textarea-bordered w-full"
              rows="3"
              placeholder="Optional payment reference or notes"
            ></textarea>
          </div>

          <div class="flex flex-wrap justify-end gap-3 pt-2">
            <NuxtLink
              :to="`/service-records/${route.params.id}`"
              class="btn btn-ghost"
            >
              Cancel
            </NuxtLink>

            <button
              type="submit"
              class="btn btn-primary"
              :disabled="saving"
            >
              <span v-if="saving" class="loading loading-spinner loading-sm"></span>
              {{ saving ? 'Saving...' : 'Save Payment' }}
            </button>
          </div>
        </div>
      </form>
    </template>
  </div>
</template>