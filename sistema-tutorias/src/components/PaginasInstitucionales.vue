<template>
  <section class="portal-page">
    <main class="portal-content">
      <header class="page-heading">
        <div>
          <p class="eyebrow">{{ roleName }} · {{ page === 'inicio' ? 'Panel principal' : 'Gestión institucional' }}</p>
          <h1>{{ pageTitle }}</h1>
          <p class="subtitle">{{ pageDescription }}</p>
        </div>
        <span class="heading-mark" aria-hidden="true">{{ page === 'inicio' ? '⌂' : '▤' }}</span>
      </header>

      <template v-if="page === 'inicio' && role === 'estudiante'">
        <section class="stats-grid student-stats" aria-label="Resumen académico">
          <article class="stat-card green"><span class="stat-icon">✓</span><small>Mi asistencia</small><strong>{{ studentAttendancePercent }}%</strong><span>{{ currentStudent?.code || 'Sin perfil vinculado' }}</span></article>
          <article class="stat-card purple"><span class="stat-icon">▣</span><small>Mis tutorías próximas</small><strong>{{ upcomingTutoringCount }}</strong><span>{{ currentStudent?.name || 'Perfil de muestra no encontrado' }}</span></article>
          <article class="stat-card yellow"><span class="stat-icon">▤</span><small>Mi estado de seguimiento</small><strong>{{ currentStudent?.status || 'Sin perfil' }}</strong><span>{{ currentStudent?.followUp || 'Revisá la asignación del perfil en demo_usuarios.' }}</span></article>
        </section>
        <section class="portal-card">
          <div class="card-heading"><div><span class="section-label">Agenda</span><h2>Próximas tutorías</h2></div></div>
          <div v-for="item in studentAgenda" :key="item.id" class="list-row">
            <span class="row-icon purple">▣</span>
            <span class="row-copy">
              <strong>{{ item.subject }} · {{ item.course }}</strong>
              <small>{{ item.teacher }} · {{ item.status }}<span v-if="item.place"> · {{ item.place }}</span></small>
              <small v-if="item.reason">{{ item.reason }}</small>
            </span>
            <span class="row-date">{{ formatDate(item.date) }} · {{ item.time }}</span>
          </div>
          <p v-if="studentAgenda.length === 0" class="sample-note">No hay tutorías de muestra en la agenda.</p>
        </section>
      </template>

      <template v-else-if="page === 'inicio'">
        <section class="stats-grid">
          <article v-for="stat in dashboard.stats" :key="stat.label" class="stat-card" :class="stat.color">
            <span class="stat-icon">{{ stat.icon }}</span>
            <small>{{ stat.label }}</small>
            <strong>{{ stat.value }}</strong>
            <span>{{ stat.note }}</span>
          </article>
        </section>
        <section class="portal-card dashboard-card">
          <div class="card-heading">
            <div><span class="section-label">Accesos directos</span><h2>¿Qué necesitás gestionar?</h2></div>
          </div>
          <div class="quick-grid">
            <button
              v-for="item in dashboard.links"
              :key="item.id"
              class="quick-card"
              :class="item.color"
              type="button"
              @click="emit('navigate', item.id)"
            >
              <span>{{ item.icon }}</span><strong>{{ item.label }}</strong><small>{{ item.description }}</small>
            </button>
          </div>
          <p class="sample-note">Indicadores calculados a partir de los datos sintéticos de Supabase.</p>
        </section>
      </template>

      <template v-else-if="page.startsWith('estudiantes-') || page.startsWith('profesores-')">
        <section class="portal-card">
          <div class="card-heading">
            <div><span class="section-label">Listado institucional</span><h2>{{ pageTitle }} registrados</h2></div>
            <span class="count-badge">{{ filteredRecords.length }} registros</span>
          </div>
          <div class="toolbar">
            <label class="search-box">
              <span aria-hidden="true">⌕</span>
              <input v-model="search" type="search" :aria-label="`Buscar ${pageTitle.toLocaleLowerCase('es')}`" :placeholder="`Buscar ${pageTitle.toLocaleLowerCase('es')}`" />
            </label>
            <label class="filter-field">
              <span>Año</span>
              <select v-model="yearFilter">
                <option value="Todos">Todos</option>
                <option v-for="year in years" :key="year" :value="year">{{ year }}°</option>
              </select>
            </label>
          </div>
          <div class="table-scroll">
            <table>
              <thead><tr><th>Nombre</th><th v-if="isStudentList">Año</th><th v-else>Área</th><th>Estado</th><th>Seguimiento</th></tr></thead>
              <tbody>
                <tr v-for="record in filteredRecords" :key="record.id">
                  <td class="person-cell"><span class="avatar">{{ initials(record.name) }}</span><strong>{{ record.name }}</strong></td>
                  <td>{{ isStudentList ? `${record.year}°` : record.area }}</td>
                  <td><span class="status-badge" :class="record.statusClass">{{ record.status }}</span></td>
                  <td>{{ record.followUp }}</td>
                </tr>
                <tr v-if="filteredRecords.length === 0"><td class="empty-cell" colspan="4">No hay registros que coincidan con la búsqueda.</td></tr>
              </tbody>
            </table>
          </div>
          <p class="sample-note">Listado sintético de solo lectura.</p>
        </section>
      </template>

      <template v-else-if="page.startsWith('tutorias-')">
        <section class="portal-card">
          <div class="card-heading">
            <div><span class="section-label">Agenda de acompañamiento</span><h2>Tutorías programadas</h2></div>
            <label class="filter-field"><span>Estado</span><select v-model="statusFilter"><option value="Todos">Todos</option><option>Programada</option><option>Realizada</option><option>Pendiente</option></select></label>
          </div>
          <div class="table-scroll">
            <table>
              <thead><tr><th>Fecha y hora</th><th>Estudiante / curso</th><th>Materia</th><th>Docente</th><th>Estado</th></tr></thead>
              <tbody>
                <tr v-for="item in filteredTutoring" :key="item.id">
                  <td>{{ formatDate(item.date) }}<small class="table-secondary">{{ item.time }}</small></td>
                  <td>{{ item.student }}<small class="table-secondary">{{ item.course }}</small></td>
                  <td>{{ item.subject }}</td><td>{{ item.teacher }}</td>
                  <td><span class="status-badge" :class="statusClass(item.status)">{{ item.status }}</span></td>
                </tr>
                <tr v-if="filteredTutoring.length === 0"><td class="empty-cell" colspan="5">No hay tutorías para este filtro.</td></tr>
              </tbody>
            </table>
          </div>
          <p class="sample-note">Agenda sintética de solo lectura.</p>
        </section>
      </template>

      <template v-else-if="page === 'observaciones-coordinacion'">
        <section class="portal-card">
          <div class="card-heading"><div><span class="section-label">Acompañamiento escolar</span><h2>Observaciones registradas</h2></div><span class="count-badge">{{ observations.length }} observaciones</span></div>
          <div class="observation-list">
            <article v-for="item in observations" :key="item.id" class="observation-row">
              <span class="row-icon purple">{{ item.type === 'Asistencia' ? '◷' : item.type === 'Reconocimiento' ? '☆' : '▤' }}</span>
              <div class="row-copy"><strong>{{ item.student }} <span class="type-tag">{{ item.type }}</span></strong><small>{{ item.detail }}</small><small>{{ item.date }} · {{ item.author }}</small></div>
            </article>
          </div>
          <p v-if="observations.length === 0" class="sample-note">No hay observaciones para mostrar.</p>
          <p class="sample-note">Observaciones sintéticas de solo lectura.</p>
        </section>
      </template>

      <section v-else class="portal-card">
        <span class="section-label">Vista institucional</span>
        <h2>{{ pageTitle }}</h2>
        <p class="subtitle">Esta sección todavía no tiene una pantalla disponible para este perfil.</p>
      </section>
    </main>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  page: { type: String, default: 'inicio' },
  session: { type: Object, default: () => ({}) },
  demoData: { type: Object, required: true }
})

const emit = defineEmits(['navigate'])

const pageInfo = {
  inicio: { title: 'Panel principal', description: 'Un resumen para acompañar el día a día.' },
  'estudiantes-docente': { title: 'Mis estudiantes', description: 'Consultá los cursos y el seguimiento de tus estudiantes.' },
  'estudiantes-preceptoria': { title: 'Estudiantes', description: 'Consultá estudiantes, cursos y referencias de acompañamiento.' },
  'estudiantes-direccion': { title: 'Estudiantes', description: 'Vista general de la comunidad estudiantil.' },
  'profesores-direccion': { title: 'Profesores', description: 'Consultá el equipo docente de la institución.' },
  'profesores-coordinacion': { title: 'Profesores', description: 'Consultá docentes y sus áreas de acompañamiento.' },
  'tutorias-preceptoria': { title: 'Tutorías', description: 'Revisá las tutorías programadas y su estado.' },
  'tutorias-coordinacion': { title: 'Tutorías', description: 'Supervisá las tutorías programadas en la institución.' },
  'observaciones-coordinacion': { title: 'Observaciones', description: 'Consultá notas de seguimiento escolar.' }
}

const dashboards = {
  estudiante: {
    title: 'Mi espacio de estudiante',
    stats: [],
    links: []
  },
  docente: {
    title: 'Panel principal del docente',
    stats: [
      { label: 'Mis estudiantes', value: 0, note: 'en cursos de la muestra', icon: '👥', color: 'green' },
      { label: 'Tutorías próximas', value: 0, note: 'en la agenda de la muestra', icon: '▣', color: 'purple' },
      { label: 'Citaciones pendientes', value: 0, note: 'asignadas al perfil de muestra', icon: '◷', color: 'yellow' },
      { label: 'Materias a cargo', value: 0, note: 'asignadas al perfil de muestra', icon: '▤', color: 'blue' }
    ],
    links: [
      { id: 'nueva-citacion', label: 'Nueva citación', description: 'Asignar tutoría a estudiantes', icon: '＋', color: 'yellow' },
      { id: 'estudiantes-docente', label: 'Mis estudiantes', description: 'Ver cursos y seguimiento', icon: '👥', color: 'green' },
      { id: 'asistencia-docente', label: 'Registrar asistencia', description: 'Completar asistencia de tutorías realizadas', icon: '✓', color: 'purple' },
      { id: 'horarios', label: 'Mis horarios', description: 'Consultar tutorías', icon: '◷', color: 'blue' },
      { id: 'reporte-docente', label: 'Reportes', description: 'Revisar actividad', icon: '▤', color: 'purple' }
    ]
  },
  preceptor: {
    title: 'Panel principal de preceptoría',
    stats: [
      { label: 'Estudiantes', value: 0, note: 'en el conjunto de muestra', icon: '👥', color: 'green' },
      { label: 'Asistencia de muestra', value: '0%', note: 'sobre registros definidos', icon: '✓', color: 'blue' },
      { label: 'Tutorías próximas', value: 0, note: 'en la agenda de la muestra', icon: '▣', color: 'purple' },
      { label: 'Observaciones', value: 0, note: 'en el conjunto de muestra', icon: '△', color: 'yellow' }
    ],
    links: [
      { id: 'asistencia', label: 'Asistencia', description: 'Consultar el registro de muestra', icon: '✓', color: 'green' },
      { id: 'estudiantes-preceptoria', label: 'Estudiantes', description: 'Consultar cursos', icon: '👥', color: 'blue' },
      { id: 'tutorias-preceptoria', label: 'Tutorías', description: 'Revisar agenda', icon: '▣', color: 'yellow' }
    ]
  },
  director: {
    title: 'Panel principal de dirección',
    stats: [
      { label: 'Estudiantes', value: 0, note: 'en el conjunto de muestra', icon: '👥', color: 'green' },
      { label: 'Docentes', value: 0, note: 'en el conjunto de muestra', icon: '♙', color: 'purple' },
      { label: 'Asistencia registrada', value: '0%', note: 'sobre registros definidos', icon: '✓', color: 'blue' },
      { label: 'Citaciones', value: 0, note: 'en el conjunto de muestra', icon: '▤', color: 'yellow' }
    ],
    links: [
      { id: 'estudiantes-direccion', label: 'Estudiantes', description: 'Vista general', icon: '👥', color: 'green' },
      { id: 'profesores-direccion', label: 'Profesores', description: 'Equipo institucional', icon: '♙', color: 'purple' },
      { id: 'reportes', label: 'Reportes', description: 'Indicadores institucionales', icon: '▤', color: 'blue' }
    ]
  },
  coordinador: {
    title: 'Panel principal de coordinación',
    stats: [
      { label: 'Estudiantes', value: 0, note: 'en el conjunto de muestra', icon: '👥', color: 'green' },
      { label: 'Docentes', value: 0, note: 'en el conjunto de muestra', icon: '♙', color: 'purple' },
      { label: 'Tutorías', value: 0, note: 'en el conjunto de muestra', icon: '▣', color: 'yellow' },
      { label: 'Observaciones', value: 0, note: 'en el conjunto de muestra', icon: '▤', color: 'blue' }
    ],
    links: [
      { id: 'estudiantes-coordinacion', label: 'Estudiantes', description: 'Consultar seguimiento', icon: '👥', color: 'green' },
      { id: 'profesores-coordinacion', label: 'Profesores', description: 'Ver equipo docente', icon: '♙', color: 'purple' },
      { id: 'observaciones-coordinacion', label: 'Observaciones', description: 'Consultar seguimientos', icon: '▤', color: 'blue' },
      { id: 'tutorias-coordinacion', label: 'Tutorías', description: 'Consultar agenda', icon: '▣', color: 'yellow' },
      { id: 'asistencia-coordinacion', label: 'Asistencia', description: 'Consultar asistencia de tutorías', icon: '✓', color: 'purple' }
    ]
  }
}

const role = computed(() => props.session.role || 'docente')
const studentCode = computed(() => props.session.demoCode || 'EST-1-03')
const teacherCode = computed(() => props.session.demoCode || 'DOC-07')
const roleNames = { estudiante: 'Estudiante', docente: 'Docente', preceptor: 'Preceptoría', director: 'Dirección', coordinador: 'Coordinación' }
const roleName = computed(() => roleNames[role.value] || 'Institución')
const studentCount = computed(() => props.demoData.students.length)
const teacherCount = computed(() => props.demoData.teachers.length)
const currentStudent = computed(() => props.demoData.students.find((item) => item.code === studentCode.value))
const currentTeacher = computed(() => props.demoData.teachers.find((item) => item.code === teacherCode.value))
const teacherAssignments = computed(() => props.demoData.subjectAssignments.filter((item) => item.teacherCode === teacherCode.value))
const teacherCourseYears = computed(() => new Set(teacherAssignments.value.map((item) => item.year)))
const teacherStudents = computed(() => props.demoData.students.filter((item) => teacherCourseYears.value.has(item.year)))
const teacherTutorings = computed(() => props.demoData.tutorings.filter((item) => item.teacherCode === teacherCode.value))
const teacherCitations = computed(() => props.demoData.citations.filter((item) => item.teacherCode === teacherCode.value))
const pendingCitationCount = computed(() => (role.value === 'docente' ? teacherCitations.value : props.demoData.citations)
  .filter((item) => item.status === 'Pendiente').length)
const now = new Date()
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
const upcomingTutorings = computed(() => {
  const source = role.value === 'docente'
    ? teacherTutorings.value
    : role.value === 'estudiante'
      ? props.demoData.tutorings.filter((item) => item.studentCode === studentCode.value)
      : props.demoData.tutorings
  return source.filter((item) => item.date >= today && ['Programada', 'Pendiente'].includes(item.status))
})
const upcomingTutoringCount = computed(() => upcomingTutorings.value.length)
const decidedTutoringAttendance = computed(() => props.demoData.tutorings
  .filter((item) => ['Presente', 'Ausente'].includes(item.attendanceStatus)))
const attendancePercent = computed(() => {
  if (!decidedTutoringAttendance.value.length) return 0
  const present = decidedTutoringAttendance.value.filter((item) => item.attendanceStatus === 'Presente').length
  return Math.round((present / decidedTutoringAttendance.value.length) * 100)
})
const studentAttendancePercent = computed(() => {
  if (!currentStudent.value) return 0
  const records = props.demoData.tutorings.filter((item) => (
    item.studentCode === currentStudent.value.code
    && ['Presente', 'Ausente'].includes(item.attendanceStatus)
  ))
  if (!records.length) return 0
  return Math.round((records.filter((item) => item.attendanceStatus === 'Presente').length / records.length) * 100)
})
const dynamicStats = computed(() => ({
  docente: [teacherStudents.value.length, upcomingTutoringCount.value, pendingCitationCount.value, new Set(teacherAssignments.value.map((item) => item.subjectId)).size],
  preceptor: [studentCount.value, `${attendancePercent.value}%`, upcomingTutoringCount.value, props.demoData.observations.length],
  director: [studentCount.value, teacherCount.value, `${attendancePercent.value}%`, props.demoData.citations.length],
  coordinador: [studentCount.value, teacherCount.value, props.demoData.tutorings.length, props.demoData.observations.length]
}))
const dashboard = computed(() => {
  const config = dashboards[role.value] || dashboards.docente
  const values = dynamicStats.value[role.value] || dynamicStats.value.docente
  return {
    ...config,
    stats: config.stats.map((stat, index) => ({ ...stat, value: values[index] }))
  }
})
const pageTitle = computed(() => props.page === 'inicio' ? dashboard.value.title : (pageInfo[props.page]?.title || 'Gestión institucional'))
const pageDescription = computed(() => {
  if (props.page !== 'inicio') return pageInfo[props.page]?.description || ''
  const identity = role.value === 'estudiante' && currentStudent.value
    ? `Perfil de muestra: ${currentStudent.value.name} (${currentStudent.value.code}). `
    : role.value === 'docente' && currentTeacher.value
      ? `Perfil docente de muestra: ${currentTeacher.value.name} (${currentTeacher.value.code}). `
    : ''
  return `Hola, ${props.session.name || roleName.value}. ${identity}${pageInfo.inicio.description}`
})
const isStudentList = computed(() => props.page.startsWith('estudiantes-'))
const search = ref('')
const yearFilter = ref('Todos')
const statusFilter = ref('Todos')
const years = [1, 2, 3, 4, 5, 6]

const records = computed(() => {
  if (isStudentList.value) {
    return props.page === 'estudiantes-docente' ? teacherStudents.value : props.demoData.students
  }
  return props.demoData.teachers
})
const filteredRecords = computed(() => records.value.filter((record) => {
  const matchesSearch = `${record.name} ${record.area || ''} ${record.teacher || ''} ${record.followUp}`.toLocaleLowerCase('es').includes(search.value.trim().toLocaleLowerCase('es'))
  const matchesYear = yearFilter.value === 'Todos' || String(record.year) === String(yearFilter.value)
  return matchesSearch && (!isStudentList.value || matchesYear)
}))

const studentAgenda = computed(() => upcomingTutorings.value.slice(0, 3))
const tutorings = computed(() => props.demoData.tutorings)
const filteredTutoring = computed(() => tutorings.value.filter((item) => statusFilter.value === 'Todos' || item.status === statusFilter.value))
const observations = computed(() => props.demoData.observations)

function initials(name) {
  return name.split(' ').map((part) => part[0]).slice(0, 2).join('').toLocaleUpperCase('es')
}

function formatDate(value) {
  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}

function statusClass(status) {
  return status === 'Realizada' ? 'status-active' : status === 'Programada' ? 'status-follow' : 'status-pending'
}
</script>

<style scoped>
.portal-page {
  min-height: 100vh;
  margin: calc(-1 * clamp(1rem, 3vw, 2rem));
  padding: 38px clamp(20px, 5vw, 64px);
  background: #faf5ec;
  color: #231f2c;
  font-family: Arial, Helvetica, sans-serif;
}

.portal-content {
  width: min(100%, 1160px);
  margin: 0 auto;
}

.page-heading,
.card-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.page-heading {
  padding-bottom: 24px;
  border-bottom: 1px solid rgb(35 31 44 / 14%);
}

.eyebrow,
.section-label {
  color: #6b9a55;
  font-size: 12px;
  font-weight: 700;
}

.page-heading h1 {
  margin: 9px 0 5px;
  font-size: 32px;
  font-style: italic;
}

.subtitle {
  margin: 0;
  color: #6b6577;
  font-size: 14px;
}

.heading-mark {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  place-items: center;
  border: 1.5px solid #231f2c;
  border-radius: 50%;
  background: #faebc7;
  font-size: 22px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-top: 24px;
}

.stat-card {
  display: flex;
  min-height: 150px;
  flex-direction: column;
  align-items: flex-start;
  padding: 17px;
  border: 1.5px solid #231f2c;
  border-radius: 15px;
}

.stat-card.green,
.quick-card.green {
  background: #e2eeda;
}

.stat-card.purple,
.quick-card.purple {
  background: #f4eefb;
}

.stat-card.yellow,
.quick-card.yellow {
  background: #faebc7;
}

.stat-card.blue,
.quick-card.blue {
  background: #dceef9;
}

.stat-icon {
  margin-bottom: 8px;
  font-size: 19px;
}

.stat-card small {
  font-size: 11px;
  font-weight: 700;
}

.stat-card strong {
  margin-top: 3px;
  font-size: 28px;
}

.stat-card > span:last-child {
  margin-top: 3px;
  color: #6b6577;
  font-size: 11px;
}

.portal-card {
  margin-top: 23px;
  padding: 23px;
  border: 1.5px solid #231f2c;
  border-radius: 16px;
  background: #fffdf9;
}

.card-heading h2,
.portal-card > h2 {
  margin: 6px 0 0;
  font-size: 20px;
  font-style: italic;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.quick-card {
  display: flex;
  min-height: 130px;
  flex-direction: column;
  align-items: flex-start;
  gap: 7px;
  padding: 15px;
  border: 1.5px solid #231f2c;
  border-radius: 12px;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.quick-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgb(35 31 44 / 10%);
}

.quick-card > span {
  font-size: 21px;
}

.quick-card strong {
  font-size: 13px;
}

.quick-card small {
  color: #6b6577;
  font-size: 11px;
}

.sample-note {
  margin: 17px 0 0;
  color: #827b86;
  font-size: 11px;
}

.feedback-message {
  margin: 14px 0 0;
  color: #46733c;
  font-size: 12px;
  font-weight: 700;
}

.student-stats {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.list-row,
.observation-row {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 15px 0;
  border-bottom: 1px solid rgb(35 31 44 / 10%);
}

.list-row:last-of-type {
  border-bottom: 0;
}

.row-icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border: 1px solid rgb(35 31 44 / 15%);
  border-radius: 10px;
}

.row-icon.green {
  background: #e2eeda;
}

.row-icon.purple {
  background: #f4eefb;
}

.row-copy {
  display: grid;
  flex: 1;
  gap: 5px;
}

.row-copy strong {
  font-size: 13px;
}

.row-copy small,
.row-date {
  color: #6b6577;
  font-size: 11px;
}

.row-date {
  text-align: right;
}

.count-badge {
  padding: 6px 10px;
  border-radius: 99px;
  background: #e2eeda;
  color: #46733c;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.toolbar {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin: 19px 0 14px;
}

.search-box,
.filter-field,
.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.search-box {
  position: relative;
  flex: 1;
}

.search-box > span {
  position: absolute;
  top: 8px;
  left: 11px;
  color: #6b6577;
  font-size: 20px;
}

.search-box input,
.filter-field select,
.field input,
.field select {
  min-height: 40px;
  padding: 0 11px;
  border: 1px solid #c9c2b7;
  border-radius: 8px;
  background: #fffdf9;
  color: #231f2c;
  font: inherit;
  font-size: 12px;
}

.search-box input {
  width: 100%;
  padding-left: 38px;
}

.filter-field {
  min-width: 130px;
}

.filter-field > span,
.field > span {
  color: #6b6577;
  font-size: 11px;
  font-weight: 700;
}

.table-scroll {
  overflow-x: auto;
  border: 1px solid rgb(35 31 44 / 14%);
  border-radius: 10px;
}

table {
  width: 100%;
  min-width: 660px;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  padding: 12px;
  border-bottom: 1px solid rgb(35 31 44 / 9%);
  font-size: 12px;
}

th {
  background: #f5efe4;
  color: #5f5965;
  font-size: 11px;
}

tbody tr:last-child td {
  border-bottom: 0;
}

.person-cell {
  display: flex;
  align-items: center;
  gap: 9px;
}

.avatar {
  display: grid;
  width: 29px;
  height: 29px;
  flex: 0 0 29px;
  place-items: center;
  border: 1px solid #231f2c;
  border-radius: 50%;
  background: #dceef9;
  font-size: 9px;
  font-weight: 700;
}

.status-badge {
  display: inline-block;
  padding: 5px 8px;
  border-radius: 99px;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}

.status-active {
  background: #e2eeda;
  color: #46733c;
}

.status-follow,
.status-pending {
  background: #faebc7;
  color: #765915;
}

.table-secondary {
  display: block;
  margin-top: 4px;
  color: #6b6577;
}

.empty-cell {
  padding: 25px;
  color: #6b6577;
  text-align: center;
}

.action-link {
  padding: 6px 8px;
  border: 1px solid #c9c2b7;
  border-radius: 7px;
  background: #fffdf9;
  color: #46733c;
  font: inherit;
  font-size: 10px;
  cursor: pointer;
}

.observation-form {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 13px;
  margin: 20px 0;
  padding: 16px;
  border-radius: 11px;
  background: #faf5ec;
}

.observation-description {
  grid-column: 1 / 3;
}

.primary-button {
  align-self: end;
  min-height: 40px;
  padding: 0 13px;
  border: 1.5px solid #231f2c;
  border-radius: 8px;
  background: #e2eeda;
  color: #231f2c;
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.type-tag {
  margin-left: 5px;
  padding: 3px 6px;
  border-radius: 99px;
  background: #f4eefb;
  color: #6c4b9c;
  font-size: 9px;
  font-style: normal;
}

.remove-button {
  width: 29px;
  height: 29px;
  border: 1px solid #e5c9c5;
  border-radius: 50%;
  background: #fffdf9;
  color: #914d48;
  font-size: 18px;
  cursor: pointer;
}

@media (max-width: 820px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .quick-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .portal-page {
    padding: 26px 16px;
  }

  .page-heading h1 {
    font-size: 27px;
  }

  .stats-grid,
  .student-stats {
    grid-template-columns: 1fr 1fr;
  }

  .portal-card {
    padding: 17px;
  }

  .toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .observation-form {
    grid-template-columns: 1fr;
  }

  .observation-description {
    grid-column: auto;
  }
}
</style>
