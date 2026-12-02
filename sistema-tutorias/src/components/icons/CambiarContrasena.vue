
<template>
  <main class="pagina">
    <div class="fondo-circulo circulo-uno"></div>
    <div class="fondo-circulo circulo-dos"></div>

    <section class="tarjeta">
      <div class="icono-candado">🔒</div>

      <span class="etiqueta">SEGURIDAD</span>

      <h1>Cambiar contraseña</h1>

      <p class="descripcion">
        Actualizá tu contraseña para mantener tu cuenta protegida.
      </p>

      <form @submit.prevent="cambiarContrasena">
        <div class="campo">
          <label for="actual">Contraseña actual</label>

          <div class="grupo-input">
            <input
              id="actual"
              v-model="datos.actual"
              :type="mostrarActual ? 'text' : 'password'"
              placeholder="Ingresá tu contraseña actual"
              required
            />

            <button
              type="button"
              @click="mostrarActual = !mostrarActual"
            >
              {{ mostrarActual ? 'Ocultar' : 'Ver' }}
            </button>
          </div>
        </div>

        <div class="campo">
          <label for="nueva">Nueva contraseña</label>

          <div class="grupo-input">
            <input
              id="nueva"
              v-model="datos.nueva"
              :type="mostrarNueva ? 'text' : 'password'"
              placeholder="Ingresá una nueva contraseña"
              required
            />

            <button
              type="button"
              @click="mostrarNueva = !mostrarNueva"
            >
              {{ mostrarNueva ? 'Ocultar' : 'Ver' }}
            </button>
          </div>

          <small>
            Usá al menos 8 caracteres, números y símbolos.
          </small>
        </div>

        <div class="campo">
          <label for="confirmar">Confirmar nueva contraseña</label>

          <div class="grupo-input">
            <input
              id="confirmar"
              v-model="datos.confirmar"
              :type="mostrarConfirmar ? 'text' : 'password'"
              placeholder="Repetí la nueva contraseña"
              required
            />

            <button
              type="button"
              @click="mostrarConfirmar = !mostrarConfirmar"
            >
              {{ mostrarConfirmar ? 'Ocultar' : 'Ver' }}
            </button>
          </div>
        </div>

        <button class="boton-principal" type="submit">
          Cambiar contraseña
          <span>→</span>
        </button>

        <p v-if="mensaje" class="mensaje">
          {{ mensaje }}
        </p>
      </form>
    </section>
  </main>
</template>

<script setup>
import { reactive, ref } from 'vue'

const mostrarActual = ref(false)
const mostrarNueva = ref(false)
const mostrarConfirmar = ref(false)
const mensaje = ref('')

const datos = reactive({
  actual: '',
  nueva: '',
  confirmar: ''
})

function cambiarContrasena() {
  mensaje.value = ''

  if (datos.nueva.length < 8) {
    mensaje.value = 'La nueva contraseña debe tener al menos 8 caracteres.'
    return
  }

  if (datos.nueva !== datos.confirmar) {
    mensaje.value = 'Las contraseñas nuevas no coinciden.'
    return
  }

  mensaje.value = '¡Contraseña cambiada correctamente!'
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.pagina {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 35px 20px;
  overflow: hidden;
  background: #fff9f1;
  color: #292331;
  font-family: Arial, Helvetica, sans-serif;
}

.fondo-circulo {
  position: absolute;
  border-radius: 50%;
  opacity: 0.65;
  z-index: 0;
}

.circulo-uno {
  top: -130px;
  left: -100px;
  width: 330px;
  height: 330px;
  background: #e7d7f7;
}

.circulo-dos {
  right: -120px;
  bottom: -140px;
  width: 390px;
  height: 390px;
  background: #f5c9d6;
}

.tarjeta {
  position: relative;
  z-index: 1;
  width: min(100%, 550px);
  padding: 42px;
  border: 2px solid #292331;
  border-radius: 30px;
  background: rgba(255, 253, 249, 0.96);
  box-shadow: 13px 13px 0 #d8c3ed;
}

.icono-candado {
  width: 68px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  border: 2px solid #292331;
  border-radius: 20px;
  background: #f5c9d6;
  font-size: 30px;
  transform: rotate(-6deg);
}

.etiqueta {
  display: inline-block;
  padding: 7px 14px;
  border-radius: 20px;
  background: #e7d7f7;
  color: #66458b;
  font-size: 12px;
  font-weight: bold;
  letter-spacing: 1.5px;
}

h1 {
  margin: 17px 0 9px;
  font-size: 40px;
  line-height: 1.1;
}

.descripcion {
  margin: 0 0 30px;
  color: #77717d;
  font-size: 16px;
  line-height: 1.5;
}

.campo {
  margin-bottom: 22px;
}

label {
  display: block;
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: bold;
}

.grupo-input {
  position: relative;
  display: flex;
  align-items: center;
}

input {
  width: 100%;
  height: 51px;
  padding: 0 82px 0 15px;
  border: 2px solid #292331;
  border-radius: 11px;
  outline: none;
  background: #fffaf4;
  color: #292331;
  font-size: 14px;
}

input:focus {
  border-color: #9066b6;
  box-shadow: 0 0 0 4px #eee2f8;
}

.grupo-input button {
  position: absolute;
  right: 10px;
  border: 0;
  background: transparent;
  color: #76529c;
  font-size: 12px;
  font-weight: bold;
  cursor: pointer;
}

.grupo-input button:hover {
  color: #bd5875;
  text-decoration: underline;
}

small {
  display: block;
  margin-top: 7px;
  color: #847c88;
  font-size: 12px;
}

.boton-principal {
  width: 100%;
  height: 54px;
  margin-top: 6px;
  border: 2px solid #292331;
  border-radius: 12px;
  background: #78b5e8;
  color: #292331;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: 0.2s;
}

.boton-principal span {
  margin-left: 8px;
  font-size: 20px;
}

.boton-principal:hover {
  background: #9bcaf0;
  transform: translateY(-2px);
}

.mensaje {
  margin: 18px 0 0;
  padding: 13px;
  border-radius: 10px;
  background: #f0e5f8;
  color: #68488e;
  text-align: center;
  font-weight: bold;
  font-size: 14px;
}

@media (max-width: 600px) {
  .tarjeta {
    padding: 28px 22px;
    border-radius: 22px;
  }

  h1 {
    font-size: 31px;
  }
}
</style>