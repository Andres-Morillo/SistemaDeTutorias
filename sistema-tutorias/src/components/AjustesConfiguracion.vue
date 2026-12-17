<template>
  <section class="settings-page" aria-labelledby="settings-title">
    <main class="settings-content">
      <header class="topbar">
        <div>
          <span class="eyebrow">Tu espacio de trabajo</span>
          <h1 id="settings-title">Configuración</h1>
          <p>Consultá el estado de la cuenta en modo de solo lectura.</p>
        </div>
        <span class="heading-mark" aria-hidden="true">⚙</span>
      </header>

      <div class="settings-list">
        <section
          v-for="section in sections"
          :key="section.id"
          class="settings-card"
          :class="{ 'is-open': openSection === section.id }"
        >
          <button
            class="settings-trigger"
            type="button"
            :aria-expanded="openSection === section.id"
            :aria-controls="`${section.id}-panel`"
            @click="toggleSection(section.id)"
          >
            <span class="section-icon" :class="section.color" aria-hidden="true">
              {{ section.icon }}
            </span>
            <span class="section-copy">
              <strong>{{ section.title }}</strong>
              <small v-if="section.subtitle">{{ section.subtitle }}</small>
              <small v-else>{{ section.description }}</small>
            </span>
            <span class="chevron" aria-hidden="true">
              {{ openSection === section.id ? '−' : '+' }}
            </span>
          </button>

          <div
            v-if="openSection === section.id"
            :id="`${section.id}-panel`"
            class="settings-panel"
          >
            <div
              v-if="section.id === 'cuenta'"
              class="account-form"
            >
              <label class="field">
                <span>Nombre completo</span>
                <input :value="account.name" type="text" autocomplete="name" readonly />
              </label>
              <label class="field">
                <span>Correo electrónico</span>
                <input :value="account.email" type="email" autocomplete="email" readonly />
              </label>
              <label class="field">
                <span>Rol</span>
                <input :value="account.role" type="text" readonly />
              </label>
              <p class="demo-note">Los datos de cuenta se consultan desde la sesión; no se pueden editar en esta demostración.</p>
            </div>

            <div
              v-else-if="section.id === 'contrasena'"
              class="panel-content"
            >
              <p class="demo-note">
                La administración de credenciales está deshabilitada en el modo de solo lectura.
              </p>
            </div>

            <div v-else-if="section.id === 'notificaciones'" class="panel-content">
              <label class="toggle-row">
                <span><strong>Notificaciones por correo</strong><small>Recibí avisos en {{ account.email || 'tu correo' }}.</small></span>
                <input :checked="notifications.email" type="checkbox" disabled />
              </label>
              <label class="toggle-row">
                <span><strong>Recordatorios de tutorías</strong><small>Un aviso antes de tus próximas tutorías.</small></span>
                <input :checked="notifications.reminders" type="checkbox" disabled />
              </label>
              <label class="field">
                <span>Horario para recibir avisos</span>
                <select :value="notifications.deliveryTime" disabled>
                  <option value="anytime">A cualquier hora</option>
                  <option value="morning">Por la mañana (08:00–12:00)</option>
                  <option value="afternoon">Por la tarde (12:00–18:00)</option>
                </select>
              </label>
              <p class="demo-note">
                Estas opciones son ilustrativas; el envío de notificaciones no está conectado.
              </p>
              <p class="demo-note">Estas preferencias son ilustrativas y no se guardan.</p>
            </div>

            <div v-else-if="section.id === 'preferencias'" class="panel-content">
              <label class="field preference-field">
                <span>Idioma de la interfaz</span>
                <select :value="preferences.language" disabled>
                  <option value="es-AR">Español (Argentina)</option>
                  <option value="es">Español</option>
                </select>
              </label>
              <label class="toggle-row">
                <span><strong>Confirmar antes de cerrar sesión</strong><small>Mostrar un aviso antes de salir de tu cuenta.</small></span>
                <input :checked="preferences.confirmLogout" type="checkbox" disabled />
              </label>
              <p class="demo-note">
                Estas opciones son ilustrativas; no se guardan en este navegador.
              </p>
            </div>

            <div v-else class="panel-content security-content">
              <div class="security-status">
                <span class="security-check" aria-hidden="true">✓</span>
                <span><strong>Sesión activa</strong><small>Conectado como {{ account.email || 'usuario' }}.</small></span>
              </div>
              <p class="demo-note">
                La verificación en dos pasos y el historial de accesos no están disponibles en este
                prototipo.
              </p>
              <button class="secondary-button" type="button" @click="requestLogout">
                Cerrar sesión en este dispositivo
              </button>
            </div>
          </div>
        </section>
      </div>

      <section class="local-reset-card" aria-labelledby="local-reset-title">
        <div>
          <h2 id="local-reset-title">Cambios locales de la demo</h2>
          <p>Las citaciones y asistencias de prueba se guardan solo en este navegador.</p>
        </div>
        <button class="secondary-button" type="button" @click="emit('reset-local-demo')">
          Restablecer cambios locales
        </button>
      </section>
    </main>
  </section>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  session: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['logout', 'reset-local-demo'])
const openSection = ref('cuenta')
const account = {
  name: props.session.name || '',
  email: props.session.email || '',
  role: props.session.role || 'docente'
}

const sections = [
  { id: 'cuenta', title: 'Datos de la cuenta', subtitle: 'Consultar información de sesión', icon: '♙', color: 'green' },
  { id: 'contrasena', title: 'Credenciales', subtitle: 'Administración deshabilitada', icon: '⚿', color: 'yellow' },
  { id: 'notificaciones', title: 'Notificaciones', subtitle: 'Preferencias ilustrativas', icon: '♧', color: 'blue' },
  { id: 'preferencias', title: 'Preferencias', description: 'Elegí cómo querés usar la aplicación', icon: '☷', color: 'purple' },
  { id: 'seguridad', title: 'Seguridad', description: 'Revisá el estado de tu sesión', icon: '◇', color: 'pink' }
]

const notifications = {
  email: true,
  reminders: true,
  deliveryTime: 'anytime'
}
const preferences = {
  language: 'es-AR',
  confirmLogout: true
}

function toggleSection(id) {
  openSection.value = openSection.value === id ? '' : id
}

function requestLogout() {
  emit('logout')
}
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  margin: calc(-1 * clamp(1rem, 3vw, 2rem));
  padding: 38px clamp(20px, 5vw, 64px);
  background: #faf5ec;
  color: #231f2c;
  font-family: Arial, Helvetica, sans-serif;
}

.settings-content {
  width: min(100%, 1000px);
  margin: 0 auto;
}

.topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgb(35 31 44 / 14%);
}

.eyebrow {
  color: #6b9a55;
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
  font-size: 21px;
}

.settings-list {
  display: grid;
  gap: 14px;
  margin-top: 24px;
}

.local-reset-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-top: 24px;
  padding: 18px 20px;
  border: 1.5px solid rgb(35 31 44 / 18%);
  border-radius: 15px;
  background: #fffdf9;
}

.local-reset-card h2 {
  margin: 0 0 6px;
  font-size: 15px;
}

.local-reset-card p {
  margin: 0;
  color: #6b6577;
  font-size: 12px;
}

.settings-card {
  overflow: hidden;
  border: 1.5px solid rgb(35 31 44 / 18%);
  border-radius: 15px;
  background: #fffdf9;
}

.settings-card.is-open {
  border-color: rgb(35 31 44 / 45%);
}

.settings-trigger {
  display: flex;
  width: 100%;
  min-height: 88px;
  align-items: center;
  gap: 15px;
  padding: 15px 20px;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  font: inherit;
  cursor: pointer;
}

.settings-trigger:hover {
  background: #fffaf0;
}

.settings-trigger:focus-visible,
.primary-button:focus-visible,
.secondary-button:focus-visible {
  outline: 3px solid rgb(107 154 85 / 35%);
  outline-offset: -3px;
}

.section-icon {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border: 1px solid rgb(35 31 44 / 20%);
  border-radius: 12px;
  font-size: 21px;
}

.section-icon.green {
  background: #e2eeda;
  color: #46733c;
}

.section-icon.yellow {
  background: #faebc7;
  color: #765915;
}

.section-icon.blue {
  background: #dceef9;
  color: #366d91;
}

.section-icon.purple {
  background: #f4eefb;
  color: #6c4b9c;
}

.section-icon.pink {
  background: #f6dfec;
  color: #8d4f70;
}

.section-copy {
  display: grid;
  flex: 1;
  gap: 5px;
}

.section-copy strong {
  font-size: 15px;
}

.section-copy small {
  color: #6b6577;
  font-size: 12px;
}

.chevron {
  color: #6b6577;
  font-size: 24px;
}

.settings-panel {
  padding: 0 22px 22px 79px;
  border-top: 1px solid rgb(35 31 44 / 10%);
}

.account-form,
.panel-content {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  padding-top: 19px;
}

.field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 7px;
}

.field > span {
  font-size: 12px;
  font-weight: 700;
}

.field input,
.field select {
  width: 100%;
  min-height: 42px;
  padding: 0 12px;
  border: 1px solid #c9c2b7;
  border-radius: 8px;
  background: #fffdf9;
  color: #231f2c;
  font: inherit;
  font-size: 13px;
}

.field input:focus,
.field select:focus {
  outline: 3px solid rgb(107 154 85 / 18%);
  border-color: #6b9a55;
}

.field input:disabled {
  background: #f4f0e8;
  color: #6b6577;
}

.field.full,
.panel-actions,
.demo-note,
.toggle-row,
.security-status,
.secondary-button {
  grid-column: 1 / -1;
}

.panel-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 15px;
}

.feedback {
  margin: 0;
  color: #46733c;
  font-size: 12px;
  font-weight: 700;
}

.primary-button,
.secondary-button {
  min-height: 40px;
  padding: 0 15px;
  border: 1.5px solid #231f2c;
  border-radius: 9px;
  background: #e2eeda;
  color: #231f2c;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.primary-button span {
  margin-left: 5px;
  font-size: 17px;
}

.demo-note {
  margin: 0;
  padding: 11px 13px;
  border-radius: 8px;
  background: #fff5d8;
  color: #65562f;
  font-size: 12px;
  line-height: 1.5;
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  min-height: 54px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgb(35 31 44 / 9%);
}

.toggle-row > span {
  display: grid;
  gap: 5px;
}

.toggle-row strong,
.security-status strong {
  font-size: 13px;
}

.toggle-row small,
.security-status small {
  color: #6b6577;
  font-size: 11px;
}

.toggle-row input {
  width: 18px;
  height: 18px;
  accent-color: #6b9a55;
  cursor: pointer;
}

.preference-field {
  grid-column: 1 / -1;
  max-width: 360px;
}

.security-status {
  display: flex;
  align-items: center;
  gap: 12px;
}

.security-status > span:last-child {
  display: grid;
  gap: 5px;
}

.security-check {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 50%;
  background: #e2eeda;
  color: #46733c;
  font-weight: 700;
}

.secondary-button {
  justify-self: start;
  background: #fffdf9;
  color: #914d48;
}

.secondary-button:hover {
  background: #f6dfdc;
}

@media (max-width: 600px) {
  .settings-page {
    padding: 26px 16px;
  }

  .topbar h1 {
    font-size: 28px;
  }

  .settings-trigger {
    min-height: 78px;
    gap: 11px;
    padding: 13px;
  }

  .section-icon {
    width: 40px;
    height: 40px;
    flex-basis: 40px;
  }

  .settings-panel {
    padding: 0 14px 18px;
  }

  .account-form,
  .panel-content {
    grid-template-columns: 1fr;
  }

  .field.full,
  .panel-actions,
  .demo-note,
  .toggle-row,
  .security-status,
  .secondary-button,
  .preference-field {
    grid-column: auto;
  }

  .panel-actions {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
