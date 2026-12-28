<script setup>
const { create } = useServiceRecords()

const saving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const form = reactive({
  customer_name: '',
  phone: '',
  email: '',
  vehicle_number: '',
  vehicle_make_model: '',
  service_name: '',
  service_date: new Date().toISOString().slice(0, 10),
  invoice_amount: '',
  due_date: '',
  notes: '',
})

const searchingVehicle = ref(false)
const vehicleResults = ref([])
const vehicleSearchError = ref('')
const showVehicleResults = ref(false)

const handleSubmit = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (
    !form.customer_name.trim() ||
    !form.phone.trim() ||
    !form.vehicle_number.trim() ||
    !form.service_name.trim() ||
    !form.service_date ||
    !form.invoice_amount
  ) {
    errorMessage.value = 'Please fill in all required fields.'
    return
  }

  if (!/^[0-9]{10}$/.test(form.phone.trim())) {
    errorMessage.value = 'Please enter a valid 10-digit phone number.'
    return
  }

  if (Number(form.invoice_amount) <= 0) {
    errorMessage.value = 'Invoice amount must be greater than zero.'
    return
  }

  saving.value = true

  try {
    await create({
      customer_name: form.customer_name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      vehicle_number: form.vehicle_number.trim().toUpperCase(),
      vehicle_make_model: form.vehicle_make_model.trim() || null,
      service_name: form.service_name.trim(),
      service_date: form.service_date,
      invoice_amount: Number(form.invoice_amount),
      due_date: form.due_date || null,
      notes: form.notes.trim() || null,
    })

    successMessage.value = 'Service record created successfully.'

    await navigateTo('/service-records')
  } catch (error) {
    console.error(error)
    errorMessage.value = error.message || 'Unable to create service record.'
  } finally {
    saving.value = false
  }
}

const searchVehicle = async () => {
  vehicleSearchError.value = ''
  vehicleResults.value = []
  showVehicleResults.value = true

  const vehicleNumber = form.vehicle_number.trim().toUpperCase()

  if (!vehicleNumber) {
    vehicleSearchError.value = 'Please enter a vehicle number.'
    return
  }

  searchingVehicle.value = true

  try {
    vehicleResults.value = await useServiceRecords().searchByVehicle(vehicleNumber)

    if (vehicleResults.value.length === 0) {
      vehicleSearchError.value = 'No previous records found for this vehicle.'
    }
  } catch (error) {
    console.error(error)
    vehicleSearchError.value = 'Unable to search vehicle records.'
  } finally {
    searchingVehicle.value = false
  }
}

const selectPreviousRecord = (record) => {
  form.customer_name = record.customer_name
  form.phone = record.phone
  form.email = record.email || ''
  form.vehicle_number = record.vehicle_number
  form.vehicle_make_model = record.vehicle_make_model || ''

  showVehicleResults.value = false
  vehicleResults.value = []
  vehicleSearchError.value = ''

  successMessage.value = 'Previous customer and vehicle details copied.'
}

</script>

<template>
  <div class="space-y-6">
    <div>
      <NuxtLink to="/service-records" class="btn btn-ghost btn-sm">
        ← Back to Service Records
      </NuxtLink>

      <h1 class="mt-3 text-2xl font-bold">Add Service Record</h1>
      <p class="text-base-content/60">
        Enter customer, vehicle and service payment details.
      </p>
    </div>

    <form
      class="card border border-base-300 bg-base-100 shadow-sm"
      @submit.prevent="handleSubmit"
    >
      <div class="card-body space-y-5">

        <div v-if="errorMessage" class="alert alert-error">
          {{ errorMessage }}
        </div>

        <div v-if="successMessage" class="alert alert-success">
          {{ successMessage }}
        </div>

        <div>
          <h2 class="font-semibold">Customer Details</h2>
          <div class="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
            <label class="form-control">
              <span class="label-text mb-1">Customer Name *</span>
              <input v-model="form.customer_name" class="input input-bordered" />
            </label>

            <label class="form-control">
              <span class="label-text mb-1">Phone Number *</span>
              <input v-model="form.phone" type="tel" maxlength="10" class="input input-bordered" />
            </label>

            <label class="form-control md:col-span-2">
              <span class="label-text mb-1">Email (Optional)</span>
              <input v-model="form.email" type="email" class="input input-bordered" />
            </label>
          </div>
        </div>

        <div class="divider"></div>

        <!-- Search Existing Vehicle -->
        <div class="form-control">
          <span class="label-text mb-1">Vehicle Number *</span>

          <div class="flex gap-2">
            <input
              v-model="form.vehicle_number"
              class="input input-bordered w-full uppercase"
              placeholder="Enter vehicle number"
            />

            <button
              type="button"
              class="btn btn-outline"
              :disabled="searchingVehicle"
              @click="searchVehicle"
            >
              <span v-if="searchingVehicle" class="loading loading-spinner loading-sm"></span>
              <span v-else>Search</span>
            </button>
          </div>
        </div>

        <!-- Previous Vehicle Records -->
        <div
          v-if="showVehicleResults"
          class="mt-3 rounded-lg border border-base-300 bg-base-200 p-4 md:col-span-2"
        >
          <h3 class="font-semibold">Previous Service Records</h3>

          <p v-if="vehicleSearchError" class="mt-2 text-sm text-warning">
            {{ vehicleSearchError }}
          </p>

          <div v-else-if="vehicleResults.length" class="mt-3 space-y-2">
            <button
              v-for="record in vehicleResults"
              :key="record.id"
              type="button"
              class="w-full rounded-lg border border-base-300 bg-base-100 p-3 text-left hover:border-primary"
              @click="selectPreviousRecord(record)"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-semibold">{{ record.customer_name }}</span>
                <span class="text-xs text-base-content/60">
                  {{ record.service_date }}
                </span>
              </div>

              <p class="mt-1 text-sm">
                {{ record.vehicle_number }} · {{ record.vehicle_make_model || 'Model not entered' }}
              </p>

              <p class="mt-1 text-xs text-base-content/60">
                {{ record.phone }}
              </p>
            </button>
          </div>
        </div>

        <div class="divider"></div>

        <div>
          <h2 class="font-semibold">Service & Payment Details</h2>
          <div class="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
            <label class="form-control md:col-span-2">
              <span class="label-text mb-1">Service Name *</span>
              <input v-model="form.service_name" placeholder="e.g. General Service, Denting & Painting" class="input input-bordered" />
            </label>

            <label class="form-control">
              <span class="label-text mb-1">Service Date *</span>
              <input v-model="form.service_date" type="date" class="input input-bordered" />
            </label>

            <label class="form-control">
              <span class="label-text mb-1">Invoice Amount (₹) *</span>
              <input v-model="form.invoice_amount" type="number" min="0.01" step="0.01" class="input input-bordered" />
            </label>

            <label class="form-control">
              <span class="label-text mb-1">Payment Due Date</span>
              <input v-model="form.due_date" type="date" class="input input-bordered" />
            </label>

            <label class="form-control md:col-span-2">
              <span class="label-text mb-1">Notes (Optional)</span>
              <textarea v-model="form.notes" class="textarea textarea-bordered" rows="3"></textarea>
            </label>
          </div>
        </div>

        <div class="flex justify-end gap-3">
          <NuxtLink to="/service-records" class="btn btn-ghost">
            Cancel
          </NuxtLink>

          <button
            type="submit"
            class="btn btn-primary"
            :disabled="saving"
          >
            <span v-if="saving" class="loading loading-spinner loading-sm"></span>
            {{ saving ? 'Saving...' : 'Save Record' }}
          </button>
        </div>
      </div>
    </form>


  </div>
</template>