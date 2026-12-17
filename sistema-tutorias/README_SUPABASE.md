# Demostración con Supabase y cambios locales

## Alcance

La aplicación es una SPA de Vue 3 sin Vue Router. `App.vue` selecciona las vistas por perfil y carga el conjunto base de demostración desde Supabase por sesión autenticada. Las acciones de prueba se guardan en `localStorage`; la app nunca escribe cambios académicos en Supabase.

Todos los nombres y registros académicos incluidos por `setup.sql` son sintéticos. El script crea perfiles de acceso en `demo_usuarios`, pero no crea cuentas de Supabase Auth ni contiene contraseñas. **Es un reinicio destructivo de la demo:** elimina las tablas `public.demo_*` listadas y `public.tutorias`, junto con sus filas, y las vuelve a crear. No usa `CASCADE`, no toca `auth.users` y no elimina otras tablas. Hacé una copia de seguridad antes de ejecutarlo; no lo uses en producción.

## Configuración

1. En Supabase, abrí **SQL Editor**, pegá el contenido completo de `supabase/setup.sql` y ejecutalo. Cada ejecución reemplaza los datos de las tablas de demostración y de `public.tutorias`. Si otra tabla depende de ellas, el `DROP` falla sin borrar esa dependencia; no agregues `CASCADE` para forzarlo.
2. Creá las cuentas de inicio de sesión desde **Authentication → Users → Add user** usando los correos de prueba de la tabla. El login requiere correo y contraseña. Marcá cada cuenta como confirmada para la demo, ya que las direcciones ficticias no reciben correo. No hace falta editar User Metadata: el rol y el perfil se cargan desde `demo_usuarios` al ejecutar `setup.sql`.

   Perfiles ficticios que el SQL carga automáticamente:

   | Perfil | Correo | Rol | Código de perfil |
   | --- | --- | --- | --- |
   | Alumno | `andresmorillo@sistematutorias.lol` | `estudiante` | `EST-1-03` |
   | Docente | `luissiccardi@sistematutorias.lol` | `docente` | `DOC-07` |
   | Preceptora | `micaelasacci@sistematutorias.lol` | `preceptor` | — |
   | Coordinadora | `marialuzlucero@sistematutorias.lol` | `coordinador` | — |
   | Directora | `josefinagomez@sistematutorias.lol` | `director` | — |

   `setup.sql` no crea usuarios de Auth ni define contraseñas; solo prepara sus perfiles. Asigná la contraseña al crear cada cuenta en Auth y no la guardes en archivos del proyecto. La app busca el perfil por el correo autenticado. Si falta la fila correspondiente en `demo_usuarios`, mostrará un error de perfil no asignado. Desactivá el registro público si la opción está disponible. Los roles organizan la demo y no son permisos para datos reales.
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

   Para recorrer otros perfiles de muestra sin cerrar la sesión, primero iniciá sesión con una cuenta Auth válida. En desarrollo local podés abrir `http://localhost:5173/?tester=estudiante`, `?tester=docente`, `?tester=preceptor`, `?tester=coordinador` o `?tester=director`. Los perfiles de prueba muestran a Andres Morillo (EST-1-03), Luis Siccardi (DOC-07), Micaela Sacci, Maria Luz Lucero y Josefina Gomez. Este modo solo simula el perfil visible en el frontend y usa datos sintéticos; **no inicia sesión como otra cuenta ni evita Supabase Auth**. Solo está habilitado con Vite en modo desarrollo y se ignora en una compilación de producción.

## Cambios locales de la demostración

- **Nueva citación:** el docente selecciona una asignación, uno o más estudiantes, fecha, horario, lugar, motivo y canal de notificación simulado. Crear la citación agrega una citación y una tutoría local por estudiante.
- Las tutorías creadas aparecen en las citaciones del docente y en el panel del estudiante correspondiente. Para probarlo, creá una citación para Andres Morillo (EST-1-03) y cambiá al perfil `?tester=estudiante` en el mismo navegador.
- **Asistencia de tutorías:** el docente puede marcar presentes, ausentes o pendientes después del horario programado. Preceptoría y coordinación consultan el registro, sin editarlo.
- Las modificaciones se guardan bajo la clave `sistema-tutorias:demo-changes:v1` del navegador. Se conservan al cambiar de cuenta o perfil **en el mismo navegador y origen**, pero no se sincronizan entre dispositivos ni navegadores.
- En **Configuración → Restablecer cambios locales** se borran las citaciones y cambios de asistencia de prueba del navegador. Esto no modifica Supabase. Los canales Email/WhatsApp son solo una simulación: no se envían mensajes.

## Modelo de datos

| Tabla | Uso y relaciones |
| --- | --- |
| `demo_usuarios` | Perfil de acceso enlazado por correo de Auth: nombre, rol y código sintético. RLS deja consultar solo la fila del correo autenticado; no contiene contraseñas. |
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

## RLS y escrituras locales

- RLS queda activo en todas las tablas `demo_*`.
- Solo el rol autenticado recibe `SELECT`; `anon` no tiene acceso. En `demo_usuarios`, cada cuenta puede leer únicamente su propio perfil según el correo del token.
- Se revocan permisos de escritura a `PUBLIC`, `anon` y `authenticated`. No se crean políticas de `INSERT`, `UPDATE` ni `DELETE`.
- Las tablas de Supabase siguen siendo solo lectura desde la app. Las nuevas citaciones y cambios de asistencia se superponen en memoria a los datos base y se persisten únicamente en `localStorage`.
- Perfil y configuración se consultan en modo de solo lectura; las notificaciones son simuladas. Iniciar/cerrar sesión sigue usando Supabase Auth.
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

- **Panel principal:** indicadores derivados de los datos sintéticos. El rol y `demo_code` vienen de `demo_usuarios`, asociado por el correo de Auth. El estudiante usa `EST-1-03` y el docente `DOC-07`; sus vistas se filtran por esos códigos.
- **Estudiantes y profesores:** listados institucionales, filtros por año y búsqueda.
- **Materias y horarios:** asignaciones por cada año, docente, día y horario.
- **Tutorías, citaciones y observaciones:** datos de muestra con filtros y paginación donde corresponde.
- **Asistencia:** filtro de curso/fecha y resumen de estados; no permite cambiar ni guardar estados.
- **Perfil y configuración:** datos de sesión y vistas de referencia; sin edición.
- **Reportes:** conteos de asistencia, tutorías, citaciones y seguimiento. El reporte de uso de plataforma no tiene eventos de origen y se informa como no disponible.
- **Nueva citación:** vista previa no editable; no crea registros.

El panel de estudiante y las vistas docentes usan `demo_code` desde `demo_usuarios`. Auth valida correo/contraseña y la tabla asigna el perfil de muestra; no hay contraseñas en tablas públicas. Los componentes `inicio.vue`, `PanelPrincipalCoordinacion.vue` y `configuracion.vue` no están conectados a las secciones activas de `App.vue`; la navegación operativa está definida allí, no por rutas. El registro público se quitó de la interfaz; las cuentas las administra el responsable desde Supabase Auth.

## Revisión rápida

En **Table Editor** deben aparecer los seis cursos, las 16 materias y los datos sintéticos relacionados. Después de iniciar sesión, las pantallas anteriores deben mostrar filas. El encabezado global presenta errores de configuración o consulta; las tablas también muestran estados vacíos.

Validación local de compilación:

```sh
npm run build
```
