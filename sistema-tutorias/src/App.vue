<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import Login from './components/login.vue'
import Sidebar from './components/sidebar.vue'
import NuevaCitacion from './components/nuevacitacion.vue'
import MisCitaciones from './components/miscitaciones.vue'
import Materias from './components/Materias.vue'
import SistemaPreceptoria from './components/SistemaPreceptoria.vue'
import EstudiantesCoordinacion from './components/EstudiantesCoordinacion.vue'
import ReportesDireccion from './components/ReportesDireccion.vue'
import ReporteDocentes from './components/ReporteDocentes.vue'
import MiPerfil from './components/MiPerfil.vue'
import HorarioTutorias from './components/HorarioTutorias.vue'
import Configuracion from './components/AjustesConfiguracion.vue'
import PaginasInstitucionales from './components/PaginasInstitucionales.vue'
import { supabase } from './lib/supabase'
import { createEmptyDemoData, loadDemoData } from './lib/demoData'
import {
  LOCAL_DEMO_STORAGE_KEY,
  createLocalCitationRecords,
  mergeLocalDemoChanges,
  resetLocalDemoChanges,
  saveLocalTutoringAttendance,
  saveLocalCitation
} from './lib/localDemoStore'

const roleSections = {
  estudiante: ['inicio'],
  docente: ['inicio', 'perfil-docente', 'nueva-citacion', 'mis-citaciones', 'asistencia-docente', 'materias', 'estudiantes-docente', 'horarios', 'reporte-docente', 'configuracion'],
  director: ['inicio', 'estudiantes-direccion', 'profesores-direccion', 'reportes', 'configuracion'],
  coordinador: ['inicio', 'estudiantes-coordinacion', 'profesores-coordinacion', 'observaciones-coordinacion', 'tutorias-coordinacion', 'asistencia-coordinacion', 'configuracion'],
  preceptor: ['inicio', 'asistencia', 'estudiantes-preceptoria', 'tutorias-preceptoria', 'configuracion']
}
const testerProfiles = {
  estudiante: { role: 'estudiante', demoCode: 'EST-1-03', name: 'Andres Morillo' },
  docente: { role: 'docente', demoCode: 'DOC-07', name: 'Luis Siccardi' },
  preceptor: { role: 'preceptor', demoCode: '', name: 'Micaela Sacci' },
  coordinador: { role: 'coordinador', demoCode: '', name: 'Maria Luz Lucero' },
  director: { role: 'director', demoCode: '', name: 'Josefina Gomez' }
}
const session = ref(null)
const demoData = ref(createEmptyDemoData())
const baseDemoData = ref(createEmptyDemoData())
const isDataLoading = ref(false)
const dataError = ref('')
const authProfileError = ref('')
const localActionMessage = ref('')
const localActionError = ref(false)
const currentSection = ref('inicio')
const isWorkspaceVisible = ref(false)
const sectionViews = {
  inicio: PaginasInstitucionales,
  'nueva-citacion': NuevaCitacion,
  'mis-citaciones': MisCitaciones,
  'asistencia-docente': SistemaPreceptoria,
  materias: Materias,
  asistencia: SistemaPreceptoria,
  'asistencia-coordinacion': SistemaPreceptoria,
  'perfil-docente': MiPerfil,
  'reporte-docente': ReporteDocentes,
  'estudiantes-coordinacion': EstudiantesCoordinacion,
  reportes: ReportesDireccion,
  horarios: HorarioTutorias,
  configuracion: Configuracion
}
const normalizedRole = computed(() => normalizeRole(session.value?.role))
const activeSectionView = computed(() => sectionViews[currentSection.value] ?? PaginasInstitucionales)

let authSubscription
let activeUserId = null
let dataRequestId = 0
let profileRequestId = 0

onMounted(async () => {
  window.addEventListener('storage', handleLocalStorageChange)
  if (!supabase) return

  const { data } = supabase.auth.onAuthStateChange((event, authSession) => {
    if (event === 'PASSWORD_RECOVERY') {
      profileRequestId += 1
      session.value = null
      isWorkspaceVisible.value = false
      authProfileError.value = ''
      clearDemoData()
      return
    }

    if (authSession) {
      window.setTimeout(() => {
        void startSession(authSession.user)
      }, 0)
      return
    }

    profileRequestId += 1
    session.value = null
    isWorkspaceVisible.value = false
    currentSection.value = 'inicio'
    authProfileError.value = ''
    clearDemoData()
  })
  authSubscription = data.subscription

  const { data: sessionData, error } = await supabase.auth.getSession()
  if (error) {
    console.error('No se pudo recuperar la sesión de Supabase.', error)
    return
  }
  if (sessionData.session) void startSession(sessionData.session.user)
})

onUnmounted(() => {
  authSubscription?.unsubscribe()
  window.removeEventListener('storage', handleLocalStorageChange)
})

function normalizeRole(role) {
  const normalized = String(role ?? 'docente').toLocaleLowerCase('es')
  const aliases = {
    alumno: 'estudiante',
    directivo: 'director',
    coordinacion: 'coordinador',
    'coordinación': 'coordinador'
  }
  const canonical = aliases[normalized] || normalized
  return roleSections[canonical] ? canonical : 'docente'
}

function navigateTo(section) {
  const allowedSections = roleSections[normalizedRole.value] ?? roleSections.docente
  if (!allowedSections.includes(section)) {
    currentSection.value = 'inicio'
    return
  }
  currentSection.value = section
  isWorkspaceVisible.value = true
  window.scrollTo(0, 0)
}

function getTesterProfile() {
  if (!import.meta.env.DEV) return null

  const requestedRole = new URLSearchParams(window.location.search).get('tester')?.toLocaleLowerCase('es')
  return testerProfiles[requestedRole] || null
}

async function startSession(user) {
  const requestId = ++profileRequestId
  const email = (user.email || '').trim().toLowerCase()
  authProfileError.value = ''

  if (!supabase || !email) {
    authProfileError.value = 'No se pudo identificar la cuenta autenticada.'
    return
  }

  try {
    const { data: profile, error } = await supabase
      .from('demo_usuarios')
      .select('nombre, role, demo_code')
      .eq('email', email)
      .maybeSingle()

    if (requestId !== profileRequestId) return
    if (error) throw error
    if (!profile) {
      session.value = null
      isWorkspaceVisible.value = false
      clearDemoData()
      authProfileError.value = `La cuenta ${email} no tiene un perfil de demo asignado. Revisá que figure en demo_usuarios y volvé a cargar la página.`
      return
    }

    const testerProfile = getTesterProfile()
    session.value = {
      name: testerProfile?.name || profile.nombre,
      email,
      authEmail: email,
      role: testerProfile?.role || normalizeRole(profile.role),
      demoCode: testerProfile ? testerProfile.demoCode : (profile.demo_code || ''),
      testerPreview: Boolean(testerProfile)
    }
    currentSection.value = 'inicio'
    isWorkspaceVisible.value = true
    window.scrollTo(0, 0)
    if (activeUserId !== user.id) {
      activeUserId = user.id
      void refreshDemoData()
    }
  } catch (error) {
    if (requestId !== profileRequestId) return
    console.error('No se pudo cargar el perfil de demostración.', error)
    session.value = null
    isWorkspaceVisible.value = false
    clearDemoData()
    authProfileError.value = `No se pudo cargar el perfil de demostración: ${error.message}`
  }
}

async function refreshDemoData() {
  const requestId = ++dataRequestId
  isDataLoading.value = true
  dataError.value = ''

  try {
    baseDemoData.value = await loadDemoData()
    demoData.value = mergeLocalDemoChanges(baseDemoData.value)
  } catch (error) {
    if (requestId !== dataRequestId) return
    console.error('No se pudieron cargar los datos de demostración.', error)
    demoData.value = createEmptyDemoData()
    dataError.value = error.message || 'No se pudieron cargar los datos de Supabase.'
  } finally {
    if (requestId === dataRequestId) isDataLoading.value = false
  }
}

function clearDemoData() {
  activeUserId = null
  dataRequestId += 1
  baseDemoData.value = createEmptyDemoData()
  demoData.value = createEmptyDemoData()
  isDataLoading.value = false
  dataError.value = ''
  localActionMessage.value = ''
  localActionError.value = false
}

function handleLocalStorageChange(event) {
  if (event.key !== LOCAL_DEMO_STORAGE_KEY && event.key !== null) return
  refreshLocalDemoView()
}

function refreshLocalDemoView() {
  try {
    demoData.value = mergeLocalDemoChanges(baseDemoData.value)
  } catch (error) {
    showLocalActionMessage(error.message, true)
  }
}

function handleCreateCitation(form) {
  try {
    const { citation, tutorings } = createLocalCitationRecords(form)
    saveLocalCitation(citation, tutorings)
    demoData.value = mergeLocalDemoChanges(baseDemoData.value)
    showLocalActionMessage('Citación creada y guardada en este navegador; no se escribió en Supabase.')
    navigateTo('mis-citaciones')
  } catch (error) {
    showLocalActionMessage(error.message || 'No se pudo guardar la citación local.', true)
  }
}

function handleTutoringAttendanceUpdate({ id, status }) {
  if (session.value?.role !== 'docente') {
    showLocalActionMessage('Solo el docente puede registrar asistencia de tutorías.', true)
    return
  }

  try {
    saveLocalTutoringAttendance(id, status)
    demoData.value = mergeLocalDemoChanges(baseDemoData.value)
    showLocalActionMessage('Asistencia de la tutoría actualizada en este navegador; no se escribió en Supabase.')
  } catch (error) {
    showLocalActionMessage(error.message || 'No se pudo guardar la asistencia local.', true)
  }
}

function handleResetLocalDemo() {
  if (!window.confirm('Se borrarán las citaciones y los cambios de asistencia guardados en este navegador. Los datos de Supabase no se modificarán. ¿Continuar?')) {
    return
  }

  try {
    resetLocalDemoChanges()
    demoData.value = mergeLocalDemoChanges(baseDemoData.value)
    showLocalActionMessage('Se eliminaron los cambios locales. Los datos base de Supabase siguen intactos.')
  } catch (error) {
    showLocalActionMessage(error.message || 'No se pudieron borrar los cambios locales.', true)
  }
}

function showLocalActionMessage(message, isError = false) {
  localActionMessage.value = message
  localActionError.value = isError
}

async function logout() {
  if (!supabase) return

  try {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('No se pudo cerrar la sesión de Supabase.', error)
      window.alert(`No se pudo cerrar la sesión: ${error.message}`)
      return
    }
    window.scrollTo(0, 0)
  } catch (error) {
    console.error('No se pudo conectar con Supabase para cerrar la sesión.', error)
    window.alert('No se pudo conectar con Supabase para cerrar la sesión. Intentá de nuevo.')
  }
}
</script>

<template>
  <div class="app">

    <div v-show="!isWorkspaceVisible" class="auth-view">
      <Login @iniciar-sesion="startSession" />
      <p v-if="authProfileError" class="data-notice data-error auth-profile-error" role="alert">
        {{ authProfileError }}
      </p>
    </div>
    <div v-if="isWorkspaceVisible" class="layout">
      <Sidebar
        :active-view="currentSection"
        :role="normalizedRole"
        @navigate="navigateTo"
        @logout="logout"
      />

      <main class="contenido">
        <p v-if="session.testerPreview" class="tester-notice" role="status">
          Perfil de prueba local: {{ session.role }}. La cuenta autenticada sigue siendo {{ session.authEmail }}; no se inició sesión como otra persona.
        </p>
        <p
          v-if="localActionMessage"
          class="data-notice"
          :class="{ 'data-error': localActionError }"
          :role="localActionError ? 'alert' : 'status'"
        >
          {{ localActionMessage }}
        </p>
        <p v-if="isDataLoading" class="data-notice" role="status">Cargando datos de demostración…</p>
        <div v-else-if="dataError" class="data-notice data-error" role="alert">
          {{ dataError }}
          <button type="button" class="retry-data" @click="refreshDemoData">Reintentar</button>
        </div>
        <component
          :is="activeSectionView"
          v-if="activeSectionView"
          :page="currentSection"
          :session="session"
          :demo-data="demoData"
          :data-loading="isDataLoading"
          :data-error="dataError"
          @cancelar="navigateTo('inicio')"
          @crear-citacion="handleCreateCitation"
          @actualizar-asistencia-tutoria="handleTutoringAttendanceUpdate"
          @reset-local-demo="handleResetLocalDemo"
          @logout="logout"
          @refresh-data="refreshDemoData"
        />

      </main>
    </div>

  </div>
</template>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body,
#app {
  margin: 0;
  padding: 0;
  width: 100%;
  min-width: 0;
  min-height: 100vh;
}

body {
  overflow-x: hidden;
}

.app {
  width: 100%;
  min-width: 0;
}

/* Layout general */
.layout {
  width: 100%;
  min-width: 0;
  min-height: 100vh;
  padding-left: 250px;

  display: flex;
  align-items: stretch;
}

/* Contenido situado al lado de la sidebar */
.contenido {
  flex: 1 1 auto;
  min-width: 0;
  width: auto;

  padding: clamp(1rem, 3vw, 2rem);
}

.data-notice {
  margin: 0 0 1rem;
  padding: 0.75rem 1rem;
  border: 1px solid #d5c9e8;
  border-radius: 0.75rem;
  background: #f4eefb;
  color: #49376a;
  font-size: 0.9rem;
}

.auth-profile-error {
  margin: 0 1.5rem 1rem;
}

.tester-notice {
  margin: 0 0 1rem;
  padding: 0.75rem 1rem;
  border: 1px solid #e5b54c;
  border-radius: 0.75rem;
  background: #fff7dd;
  color: #624814;
  font-size: 0.9rem;
}

.data-error {
  border-color: #e6b9b5;
  background: #fff0ee;
  color: #8d3932;
}

.retry-data {
  margin-left: 0.75rem;
  padding: 0.35rem 0.65rem;
  border: 1px solid currentColor;
  border-radius: 0.5rem;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.section-placeholder {
  padding: 2rem;
  color: #2c3e50;
}

.section-placeholder h1 {
  margin: 0 0 0.75rem;
}

.section-placeholder p {
  color: #64748b;
}

/* Evita que el contenido rompa el ancho */
.contenido > * {
  max-width: 100%;
}

.contenido > .attendance-page,
.contenido > .students-page,
.contenido > .reports-page,
.contenido > .profile-page {
  max-width: none;
}

/* Pantallas estrechas */
@media (max-width: 700px) {
  .layout {
    flex-direction: column;
    padding-left: 0;
  }

  .contenido {
    width: 100%;
  }
}
</style>
