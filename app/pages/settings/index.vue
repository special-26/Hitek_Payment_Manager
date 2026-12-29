<script setup>
  const activeTab = ref('profile')

  const tabs = [
    { label: 'Owner Profile', value: 'profile' },
    { label: 'Payment Details', value: 'payment' },
    { label: 'SMS & Reminders', value: 'reminders' },
    { label: 'Daily Report', value: 'daily-report' },
    { label: 'Backup & Data', value: 'backup' },
  ]

  const {
    getProfile,
    saveProfile,
    savePaymentDetails,
    saveReminderSettings,
    saveDailyReportSettings,
    saveBackupSettings
  } = useSettings()

  const profile = reactive({
    owner_name: '',
    owner_phone: '',
    owner_email: '',
  })

  const payment = reactive({
    upi_id: '',
    payee_name: '',
    payment_instructions: '',
  })

  const reminders = reactive({
    automatic_reminders_enabled: true,
    reminder_time: '10:00',
    reminder_intervals: '3, 7, 15, 7',
  })

  const dailyReport = reactive({
    daily_report_enabled: true,
    daily_report_time: '19:00',
  })

  const backup = reactive({
    backup_enabled: true,
    backup_day: 6,
    backup_time: '23:00',
  })

  const savingBackup = ref(false)
  const backupMessage = ref('')
  const backupError = ref('')

  const savingDailyReport = ref(false)
  const dailyReportMessage = ref('')
  const dailyReportError = ref('')

  const savingReminders = ref(false)
  const reminderMessage = ref('')
  const reminderError = ref('')


  const previewingReminders = ref(false)
  const reminderPreview = ref(null)
  const reminderPreviewError = ref('')

  const handlePreviewReminders = async () => {
    reminderPreview.value = null
    reminderPreviewError.value = ''
    previewingReminders.value = true

    try {
      const supabase = useSupabaseClient()

      const { data, error } = await supabase.functions.invoke(
        'calculate-payment-reminders',
        {
          method: 'POST',
        }
      )

      if (error) throw error

      if (!data?.success) {
        throw new Error(data?.error || 'Unable to calculate reminders.')
      }

      reminderPreview.value = data
    } catch (error) {
      console.error('Reminder preview error:', error)
      reminderPreviewError.value =
        error.message || 'Unable to preview reminders.'
    } finally {
      previewingReminders.value = false
    }
  }

  const savingPayment = ref(false)
  const paymentMessage = ref('')
  const paymentError = ref('')

  const loadingProfile = ref(false)
  const savingProfile = ref(false)
  const profileMessage = ref('')
  const profileError = ref('')

  const loadProfile = async () => {
    loadingProfile.value = true
    profileError.value = ''

    try {
      const data = await getProfile()

      if (data) {
        profile.owner_name = data.owner_name || ''
        profile.owner_phone = data.owner_phone || ''
        profile.owner_email = data.owner_email || ''
        payment.upi_id = data.upi_id || ''
        payment.payee_name = data.payee_name || ''
        payment.payment_instructions = data.payment_instructions || ''

        reminders.automatic_reminders_enabled =
          data.automatic_reminders_enabled ?? true
        reminders.reminder_time =
          data.reminder_time?.slice(0, 5) || '10:00'
        reminders.reminder_intervals =
          (data.reminder_intervals || [3, 7, 15, 7]).join(', ')

        dailyReport.daily_report_enabled =
          data.daily_report_enabled ?? true
        dailyReport.daily_report_time =
          data.daily_report_time?.slice(0, 5) || '19:00'

        backup.backup_enabled =
          data.backup_enabled ?? true
        backup.backup_day =
          data.backup_day ?? 6
        backup.backup_time =
          data.backup_time?.slice(0, 5) || '23:00'
      }
    } catch (error) {
      console.error(error)
      profileError.value = error.message || 'Unable to load owner profile.'
    } finally {
      loadingProfile.value = false
    }
  }

  onMounted(loadProfile)

  const handleSaveProfile = async () => {
    profileMessage.value = ''
    profileError.value = ''

    if (!profile.owner_name.trim()) {
      profileError.value = 'Owner name is required.'
      return
    }

    if (!/^\d{10}$/.test(profile.owner_phone)) {
      profileError.value = 'Enter a valid 10-digit phone number.'
      return
    }

    savingProfile.value = true

    try {
      await saveProfile({
        owner_name: profile.owner_name.trim(),
        owner_phone: profile.owner_phone.trim(),
        owner_email: profile.owner_email.trim(),
      })

      profileMessage.value = 'Owner profile saved successfully.'
    } catch (error) {
      console.error(error)
      profileError.value = error.message || 'Unable to save owner profile.'
    } finally {
      savingProfile.value = false
    }
  }

  const handleSavePayment = async () => {
    paymentMessage.value = ''
    paymentError.value = ''

    if (payment.upi_id.trim() && !/^[\w.-]+@[\w.-]+$/.test(payment.upi_id.trim())) {
      paymentError.value = 'Enter a valid UPI ID.'
      return
    }

    savingPayment.value = true

    try {
      await savePaymentDetails({
        upi_id: payment.upi_id.trim(),
        payee_name: payment.payee_name.trim(),
        payment_instructions: payment.payment_instructions.trim(),
      })

      paymentMessage.value = 'Payment details saved successfully.'
    } catch (error) {
      console.error(error)
      paymentError.value = error.message || 'Unable to save payment details.'
    } finally {
      savingPayment.value = false
    }
  }

  const handleSaveReminders = async () => {
    reminderMessage.value = ''
    reminderError.value = ''

    const intervals = reminders.reminder_intervals
      .split(',')
      .map(value => Number(value.trim()))

    if (
      intervals.length === 0 ||
      intervals.some(value => !Number.isInteger(value) || value <= 0)
    ) {
      reminderError.value = 'Enter valid positive reminder intervals, separated by commas.'
      return
    }

    savingReminders.value = true

    try {
      await saveReminderSettings({
        automatic_reminders_enabled: reminders.automatic_reminders_enabled,
        reminder_time: reminders.reminder_time,
        reminder_intervals: intervals,
      })

      reminderMessage.value = 'Reminder settings saved successfully.'
    } catch (error) {
      console.error(error)
      reminderError.value = error.message || 'Unable to save reminder settings.'
    } finally {
      savingReminders.value = false
    }
  }

  const handleSaveDailyReport = async () => {
    dailyReportMessage.value = ''
    dailyReportError.value = ''

    savingDailyReport.value = true

    try {
      await saveDailyReportSettings({
        daily_report_enabled: dailyReport.daily_report_enabled,
        daily_report_time: dailyReport.daily_report_time,
      })

      dailyReportMessage.value = 'Daily report settings saved successfully.'
    } catch (error) {
      console.error(error)
      dailyReportError.value =
        error.message || 'Unable to save daily report settings.'
    } finally {
      savingDailyReport.value = false
    }
  }

  const handleSaveBackup = async () => {
    backupMessage.value = ''
    backupError.value = ''

    savingBackup.value = true

    try {
      await saveBackupSettings({
        backup_enabled: backup.backup_enabled,
        backup_day: Number(backup.backup_day),
        backup_time: backup.backup_time,
      })

      backupMessage.value = 'Backup settings saved successfully.'
    } catch (error) {
      console.error(error)
      backupError.value =
        error.message || 'Unable to save backup settings.'
    } finally {
      savingBackup.value = false
    }
  }


  const handleBackupNow = async () => {
    backupMessage.value = ''
    backupError.value = ''
    savingBackup.value = true

    try {
      const supabase = useSupabaseClient()

      const { data, error } = await supabase.functions.invoke(
        'backup-to-google-sheets',
        {
          method: 'POST',
        }
      )

      if (error) throw error

      if (!data?.success) {
        throw new Error(data?.error || 'Backup failed.')
      }

      backupMessage.value =
        `Backup completed successfully. ${data.serviceRecordCount} service records and ${data.paymentCount} payments backed up.`

      if (data.spreadsheetUrl) {
        window.open(data.spreadsheetUrl, '_blank')
      }

    } catch (error) {
      console.error('Backup error:', error)
      backupError.value =
        error.message || 'Unable to complete Google Sheets backup.'
    } finally {
      savingBackup.value = false
    }
  }

</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold">Settings</h1>
      <p class="text-base-content/60">
        Manage your profile, payment preferences and application settings.
      </p>
    </div>

    <div class="card border border-base-300 bg-base-100 shadow-sm">
      <div class="card-body">
        <div class="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            v-for="tab in tabs"
            :key="tab.value"
            class="btn btn-sm shrink-0"
            :class="activeTab === tab.value ? 'btn-primary' : 'btn-ghost'"
            @click="activeTab = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="divider my-2"></div>

        <div v-if="activeTab === 'profile'" class="space-y-4">
          <h2 class="text-lg font-semibold">Owner Profile</h2>
          <p class="text-sm text-base-content/60">
            Owner contact details used by the application.
          </p>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label class="form-control">
              <span class="label-text mb-1">Owner Name</span>
              <input
                v-model="profile.owner_name"
                class="input input-bordered"
                placeholder="Enter owner name"
              />
            </label>

            <label class="form-control">
              <span class="label-text mb-1">Phone Number</span>
              <input
                v-model="profile.owner_phone"
                type="tel"
                maxlength="10"
                class="input input-bordered"
                placeholder="Enter phone number"
              />
            </label>

            <label class="form-control md:col-span-2">
              <span class="label-text mb-1">Email Address</span>
              <input
                v-model="profile.owner_email"
                type="email"
                class="input input-bordered"
                placeholder="Enter email address"
              />
            </label>
          </div>

          <div v-if="profileError" class="alert alert-error text-sm">
            {{ profileError }}
          </div>

          <div v-if="profileMessage" class="alert alert-success text-sm">
            {{ profileMessage }}
          </div>
        </div>

        <!-- Payment Details -->
        <div v-else-if="activeTab === 'payment'" class="space-y-4">
          <h2 class="text-lg font-semibold">Payment Details</h2>
          <p class="text-sm text-base-content/60">
            Details customers can use when making payments.
          </p>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label class="form-control">
              <span class="label-text mb-1">UPI ID</span>
              <input
                v-model="payment.upi_id"
                class="input input-bordered"
                placeholder="example@upi"
              />
            </label>

            <label class="form-control">
              <span class="label-text mb-1">Payee Name</span>
              <input
                v-model="payment.payee_name"
                class="input input-bordered"
                placeholder="Enter payee name"
              />
            </label>

            <label class="form-control md:col-span-2">
              <span class="label-text mb-1">Payment Instructions</span>
              <textarea
                v-model="payment.payment_instructions"
                class="textarea textarea-bordered"
                rows="3"
                placeholder="Enter payment instructions"
              ></textarea>
            </label>

            <div class="form-control md:col-span-2">
              <span class="label-text mb-2">UPI QR Code</span>

              <div class="flex flex-col items-start gap-3">
                <img
                  src="/images/qrcode.jpg"
                  alt="Hitek UPI Payment QR Code"
                  class="w-48 rounded-lg border border-base-300 p-2"
                />

                <p class="text-sm text-base-content/60">
                  Scan this QR code to make payments.
                </p>
              </div>
            </div>
          </div>

          <div v-if="paymentError" class="alert alert-error text-sm">
            {{ paymentError }}
          </div>

          <div v-if="paymentMessage" class="alert alert-success text-sm">
            {{ paymentMessage }}
          </div>
        </div>

        <!-- SMS & Reminder -->
        <div v-else-if="activeTab === 'reminders'" class="space-y-4">
          <h2 class="text-lg font-semibold">SMS & Reminders</h2>
          <p class="text-sm text-base-content/60">
            Configure automatic payment reminders.
          </p>

          <div class="space-y-3">
            <label class="flex items-center gap-3">
              <input
                v-model="reminders.automatic_reminders_enabled"
                type="checkbox"
                class="toggle toggle-primary"
              />
              <span>Enable payment reminders</span>
            </label>

            <label class="form-control max-w-xs">
              <span class="label-text mb-1">Reminder Time</span>
              <input
                v-model="reminders.reminder_time"
                type="time"
                class="input input-bordered"
              />
            </label>

            <label class="form-control max-w-xs">
              <span class="label-text mb-1">Reminder Intervals (days)</span>
              <input
                v-model="reminders.reminder_intervals"
                class="input input-bordered"
                placeholder="3, 7, 15, 7"
              />
            </label>
          </div>

          <div v-if="reminderError" class="alert alert-error text-sm">
            {{ reminderError }}
          </div>

          <div v-if="reminderMessage" class="alert alert-success text-sm">
            {{ reminderMessage }}
          </div>

          <div class="pt-3">
            <button
              class="btn btn-outline btn-primary"
              :disabled="previewingReminders"
              @click="handlePreviewReminders"
            >
              <span
                v-if="previewingReminders"
                class="loading loading-spinner loading-sm"
              ></span>
              {{ previewingReminders ? 'Checking...' : 'Preview Reminders' }}
            </button>
          </div>

          <div v-if="reminderPreviewError" class="alert alert-error text-sm mt-3">
            {{ reminderPreviewError }}
          </div>

          <div v-if="reminderPreview" class="mt-4 space-y-3">
            <div class="alert alert-info text-sm">
              {{ reminderPreview.message }}
              Eligible reminders: {{ reminderPreview.eligible_count }}
            </div>

            <div class="overflow-x-auto" v-if="reminderPreview.reminders.length">
              <table class="table table-sm">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Vehicle</th>
                    <th>Days Overdue</th>
                    <th>Reminder Day</th>
                    <th>Outstanding</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="item in reminderPreview.reminders"
                    :key="item.reminder_key"
                  >
                    <td>{{ item.customer_name }}</td>
                    <td>{{ item.vehicle_number }}</td>
                    <td>{{ item.days_overdue }}</td>
                    <td>{{ item.reminder_day }}</td>
                    <td>₹{{ Number(item.outstanding_amount).toLocaleString('en-IN') }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p
              v-else
              class="text-sm text-base-content/60"
            >
              No reminders are currently eligible.
            </p>
          </div>

        </div>

        <!-- Daily Report -->
        <div v-else-if="activeTab === 'daily-report'" class="space-y-4">
          <h2 class="text-lg font-semibold">Daily Report</h2>
          <p class="text-sm text-base-content/60">
            Configure the daily payment collection summary.
          </p>

          <label class="flex items-center gap-3">
            <input
              v-model="dailyReport.daily_report_enabled"
              type="checkbox"
              class="toggle toggle-primary"
            />
            <span>Enable daily report SMS</span>
          </label>

          <label class="form-control max-w-xs">
            <span class="label-text mb-1">Report Time</span>
            <input
              v-model="dailyReport.daily_report_time"
              type="time"
              class="input input-bordered"
            />
          </label>

          <div v-if="dailyReportError" class="alert alert-error text-sm">
            {{ dailyReportError }}
          </div>

          <div v-if="dailyReportMessage" class="alert alert-success text-sm">
            {{ dailyReportMessage }}
          </div>
        </div>

        <!-- Backup & Data -->
        <div v-else-if="activeTab === 'backup'" class="space-y-4">
          <h2 class="text-lg font-semibold">Backup & Data</h2>
          <p class="text-sm text-base-content/60">
            Manage scheduled backups and data exports.
          </p>

          <label class="flex items-center gap-3">
            <input
              v-model="backup.backup_enabled"
              type="checkbox"
              class="toggle toggle-primary"
            />
            <span>Enable automatic weekly backup</span>
          </label>

          <label class="form-control max-w-xs">
            <span class="label-text mb-1">Backup Schedule</span>
            <select
              v-model.number="backup.backup_day"
              class="select select-bordered"
            >
              <option :value="0">Sunday</option>
              <option :value="1">Monday</option>
              <option :value="2">Tuesday</option>
              <option :value="3">Wednesday</option>
              <option :value="4">Thursday</option>
              <option :value="5">Friday</option>
              <option :value="6">Saturday</option>
            </select>
          </label>

          <label class="form-control max-w-xs">
            <span class="label-text mb-1">Backup Time</span>
            <input
              v-model="backup.backup_time"
              type="time"
              class="input input-bordered"
            />
          </label>

          <div v-if="backupError" class="alert alert-error text-sm">
            {{ backupError }}
          </div>

          <div v-if="backupMessage" class="alert alert-success text-sm">
            {{ backupMessage }}
          </div>

          <button
            class="btn btn-outline"
            :disabled="savingBackup"
            @click="handleBackupNow"
          >
            <span v-if="savingBackup" class="loading loading-spinner loading-sm"></span>
            {{ savingBackup ? 'Backing up...' : 'Backup Now' }}
          </button>
        </div>

        <div class="divider my-2"></div>

        <div class="flex justify-end">
          <button
            class="btn btn-primary"
            :disabled="
              savingProfile ||
              savingPayment ||
              savingReminders ||
              savingDailyReport ||
              savingBackup ||
              loadingProfile
            "
            @click="
              activeTab === 'profile'
                ? handleSaveProfile()
                : activeTab === 'payment'
                  ? handleSavePayment()
                  : activeTab === 'reminders'
                    ? handleSaveReminders()
                    : activeTab === 'daily-report'
                      ? handleSaveDailyReport()
                      : activeTab === 'backup'
                        ? handleSaveBackup()
                        : null
            "
          >
            {{
              savingProfile || savingPayment || savingReminders ||
              savingDailyReport || savingBackup
                ? 'Saving...'
                : 'Save Settings'
            }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>