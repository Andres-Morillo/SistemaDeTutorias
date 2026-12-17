<template>
  <div class="attendance-page">
    <main class="content">
      <header class="topbar">
        <div>
          <span class="eyebrow">Seguimiento de tutorías</span>
          <h1>Asistencia</h1>
          <p>Consultá el registro de asistencia de la muestra.</p>
        </div>
        <button class="bell" type="button" aria-label="Notificaciones">♧</button>
      </header>
      <section class="attendance-card">
        <div class="card-heading">
          <div>
            <span class="section-label">Registro diario</span>
            <h2>Control de asistencia</h2>
          </div>
          <span class="status">Solo lectura</span>
        </div>
        <div class="filters">
          <label>Fecha<input v-model="date" type="date" /></label
          ><label
            >Curso<select v-model="course">
              <option v-for="item in demoData.courses" :key="item.id" :value="String(item.year)">{{ item.name }}</option>
            </select></label
          >
        </div>
        <div class="list-heading">
          <span>Estudiante</span><span>Estado</span>
        </div>
        <div v-for="student in students" :key="student.id" class="student-row">
          <span class="student-name"
            ><span class="avatar">{{ initials(student.name) }}</span
            >{{ student.name }}</span
          >
          <span class="attendance-state" :class="student.status.toLocaleLowerCase('es')">{{ student.status }}</span>
        </div>
        <p v-if="students.length === 0" class="empty-state">No hay asistencias para ese curso y fecha.</p>
        <div class="summary">
          <span
            ><b>{{ presentCount }}</b> presentes</span
          ><span
            ><b>{{ absentCount }}</b> ausentes</span
          ><span
            ><b>{{ pendingCount }}</b> pendientes</span
          >
        </div>
        <p class="message" role="note">Los cambios de asistencia están deshabilitados en esta vista de demostración.</p>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";

const props = defineProps({
  demoData: { type: Object, required: true }
})
const date = ref("");
const course = ref("1");
const attendance = computed(() => props.demoData.attendance)
const students = computed(() => attendance.value
  .filter((record) => record.date === date.value && String(record.year) === course.value)
  .map((record) => ({ id: record.id, name: record.student, status: record.status })))
const presentCount = computed(
  () => students.value.filter((student) => student.status === "Presente").length,
);
const absentCount = computed(
  () => students.value.filter((student) => student.status === "Ausente").length,
);
const pendingCount = computed(
  () => students.value.filter((student) => student.status === "Pendiente").length,
);
watch(attendance, (records) => {
  if (!records.some((record) => record.date === date.value)) {
    date.value = records[0]?.date || "";
  }
}, { immediate: true });
const initials = (name) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2);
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
.sidebar {
  width: 266px;
  min-height: 100vh;
  padding: 24px 18px;
  border-right: 2px solid;
  background: #fffdf9;
  display: flex;
  flex-direction: column;
}
.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  color: inherit;
  text-decoration: none;
}
.brand strong {
  display: block;
  font-size: 20px;
}
.brand small,
.contact p {
  display: block;
  margin-top: 3px;
  color: #6b6577;
  font-size: 11px;
}
.logo {
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  border: 2px solid;
  border-radius: 12px;
  background: #dceef9;
}
.menu {
  display: grid;
  gap: 5px;
  margin-top: 42px;
}
.menu a {
  display: flex;
  gap: 12px;
  padding: 11px 12px;
  border-radius: 10px;
  color: #6b6577;
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
}
.menu a.active,
.menu a:hover {
  background: #f4eefb;
  color: #6c4b9c;
}
.contact {
  margin-top: auto;
  padding: 17px;
  border: 1.5px solid;
  border-radius: 13px;
  background: #faf5ec;
  font-size: 12px;
}
.contact b {
  font-size: 14px;
}
.contact p {
  margin: 8px 0;
  font-size: 12px;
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
.bell {
  position: relative;
  width: 40px;
  height: 40px;
  border: 1.5px solid;
  border-radius: 50%;
  background: #fffdf9;
  font-size: 20px;
}
.bell b {
  position: absolute;
  right: -4px;
  top: -5px;
  width: 17px;
  height: 17px;
  border: 1px solid;
  border-radius: 50%;
  background: #e5b54c;
  font-size: 10px;
  line-height: 16px;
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
.list-heading {
  display: grid;
  grid-template-columns: 1fr 320px;
  padding: 21px 8px 11px;
  color: #6b6577;
  font-size: 11px;
  font-weight: 700;
  border-bottom: 1.5px solid;
}
.student-row {
  display: grid;
  grid-template-columns: 1fr 320px;
  align-items: center;
  padding: 15px 8px;
  border-bottom: 1px solid #e7e0d3;
}
.attendance-state {
  justify-self: start;
  padding: 7px 10px;
  border: 1px solid #bfb7aa;
  border-radius: 8px;
  background: #faebc7;
  color: #86651d;
  font-size: 11px;
  font-weight: 700;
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
.empty-state {
  margin: 18px 0 0;
  color: #6b6577;
  font-size: 13px;
}
.student-name {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
}
.avatar {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid;
  border-radius: 50%;
  background: #f4eefb;
  color: #6c4b9c;
  font-size: 10px;
  font-weight: 700;
}
.state-buttons {
  display: flex;
  gap: 6px;
}
.state-buttons button {
  padding: 7px 9px;
  border: 1px solid #bfb7aa;
  border-radius: 8px;
  background: #fffdf9;
  color: #6b6577;
  font-size: 10px;
  cursor: pointer;
}
.state-buttons button.selected {
  border-color: #46733c;
  background: #e2eeda;
  color: #46733c;
  font-weight: 700;
}
.state-buttons button.absent {
  border-color: #a65b55;
  background: #f6dddd;
  color: #914d48;
  font-weight: 700;
}
.state-buttons button.pending {
  border-color: #ad852c;
  background: #faebc7;
  color: #86651d;
  font-weight: 700;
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
.save {
  display: block;
  margin: 25px 0 0 auto;
  padding: 13px 18px;
  border: 1.5px solid;
  border-radius: 10px;
  background: #6b9a55;
  font-weight: 700;
  cursor: pointer;
}
.save span {
  font-size: 18px;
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
  .list-heading,
  .student-row {
    grid-template-columns: 1fr;
  }
  .list-heading span:last-child {
    display: none;
  }
  .state-buttons {
    margin-top: 10px;
    flex-wrap: wrap;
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
  .save {
    width: 100%;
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
