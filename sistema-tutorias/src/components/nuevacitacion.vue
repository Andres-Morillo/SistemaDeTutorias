<template>
  <section class="citation-page" aria-labelledby="citation-title">
    <div class="citation-shell">
      <header class="page-heading">
        <div>
          <p class="eyebrow">ACOMPAÑAMIENTO ESCOLAR</p>
          <h1 id="citation-title">Nueva citación</h1>
          <p class="subtitle">Programá un encuentro con los estudiantes seleccionados.</p>
        </div>
        <span class="heading-mark" aria-hidden="true">＋</span>
      </header>

      <form class="citation-form" @submit.prevent="submitCitation">
        <section class="form-section summary-section" aria-labelledby="summary-title">
          <h2 id="summary-title">Materia y curso</h2>
          <label class="field field--full" for="assignment">
            <span>Asignación docente</span>
            <select id="assignment" v-model="selectedAssignmentId" required :disabled="!teacherAssignments.length">
              <option disabled value="">Seleccioná una materia y curso</option>
              <option v-for="item in teacherAssignments" :key="item.id" :value="String(item.id)">
                {{ item.year }}° · {{ item.subject }} · {{ item.day }} {{ item.schedule }}
              </option>
            </select>
          </label>
          <p v-if="!teacherAssignments.length" class="form-message" role="status">
            No hay materias asignadas al perfil docente en los datos base.
          </p>
        </section>

        <section class="form-section" aria-labelledby="students-title">
          <h2 id="students-title">Estudiantes</h2>
          <fieldset class="student-picker" :disabled="!selectedAssignment">
            <legend>Seleccioná uno o más estudiantes del curso</legend>
            <label v-for="student in eligibleStudents" :key="student.id" class="student-option">
              <input v-model="selectedStudentIds" type="checkbox" :value="student.id" />
              <span>{{ student.name }}</span>
              <small>{{ student.code }}</small>
            </label>
            <p v-if="selectedAssignment && !eligibleStudents.length" class="form-message">
              No hay estudiantes cargados para este curso.
            </p>
          </fieldset>
        </section>

        <div class="section-divider" role="separator"></div>

        <section class="form-section" aria-labelledby="schedule-title">
          <h2 id="schedule-title">Fecha y lugar</h2>
          <div class="fields-grid">
            <label class="field">
              <span>Fecha</span>
              <input v-model="date" type="date" :min="today" required />
            </label>
            <label class="field">
              <span>Horario</span>
              <input v-model="time" type="time" required />
            </label>
            <label class="field field--full" for="appointment-place">
              <span>Lugar</span>
              <select id="appointment-place" v-model="place" required>
                <option v-for="item in places" :key="item" :value="item">{{ item }}</option>
              </select>
            </label>
          </div>
        </section>

        <section class="form-section details-section" aria-labelledby="details-title">
          <h2 id="details-title">Datos de la citación</h2>
          <div class="fields-grid">
            <label class="field field--full" for="reason">
              <span>Motivo</span>
              <input id="reason" v-model.trim="reason" type="text" maxlength="160" required />
            </label>
            <label class="field field--full" for="content">
              <span>Contenido y trabajos</span>
              <textarea id="content" v-model.trim="content" rows="3" maxlength="1000" required></textarea>
            </label>
            <label class="field field--full" for="observations">
              <span>Observaciones (opcional)</span>
              <textarea id="observations" v-model.trim="observations" rows="3" maxlength="1000"></textarea>
            </label>
            <fieldset class="field field--full notification-field">
              <legend>Canal de notificación (simulado)</legend>
              <div class="notification-options">
                <label
                  v-for="option in notificationOptions"
                  :key="option.value"
                  class="notification-option"
                  :class="{ 'is-selected': notification === option.value }"
                >
                  <input v-model="notification" type="radio" name="notification" :value="option.value" />
                  <span>{{ option.label }}</span>
                </label>
              </div>
            </fieldset>
          </div>
        </section>

        <p v-if="formError" class="form-message form-error" role="alert">{{ formError }}</p>
        <footer class="form-actions">
          <p class="read-only-note">Se guardará en el almacenamiento local de este navegador. No se envía a Supabase ni se mandan notificaciones.</p>
          <button
            class="action-button action-button--cancel"
            type="button"
            @click="emit('cancelar')"
          >
            Volver
          </button>
          <button class="action-button action-button--submit" type="submit" :disabled="!selectedAssignment">
            Crear citación
          </button>
        </footer>
      </form>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  demoData: { type: Object, required: true },
  session: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['cancelar', 'crear-citacion'])
const teacherCode = computed(() => props.session.demoCode || 'DOC-07')
const teacherAssignments = computed(() => props.demoData.subjectAssignments
  .filter((item) => item.teacherCode === teacherCode.value))
const selectedAssignmentId = ref('')
const selectedAssignment = computed(() => teacherAssignments.value
  .find((item) => String(item.id) === selectedAssignmentId.value))
const eligibleStudents = computed(() => selectedAssignment.value
  ? props.demoData.students.filter((item) => item.year === selectedAssignment.value.year)
  : [])
const selectedStudentIds = ref([])
const selectedStudents = computed(() => eligibleStudents.value
  .filter((item) => selectedStudentIds.value.includes(item.id)))
const date = ref(getLocalDate())
const today = getLocalDate()
const time = ref('09:00')
const place = ref('Aula 1')
const reason = ref('')
const content = ref('')
const observations = ref('')
const notification = ref('Email')
const formError = ref('')

watch(teacherAssignments, (items) => {
  if (!items.some((item) => String(item.id) === selectedAssignmentId.value)) {
    selectedAssignmentId.value = items[0] ? String(items[0].id) : ''
  }
}, { immediate: true })

watch(selectedAssignmentId, () => {
  selectedStudentIds.value = []
  formError.value = ''
})

watch(selectedAssignment, (assignment) => {
  const startTime = assignment?.schedule.split('–')[0]
  if (startTime) time.value = startTime
})

const places = [
  'Aula 1',
  'Aula 2',
  'Aula 3',
  'Aula 4',
  'Aula 5',
  'Aula 6',
  'Laboratorio',
  'Taller de arte'
]

const notificationOptions = [
  { label: 'Email', value: 'Email' },
  { label: 'WhatsApp', value: 'WhatsApp' },
  { label: 'Ambos', value: 'Ambos' }
]

function submitCitation() {
  formError.value = ''
  if (!selectedAssignment.value || !selectedStudents.value.length) {
    formError.value = 'Seleccioná una materia y al menos un estudiante.'
    return
  }

  if (date.value < today) {
    formError.value = 'La fecha de la citación no puede ser anterior a hoy.'
    return
  }

  emit('crear-citacion', {
    assignment: selectedAssignment.value,
    students: selectedStudents.value,
    date: date.value,
    time: time.value,
    place: place.value,
    reason: reason.value,
    content: content.value,
    observations: observations.value,
    notification: notification.value
  })
}

function getLocalDate() {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 10)
}
</script>

<style scoped>
.citation-page {
  min-height: 100vh;
  padding: clamp(24px, 5vw, 56px) 20px;
  background: #faf5ec;
  color: #231f2c;
  font-family: Arial, Helvetica, sans-serif;
}

.citation-shell {
  width: min(100%, 900px);
  margin: 0 auto;
}

.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgb(35 31 44 / 14%);
}

.eyebrow {
  margin: 0 0 8px;
  color: #6b9a55;
  font-size: 12px;
  font-weight: 700;
}

.page-heading h1 {
  margin: 0;
  font-size: 32px;
  font-style: italic;
  line-height: 1.15;
}

.subtitle {
  margin: 8px 0 0;
  color: #6b6577;
  font-size: 14px;
}

.heading-mark {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  display: grid;
  place-items: center;
  border: 1.5px solid #231f2c;
  border-radius: 50%;
  background: #faebc7;
  font-size: 24px;
  line-height: 1;
}

.citation-form {
  padding-top: 8px;
}

.read-only-note {
  margin: 0;
  color: #6b6577;
  font-size: 12px;
}

.form-section {
  padding: 24px 0;
}

.form-section h2 {
  margin: 0 0 16px;
  font-size: 18px;
  font-weight: 700;
}

.summary-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.summary-table tr + tr {
  border-top: 1px solid rgb(35 31 44 / 8%);
}

.summary-table th,
.summary-table td {
  padding: 10px 8px;
  vertical-align: top;
  font-size: 14px;
  line-height: 1.45;
}

.summary-table th {
  width: 190px;
  color: #6b6577;
  font-weight: 600;
}

.summary-table td {
  font-weight: 600;
}

.fields-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 22px;
}

.field {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field--full {
  grid-column: 1 / -1;
}

.student-picker {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
  margin: 0;
  padding: 0;
  border: 0;
}

.student-picker legend {
  margin-bottom: 12px;
  color: #6b6577;
  font-size: 13px;
}

.student-option {
  display: flex;
  min-height: 46px;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid #c9c2b7;
  border-radius: 8px;
  background: #fffdf9;
  cursor: pointer;
}

.student-option input,
.notification-option input {
  accent-color: #6b9a55;
}

.student-option small {
  margin-left: auto;
  color: #6b6577;
}

.form-message {
  margin: 12px 0 0;
  color: #6b6577;
  font-size: 13px;
}

.form-error {
  color: #8d3932;
}

.field > label,
.field > span,
.notification-field legend {
  color: #393441;
  font-size: 13px;
  font-weight: 700;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  border: 1px solid #c9c2b7;
  border-radius: 8px;
  outline: none;
  background: #fffdf9;
  color: #231f2c;
  font: inherit;
  font-size: 14px;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.field textarea {
  min-height: 84px;
  resize: vertical;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: #6b9a55;
  box-shadow: 0 0 0 3px rgb(107 154 85 / 12%);
}

.date-preview {
  margin: 0;
  color: #6b6577;
  font-size: 13px;
}

.section-divider {
  height: 1px;
  background: rgb(35 31 44 / 18%);
}

.details-section {
  padding-bottom: 28px;
}

.notification-field {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.notification-field legend {
  margin-bottom: 10px;
  padding: 0;
}

.notification-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.notification-option {
  min-height: 42px;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 0 14px;
  border: 1px solid #c9c2b7;
  border-radius: 8px;
  background: #fffdf9;
  color: #393441;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 160ms ease, background 160ms ease;
}

.notification-option.is-selected {
  border-color: #6b9a55;
  background: #eaf1e5;
}

.notification-option:focus-within {
  outline: 3px solid rgb(107 154 85 / 18%);
}

.notification-option input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: #6b9a55;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid rgb(35 31 44 / 14%);
}

.action-button {
  min-height: 46px;
  padding: 0 18px;
  border: 1.5px solid #231f2c;
  border-radius: 9px;
  color: #231f2c;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 140ms ease, filter 140ms ease;
}

.action-button:hover {
  filter: brightness(1.04);
  transform: translateY(-1px);
}

.action-button:active {
  transform: translateY(0);
}

.action-button--draft {
  background: #f0cf78;
}

.action-button--submit {
  border-color: #46733c;
  background: #e2eeda;
}

.action-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
  color: #36542f;
}

.action-button--void {
  background: #8ec7e8;
}

.action-button--cancel {
  background: #e88a82;
}

@media (max-width: 560px) {
  .citation-page {
    padding-right: 16px;
    padding-left: 16px;
  }

  .page-heading h1 {
    font-size: 28px;
  }

  .fields-grid {
    grid-template-columns: 1fr;
  }

  .field--full {
    grid-column: auto;
  }

  .summary-table th {
    width: 42%;
  }

  .summary-table th,
  .summary-table td {
    padding-right: 5px;
    padding-left: 5px;
  }

  .form-actions {
    display: grid;
    grid-template-columns: 1fr;
  }
}
</style>
