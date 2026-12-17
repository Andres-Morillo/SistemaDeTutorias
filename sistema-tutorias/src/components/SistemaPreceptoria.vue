<template>
  <div class="attendance-page">
    <main class="content">
      <header class="topbar">
        <div>
          <span class="eyebrow">{{ canEdit ? 'Registro docente' : 'Seguimiento institucional' }}</span>
          <h1>Asistencia de tutorías</h1>
          <p>{{ canEdit ? 'Completá la asistencia cuando el encuentro ya haya ocurrido.' : 'Consultá la asistencia registrada por los docentes.' }}</p>
        </div>
      </header>
      <section class="attendance-card">
        <div class="card-heading">
          <div>
            <span class="section-label">Registro por encuentro</span>
            <h2>Tutorías y estudiantes</h2>
          </div>
          <span class="status">{{ canEdit ? 'Edición local' : 'Solo consulta' }}</span>
        </div>
        <div class="filters">
          <label>Fecha
            <select v-model="dateFilter">
              <option value="Todas">Todas</option>
              <option v-for="date in availableDates" :key="date" :value="date">{{ formatDate(date) }}</option>
            </select>
          </label>
          <label>Curso
            <select v-model="courseFilter">
              <option value="Todos">Todos</option>
              <option v-for="course in availableCourses" :key="course" :value="course">{{ course }}</option>
            </select>
          </label>
          <label v-if="!canEdit">Docente
            <select v-model="teacherFilter">
              <option value="Todos">Todos</option>
              <option v-for="teacher in availableTeachers" :key="teacher" :value="teacher">{{ teacher }}</option>
            </select>
          </label>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha y hora</th>
                <th>Estudiante</th>
                <th>Curso</th>
                <th>Materia</th>
                <th>Docente</th>
                <th>Asistencia</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tutoring in filteredTutorings" :key="tutoring.id">
                <td>{{ formatDate(tutoring.date) }}<small>{{ tutoring.time }}</small></td>
                <td>{{ tutoring.student }}</td>
                <td>{{ tutoring.course }}</td>
                <td>{{ tutoring.subject }}</td>
                <td>{{ tutoring.teacher }}</td>
                <td>
                  <select
                    v-if="canEdit"
                    class="attendance-state"
                    :class="attendanceClass(tutoring.attendanceStatus)"
                    :value="tutoring.attendanceStatus || 'Pendiente'"
                    :disabled="!canMarkAttendance(tutoring)"
                    :aria-label="`Asistencia de ${tutoring.student} en ${tutoring.subject}`"
                    @change="updateAttendance(tutoring.id, $event.target.value)"
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Presente">Presente</option>
                    <option value="Ausente">Ausente</option>
                  </select>
                  <span
                    v-else
                    class="attendance-state"
                    :class="attendanceClass(tutoring.attendanceStatus)"
                  >
                    {{ tutoring.attendanceStatus || 'Sin registrar' }}
                  </span>
                  <small v-if="canEdit && !canMarkAttendance(tutoring)" class="lock-note">
                    Se habilita después del horario programado.
                  </small>
                </td>
              </tr>
              <tr v-if="filteredTutorings.length === 0">
                <td colspan="6" class="empty-state">No hay tutorías para los filtros seleccionados.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="summary">
          <span><b>{{ presentCount }}</b> presentes</span>
          <span><b>{{ absentCount }}</b> ausentes</span>
          <span><b>{{ pendingCount }}</b> sin registrar o pendientes</span>
        </div>
        <p class="message" role="note">
          {{ canEdit
            ? 'La asistencia se guarda en este navegador y queda visible para preceptoría y coordinación; Supabase no se modifica.'
            : 'Esta vista es de solo consulta. El docente registra la asistencia después de la tutoría.' }}
        </p>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  demoData: { type: Object, required: true },
  session: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['actualizar-asistencia-tutoria'])
const canEdit = computed(() => props.session.role === 'docente')
const dateFilter = ref('Todas')
const courseFilter = ref('Todos')
const teacherFilter = ref('Todos')
const roleTutorings = computed(() => {
  const tutorings = props.demoData.tutorings
  if (!canEdit.value) return tutorings
  const teacherCode = props.session.demoCode || 'DOC-07'
  return tutorings.filter((item) => item.teacherCode === teacherCode)
})
const availableDates = computed(() => [...new Set(roleTutorings.value.map((item) => item.date))]
  .sort((first, second) => second.localeCompare(first)))
const availableCourses = computed(() => [...new Set(roleTutorings.value.map((item) => item.course))]
  .sort((first, second) => first.localeCompare(second, 'es')))
const availableTeachers = computed(() => [...new Set(roleTutorings.value.map((item) => item.teacher))]
  .sort((first, second) => first.localeCompare(second, 'es')))
const filteredTutorings = computed(() => roleTutorings.value
  .filter((item) => dateFilter.value === 'Todas' || item.date === dateFilter.value)
  .filter((item) => courseFilter.value === 'Todos' || item.course === courseFilter.value)
  .filter((item) => canEdit.value || teacherFilter.value === 'Todos' || item.teacher === teacherFilter.value)
  .slice()
  .sort((first, second) => (
    second.date.localeCompare(first.date) || second.time.localeCompare(first.time)
  )))
const presentCount = computed(() => filteredTutorings.value
  .filter((item) => item.attendanceStatus === 'Presente').length)
const absentCount = computed(() => filteredTutorings.value
  .filter((item) => item.attendanceStatus === 'Ausente').length)
const pendingCount = computed(() => filteredTutorings.value.length - presentCount.value - absentCount.value)

function updateAttendance(id, status) {
  emit('actualizar-asistencia-tutoria', { id, status })
}

function canMarkAttendance(tutoring) {
  if (!canEdit.value || tutoring.status === 'Anulada') return false
  const today = getLocalDate()
  if (tutoring.date < today) return true
  if (tutoring.date > today) return false
  return tutoring.time <= new Date().toTimeString().slice(0, 5)
}

function formatDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(year, month - 1, day))
}

function attendanceClass(status) {
  return status ? status.toLocaleLowerCase('es') : 'sin-registrar'
}

function getLocalDate() {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 10)
}
</script>

<style scoped>
:global(*) {
  box-sizing: border-box;
}
:global(body) {
  margin: 0;
  background: #faf5ec;
  color: #231f2c;
  font-family: Arial, Helvetica, sans-serif;
}
.attendance-page {
  min-height: 100vh;
  margin: calc(-1 * clamp(1rem, 3vw, 2rem));
  padding: 38px clamp(20px, 5vw, 64px);
  background: #faf5ec;
}
.content {
  width: min(100%, 1000px);
  margin: 0 auto;
}
.topbar {
  display: flex;
  justify-content: space-between;
}
.eyebrow,
.section-label {
  color: #6c4b9c;
  font-size: 12px;
  font-weight: 700;
}
.topbar h1 {
  margin: 9px 0 5px;
  font-size: 32px;
  font-style: italic;
}
.topbar p {
  margin: 0;
  color: #6b6577;
}
.attendance-card {
  margin-top: 30px;
  padding: 27px;
  border: 1.5px solid;
  border-radius: 18px;
  background: #fffdf9;
}
.card-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}
.card-heading h2 {
  margin: 6px 0 0;
  font-size: 22px;
  font-style: italic;
}
.status {
  padding: 7px 10px;
  border-radius: 99px;
  background: #e2eeda;
  color: #46733c;
  font-size: 11px;
  font-weight: 700;
}
.filters {
  display: flex;
  gap: 16px;
  margin-top: 27px;
  padding: 17px;
  border-radius: 12px;
  background: #faf5ec;
}
.filters label {
  display: flex;
  flex-direction: column;
  gap: 7px;
  color: #6b6577;
  font-size: 11px;
  font-weight: 700;
}
.filters input,
.filters select {
  height: 41px;
  padding: 0 12px;
  border: 1.5px solid;
  border-radius: 9px;
  background: #fffdf9;
  color: #231f2c;
  font: inherit;
}
.table-wrap {
  margin-top: 20px;
  overflow-x: auto;
}
table {
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
  text-align: left;
}
th,
td {
  padding: 13px 10px;
  border-bottom: 1px solid #e7e0d3;
  font-size: 12px;
}
th {
  color: #6b6577;
  font-size: 11px;
  font-weight: 700;
}
td small {
  display: block;
  margin-top: 4px;
  color: #6b6577;
}
.attendance-state {
  min-width: 116px;
  padding: 7px 10px;
  border: 1px solid #bfb7aa;
  border-radius: 8px;
  background: #faebc7;
  color: #86651d;
  font-size: 11px;
  font-weight: 700;
}
.attendance-state:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}
.attendance-state.presente {
  border-color: #46733c;
  background: #e2eeda;
  color: #46733c;
}
.attendance-state.ausente {
  border-color: #a65b55;
  background: #f6dddd;
  color: #914d48;
}
.attendance-state.sin-registrar {
  border-color: #bfb7aa;
  background: #f4f0e8;
  color: #6b6577;
}
.empty-state {
  margin: 18px 0 0;
  color: #6b6577;
  font-size: 13px;
}
.summary {
  display: flex;
  gap: 20px;
  margin-top: 19px;
  color: #6b6577;
  font-size: 12px;
}
.summary b {
  color: #231f2c;
  font-size: 17px;
  margin-right: 4px;
}
.message {
  margin: 15px 0 0;
  text-align: right;
  color: #6b9a55;
  font-size: 12px;
  font-weight: 700;
}
@media (max-width: 750px) {
  .content {
    padding: 0;
  }
}
@media (max-width: 550px) {
  .attendance-page {
    padding: 25px 16px;
  }
  .content {
    padding: 0;
  }
  .card-heading {
    display: block;
  }
  .status {
    display: inline-block;
    margin-top: 15px;
  }
  .filters {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  .summary {
    flex-wrap: wrap;
  }
}

.attendance-card {
  border: 2px solid #231f2c;
  border-radius: 24px;
}

button,
input,
select {
  font: inherit;
}

button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 3px solid rgb(107 154 85 / 35%);
  outline-offset: 2px;
}
</style>
