<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import Login from './components/login.vue'
import Register from './components/register.vue'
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

const roleSections = {
  estudiante: ['inicio'],
  docente: ['inicio', 'perfil-docente', 'nueva-citacion', 'mis-citaciones', 'materias', 'estudiantes-docente', 'horarios', 'reporte-docente', 'configuracion'],
  director: ['inicio', 'estudiantes-direccion', 'profesores-direccion', 'reportes', 'configuracion'],
  coordinador: ['inicio', 'estudiantes-coordinacion', 'profesores-coordinacion', 'observaciones-coordinacion', 'tutorias-coordinacion', 'configuracion'],
  preceptor: ['inicio', 'asistencia', 'estudiantes-preceptoria', 'tutorias-preceptoria', 'configuracion']
}
const session = ref(null)
const demoData = ref(createEmptyDemoData())
const isDataLoading = ref(false)
const dataError = ref('')
const isRegistering = ref(false)
const currentSection = ref('inicio')
const isWorkspaceVisible = ref(false)
const sectionViews = {
  inicio: PaginasInstitucionales,
  'nueva-citacion': NuevaCitacion,
  'mis-citaciones': MisCitaciones,
  materias: Materias,
  asistencia: SistemaPreceptoria,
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

onMounted(async () => {
  if (!supabase) return

  const { data } = supabase.auth.onAuthStateChange((event, authSession) => {
    if (event === 'PASSWORD_RECOVERY') {
      session.value = null
      isWorkspaceVisible.value = false
      clearDemoData()
      return
    }

    if (authSession) {
      startSession(authSession.user)
      return
    }

    session.value = null
    isWorkspaceVisible.value = false
    currentSection.value = 'inicio'
    clearDemoData()
  })
  authSubscription = data.subscription

  const { data: sessionData, error } = await supabase.auth.getSession()
  if (error) {
    console.error('No se pudo recuperar la sesión de Supabase.', error)
    return
  }
  if (sessionData.session) startSession(sessionData.session.user)
})

onUnmounted(() => authSubscription?.unsubscribe())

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

function startSession(user) {
  const email = user.email || ''
  const metadata = user.user_metadata || {}
  session.value = {
    name: metadata.full_name || metadata.name || email.split('@')[0] || 'Usuario',
    email,
    role: normalizeRole(metadata.role)
  }
  currentSection.value = 'inicio'
  isWorkspaceVisible.value = true
  window.scrollTo(0, 0)
  if (activeUserId !== user.id) {
    activeUserId = user.id
    void refreshDemoData()
  }
}

function handleAccountCreated(user) {
  isRegistering.value = false
  startSession(user)
}

async function refreshDemoData() {
  const requestId = ++dataRequestId
  isDataLoading.value = true
  dataError.value = ''

  try {
    demoData.value = await loadDemoData()
  } catch (error) {
    if (requestId !== dataRequestId) return
    console.error('No se pudieron cargar los datos de demostración desde Supabase.', error)
    demoData.value = createEmptyDemoData()
    dataError.value = error.message || 'No se pudieron cargar los datos de Supabase.'
  } finally {
    if (requestId === dataRequestId) isDataLoading.value = false
  }
}

function clearDemoData() {
  activeUserId = null
  dataRequestId += 1
  demoData.value = createEmptyDemoData()
  isDataLoading.value = false
  dataError.value = ''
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
      <Login
        v-if="!isRegistering"
        @iniciar-sesion="startSession"
        @crear-cuenta="isRegistering = true"
      />
      <Register
        v-else
        @cambiar-a-login="isRegistering = false"
        @cuenta-creada="handleAccountCreated"
      />
    </div>
    <div v-if="isWorkspaceVisible" class="layout">
      <Sidebar
        :active-view="currentSection"
        :role="normalizedRole"
        @navigate="navigateTo"
        @logout="logout"
      />

      <main class="contenido">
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
