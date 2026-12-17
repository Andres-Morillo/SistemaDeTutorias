import { supabase } from './supabase'

export function createEmptyDemoData() {
  return {
    courses: [],
    subjects: [],
    teachers: [],
    students: [],
    subjectAssignments: [],
    schedules: [],
    tutorings: [],
    attendance: [],
    citations: [],
    observations: []
  }
}

export async function loadDemoData() {
  if (!supabase) {
    throw new Error('Falta configurar Supabase en .env.local.')
  }

  const [
    courses,
    subjects,
    teachers,
    students,
    assignments,
    tutoringRows,
    attendanceRows,
    citationRows,
    observationRows
  ] = await Promise.all([
    readTable('cursos', supabase.from('demo_cursos').select('id, anio, nombre').order('anio')),
    readTable('materias', supabase.from('demo_materias').select('id, nombre').order('nombre')),
    readTable('docentes', supabase.from('demo_docentes').select('id, codigo, nombre, apellido, area, estado').order('apellido')),
    readTable(
      'estudiantes',
      supabase
        .from('demo_estudiantes')
        .select('id, codigo, nombre, apellido, estado, seguimiento, curso:demo_cursos!inner(anio, nombre)')
        .order('apellido')
    ),
    readTable(
      'asignaciones de materias',
      supabase
        .from('demo_curso_materias')
        .select('id, dia, hora_inicio, hora_fin, materia:demo_materias!inner(id, nombre), curso:demo_cursos!inner(id, anio, nombre), docente:demo_docentes!inner(id, codigo, nombre, apellido, area, estado)')
        .order('curso_id')
    ),
    readTable(
      'tutorías',
      supabase
        .from('demo_sesiones')
        .select('id, fecha, hora, lugar, estado, estudiante:demo_estudiantes!inner(id, codigo, nombre, apellido, curso:demo_cursos!inner(anio, nombre)), materia:demo_materias!inner(nombre), docente:demo_docentes!inner(codigo, nombre, apellido)')
        .order('fecha', { ascending: false })
    ),
    readTable(
      'asistencias',
      supabase
        .from('demo_asistencias')
        .select('id, fecha, estado, estudiante:demo_estudiantes!inner(id, nombre, apellido, curso:demo_cursos!inner(id, anio, nombre))')
        .order('fecha', { ascending: false })
    ),
    readTable(
      'citaciones',
      supabase
        .from('demo_citaciones')
        .select('id, fecha, hora, motivo, estado, notificacion, curso:demo_cursos!inner(anio, nombre), materia:demo_materias!inner(nombre), docente:demo_docentes!inner(codigo, nombre, apellido), estudiantes:demo_citacion_estudiantes(estudiante:demo_estudiantes!inner(nombre, apellido))')
        .order('fecha', { ascending: false })
    ),
    readTable(
      'observaciones',
      supabase
        .from('demo_observaciones')
        .select('id, fecha, tipo, detalle, estudiante:demo_estudiantes!inner(nombre, apellido), docente:demo_docentes!inner(nombre, apellido)')
        .order('fecha', { ascending: false })
    )
  ])

  const subjectAssignments = assignments.map((item) => ({
    id: item.id,
    subjectId: item.materia.id,
    subject: item.materia.nombre,
    courseId: item.curso.id,
    year: item.curso.anio,
    teacherId: item.docente.id,
    teacherCode: item.docente.codigo,
    teacher: fullName(item.docente),
    area: item.docente.area,
    day: item.dia,
    schedule: `${formatTime(item.hora_inicio)}–${formatTime(item.hora_fin)}`
  }))

  const teacherCourses = new Map()
  subjectAssignments.forEach((item) => {
    const assignedCourses = teacherCourses.get(item.teacherId) || new Set()
    assignedCourses.add(formatCourse(item.year))
    teacherCourses.set(item.teacherId, assignedCourses)
  })

  return {
    courses: courses.map((item) => ({ id: item.id, year: item.anio, name: item.nombre })),
    subjects: subjects.map((item) => ({ id: item.id, name: item.nombre })),
    teachers: teachers.map((item) => ({
      id: item.id,
      code: item.codigo,
      name: fullName(item),
      area: item.area,
      status: item.estado,
      statusClass: item.estado === 'Activo' ? 'status-active' : 'status-follow',
      followUp: [...(teacherCourses.get(item.id) || [])].join(' · ') || 'Sin cursos asignados'
    })),
    students: students.map((item) => ({
      id: item.id,
      code: item.codigo,
      name: fullName(item),
      year: item.curso.anio,
      course: formatCourse(item.curso.anio),
      status: item.estado,
      statusClass: item.estado === 'Activo' ? 'status-active' : 'status-follow',
      followUp: item.seguimiento
    })),
    subjectAssignments,
    schedules: subjectAssignments.map((item) => ({
      id: item.id,
      teacherCode: item.teacherCode,
      subject: item.subject,
      course: formatCourse(item.year),
      day: item.day,
      time: item.schedule
    })),
    tutorings: tutoringRows.map((item) => ({
      id: item.id,
      date: item.fecha,
      time: formatTime(item.hora),
      studentId: item.estudiante.id,
      studentCode: item.estudiante.codigo,
      student: fullName(item.estudiante),
      course: formatCourse(item.estudiante.curso.anio),
      subject: item.materia.nombre,
      teacherCode: item.docente.codigo,
      teacher: fullName(item.docente),
      place: item.lugar,
      status: item.estado,
      attendanceStatus: null
    })),
    attendance: attendanceRows.map((item) => ({
      id: item.id,
      date: item.fecha,
      status: item.estado,
      studentId: item.estudiante.id,
      student: fullName(item.estudiante),
      courseId: item.estudiante.curso.id,
      year: item.estudiante.curso.anio,
      course: formatCourse(item.estudiante.curso.anio)
    })),
    citations: citationRows.map((item) => ({
      id: item.id,
      date: item.fecha,
      time: formatTime(item.hora),
      course: formatCourse(item.curso.anio),
      subject: item.materia.nombre,
      teacherCode: item.docente.codigo,
      teacher: fullName(item.docente),
      students: item.estudiantes.map((link) => fullName(link.estudiante)),
      reason: item.motivo,
      status: item.estado,
      notification: item.notificacion
    })),
    observations: observationRows.map((item) => ({
      id: item.id,
      date: item.fecha,
      type: item.tipo,
      detail: item.detalle,
      student: fullName(item.estudiante),
      author: fullName(item.docente)
    }))
  }
}

async function readTable(label, query) {
  const { data, error } = await query
  if (error) {
    throw new Error(`No se pudieron cargar ${label}: ${error.message}`)
  }
  return data || []
}

function fullName(person) {
  return [person.nombre, person.apellido].filter(Boolean).join(' ')
}

function formatCourse(year) {
  return `${year}°`
}

function formatTime(value) {
  return value.slice(0, 5)
}
