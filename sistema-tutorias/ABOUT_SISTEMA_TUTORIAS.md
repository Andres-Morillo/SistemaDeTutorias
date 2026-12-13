# Sistema de Tutorías

El Sistema de Tutorías es una plataforma para acompañar la vida académica de una institución educativa. Busca que la información que suele quedar repartida entre conversaciones, horarios y registros pueda entenderse como parte de una misma historia: quién necesita apoyo, en qué curso, con qué materia y qué personas participan de ese acompañamiento.

## La idea central

En el centro del sistema está el acompañamiento de cada estudiante. A su alrededor se conectan la organización escolar y las personas que ayudan a sostenerla:

```text
Institución educativa
├── Cursos: seis años, de 1.º a 6.º, una sola división por año
│   ├── Estudiantes
│   └── Materias
├── Docentes
│   └── Materias y cursos a cargo
└── Acompañamiento escolar
    ├── Horarios disponibles
    ├── Tutorías y estudiantes participantes
    ├── Citaciones
    ├── Asistencia
    └── Observaciones y seguimiento
        └── Resúmenes para consultar
```

Así, un horario no es solo un día y una hora: pertenece a una materia, a un curso y a un docente. Una tutoría puede relacionarse con un estudiante y con su recorrido escolar. Las citaciones, la asistencia y las observaciones agregan contexto para comprender cómo continúa ese acompañamiento.

## La organización académica

La estructura contempla seis cursos —uno por cada año, sin divisiones A, B o C— y un catálogo de 16 materias:

**Ética · Historia · Física · Psicología · Robótica · Geografía · Inglés · Taller de Inglés Aplicado · Club de Ciencias · Lengua · Programación · Matemática · Club de Arte · Club de Deportes – Educación Física · FVT · Teatro**

Las materias se distribuyen entre los cursos y se vinculan con docentes, días y horarios. De esta manera, se puede recorrer la oferta académica desde distintos puntos: partir de un curso para ver sus materias, de una materia para ver en qué años se ofrece o de un horario para conocer qué actividad está programada.

## Las personas y sus recorridos

La plataforma organiza la navegación según el perfil de quien inicia sesión. Cada perfil encuentra accesos relacionados con su tarea:

- **Estudiante:** un panel de resumen con información de ejemplo sobre asistencia y tutorías.
- **Docente:** consulta de estudiantes, materias, horarios, citaciones y reportes; también puede recorrer una vista previa de citación.
- **Preceptor:** consulta de estudiantes, tutorías y registros de asistencia por curso y fecha.
- **Coordinación:** consulta de estudiantes, docentes, tutorías y observaciones.
- **Dirección:** consulta de estudiantes, docentes y resúmenes institucionales.

Los listados permiten buscar y filtrar información, por ejemplo, estudiantes por año, horarios por materia o día, y citaciones por fecha, curso, estudiante, docente o estado. Los resúmenes y reportes ayudan a recorrer los datos desde una perspectiva más general.

## Cómo se recorre el acompañamiento

La información puede leerse como un ciclo:

1. **Organizar:** se identifican los cursos, las materias, los docentes y los horarios.
2. **Consultar:** cada perfil recorre los listados y encuentra los datos relacionados con su función.
3. **Acompañar:** la agenda muestra tutorías, participantes, fechas y estados; las citaciones ofrecen un ejemplo de cómo se presenta un encuentro.
4. **Dar seguimiento:** la asistencia y las observaciones ayudan a revisar la continuidad del acompañamiento.
5. **Observar el conjunto:** los paneles y reportes resumen los registros disponibles.

El propósito es que estas piezas puedan leerse juntas y no como datos aislados. Una búsqueda o un filtro sirve para acercarse a una parte del recorrido; la navegación permite volver al panorama general.

## La versión de demostración

La versión actual está preparada para explorar las pantallas con datos enteramente ficticios: **6 cursos, 16 materias, 8 docentes, 30 estudiantes —5 por año—, 77 asignaciones de materia y curso, 18 tutorías, 30 asistencias, 12 citaciones y 12 observaciones**. No se utilizan nombres, correos ni expedientes reales como datos de prueba.

Esta versión es de **solo lectura**. Se pueden recorrer las pantallas, usar búsquedas y filtros y consultar los resúmenes, pero no crear, cambiar ni borrar registros académicos. El acceso requiere una cuenta; la aplicación no permite registrarse desde su interfaz.

Hay dos aspectos que todavía no representa de forma personalizada: el panel de estudiante es general porque una cuenta no está vinculada a un estudiante específico, y el reporte de uso de la plataforma no tiene eventos que resumir. La información de muestra permite evaluar la organización y la presentación, pero no debe confundirse con un sistema institucional ya conectado a expedientes reales.

## Tecnología, en pocas palabras

La interfaz está construida con Vue 3 y Vite. Supabase se utiliza para iniciar sesión y consultar los datos de demostración. Las pantallas del cliente no realizan escrituras académicas; cualquier futura gestión de información real requeriría permisos y controles adecuados para cada perfil.

El Sistema de Tutorías busca ofrecer una mirada compartida y ordenada del apoyo escolar: desde la estructura de cursos y materias hasta los horarios, las tutorías y su seguimiento. La plataforma pretende facilitar que estudiantes y equipos educativos encuentren el contexto que necesitan para acompañar mejor cada recorrido.
