# Demostración de Supabase en solo lectura

## Alcance

La aplicación es una SPA de Vue 3 sin Vue Router. `App.vue` selecciona las vistas por perfil y carga el conjunto de demostración una vez por sesión autenticada. Las vistas consultan el mismo conjunto de datos; filtros, búsquedas, paginación y navegación solo cambian la interfaz.

Todos los nombres y registros académicos incluidos por `setup.sql` son sintéticos. El script no crea cuentas ni contiene credenciales. **Es un reinicio destructivo de la demo:** elimina las tablas `public.demo_*` listadas y `public.tutorias`, junto con sus filas, y las vuelve a crear. No usa `CASCADE`, no toca `auth.users` y no elimina otras tablas. Hacé una copia de seguridad antes de ejecutarlo; no lo uses en producción.

## Configuración

1. En Supabase, abrí **SQL Editor**, pegá el contenido completo de `supabase/setup.sql` y ejecutalo. Cada ejecución reemplaza los datos de las tablas de demostración y de `public.tutorias`. Si otra tabla depende de ellas, el `DROP` falla sin borrar esa dependencia; no agregues `CASCADE` para forzarlo.
2. Las tablas `demo_docentes` y `demo_estudiantes` contienen los perfiles académicos sintéticos, pero no son cuentas para iniciar sesión. Creá una cuenta en **Crear cuenta de prueba** desde la pantalla de acceso, con un correo que puedas confirmar y una contraseña propia. La aplicación guarda el nombre y el rol elegido en los metadatos de la cuenta (`full_name` y `role`). Roles disponibles: `estudiante`, `docente`, `director`, `coordinador` y `preceptor`. Si Supabase requiere confirmación por correo, confirmá la cuenta antes de iniciar sesión. También podés crear cuentas desde `Authentication → Users`.

   `setup.sql` no inserta usuarios en `auth.users` ni define contraseñas: Supabase Auth administra esas cuentas y sus credenciales. El registro solo crea la cuenta de acceso; no crea ni modifica estudiantes, cursos, tutorías u otros datos académicos. Los roles del formulario son para elegir qué vistas recorrer en esta demostración, no deben usarse como control de autorización en un sistema con datos reales.
3. En `Authentication → URL Configuration`, usá `http://localhost:5173` como **Site URL** y agregá `http://localhost:5173/**` a **Redirect URLs**.
4. Copiá `.env.example` como `.env.local` y completá solo:

   ```dotenv
   VITE_SUPABASE_URL=https://TU-PROJECT-REF.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_TU_CLAVE
   ```

   La clave publishable está diseñada para el cliente. **No agregues `sb_secret_*`, `service_role`, contraseñas ni tokens a `.env.local` o al código Vue.** `.env.local` está excluido por Git.
5. Desde `sistema-tutorias`, iniciá la aplicación:

   ```powershell
   npm install
   npm run dev
   ```

   Si Vite ya estaba activo al cambiar las variables, reinicialo.

## Modelo de datos

| Tabla | Uso y relaciones |
| --- | --- |
| `demo_cursos` | Un curso por año, del 1.º al 6.º. El año es único; no hay divisiones. |
| `demo_materias` | Catálogo de 16 materias institucionales. |
| `demo_docentes` | Docentes ficticios, áreas y estado. |
| `demo_estudiantes` | Estudiantes ficticios, código, estado y FK a `demo_cursos`. |
| `demo_curso_materias` | FK a curso, materia y docente; incluye día y horario. |
| `demo_sesiones` | Tutorías con FK a estudiante, materia y docente; incluye fecha, hora, lugar y estado. El curso se obtiene del estudiante. |
| `demo_asistencias` | Estado por estudiante y fecha; una fila por combinación. |
| `demo_citaciones` | Citaciones con FK a curso, materia y docente. |
| `demo_citacion_estudiantes` | Relación muchos-a-muchos entre citaciones y estudiantes. |
| `demo_observaciones` | Observaciones ficticias con FK a estudiante y docente. |

Las relaciones se implementan con claves foráneas. Hay índices para búsquedas por curso, docente y fecha. El conjunto inicial contiene **6 cursos, 16 materias, 8 docentes, 30 estudiantes (5 por año), 77 asignaciones curso-materia, 18 tutorías, 30 asistencias, 12 citaciones, 17 vínculos de estudiantes a citaciones y 12 observaciones**.

## RLS y modo de solo lectura

- RLS queda activo en todas las tablas `demo_*`.
- Solo el rol autenticado recibe `SELECT`; `anon` no tiene acceso.
- Se revocan permisos de escritura a `PUBLIC`, `anon` y `authenticated`. No se crean políticas de `INSERT`, `UPDATE` ni `DELETE`.
- La interfaz no envía escrituras de datos a Supabase ni guarda cambios académicos en `localStorage`. Los formularios de citación, asistencia, perfil y configuración son de consulta; cambiar contraseñas y recuperar cuentas está deshabilitado. Iniciar/cerrar sesión sigue disponible.
- Los datos `demo_*` son ficticios, por lo que todas las cuentas autenticadas pueden consultar el mismo conjunto de demostración. No uses este permiso amplio con datos reales de estudiantes.

Podés comprobar permisos desde el SQL Editor:

```sql
select c.relname as tabla, c.relrowsecurity as rls_activo
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname like 'demo\_%' escape '\'
order by c.relname;

select
  has_table_privilege('authenticated', 'public.demo_estudiantes', 'SELECT') as auth_puede_leer,
  has_table_privilege('authenticated', 'public.demo_estudiantes', 'INSERT') as auth_puede_insertar,
  has_table_privilege('authenticated', 'public.demo_estudiantes', 'UPDATE') as auth_puede_actualizar,
  has_table_privilege('authenticated', 'public.demo_estudiantes', 'DELETE') as auth_puede_eliminar,
  has_table_privilege('anon', 'public.demo_estudiantes', 'SELECT') as anon_puede_leer;
```

Los resultados esperados para la segunda consulta son `true`, `false`, `false`, `false`, `false`.

## Vistas conectadas

- **Panel principal:** totales calculados desde cursos, estudiantes, docentes, tutorías, citaciones, asistencias y observaciones.
- **Estudiantes y profesores:** listados institucionales, filtros por año y búsqueda.
- **Materias y horarios:** asignaciones por cada año, docente, día y horario.
- **Tutorías, citaciones y observaciones:** datos de muestra con filtros y paginación donde corresponde.
- **Asistencia:** filtro de curso/fecha y resumen de estados; no permite cambiar ni guardar estados.
- **Perfil y configuración:** datos de sesión y vistas de referencia; sin edición.
- **Reportes:** conteos de asistencia, tutorías, citaciones y seguimiento. El reporte de uso de plataforma no tiene eventos de origen y se informa como no disponible.
- **Nueva citación:** vista previa no editable; no crea registros.

El panel de estudiante es una vista genérica de demostración: no existe una relación entre cuentas de Auth y estudiantes para mostrar un expediente individual. Los componentes `inicio.vue`, `PanelPrincipalCoordinacion.vue`, `configuracion.vue` y `register.vue` no están conectados a las secciones activas de `App.vue`; la navegación operativa está definida allí, no por rutas.

## Revisión rápida

En **Table Editor** deben aparecer los seis cursos, las 16 materias y los datos sintéticos relacionados. Después de iniciar sesión, las pantallas anteriores deben mostrar filas. El encabezado global presenta errores de configuración o consulta; las tablas también muestran estados vacíos.

Validación local de compilación:

```sh
npm run build
```
