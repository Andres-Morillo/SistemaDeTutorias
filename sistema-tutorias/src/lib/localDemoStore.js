export const LOCAL_DEMO_STORAGE_KEY = 'sistema-tutorias:demo-changes:v1'

const attendanceStatuses = ['Presente', 'Ausente', 'Pendiente']

function emptyChanges() {
  return { citations: [], tutorings: [], attendance: [], tutoringAttendance: [] }
}

export function readLocalDemoChanges() {
  const raw = window.localStorage.getItem(LOCAL_DEMO_STORAGE_KEY)
  if (raw === null) return emptyChanges()

  let changes
  try {
    changes = JSON.parse(raw)
  } catch {
    throw new Error('Los cambios locales de la demo no se pueden leer. Restablecelos desde Configuración.')
  }

  if (
    !changes
    || !Array.isArray(changes.citations)
    || !Array.isArray(changes.tutorings)
    || !Array.isArray(changes.attendance)
  ) {
    throw new Error('Los cambios locales de la demo tienen un formato inválido. Restablecelos desde Configuración.')
  }
  if (changes.tutoringAttendance === undefined) changes.tutoringAttendance = []
  if (!Array.isArray(changes.tutoringAttendance)) {
    throw new Error('Los registros locales de asistencia tienen un formato inválido. Restablecelos desde Configuración.')
  }

  return changes
}

export function mergeLocalDemoChanges(baseData, changes = readLocalDemoChanges()) {
  const citationIds = new Set(changes.citations.map((item) => String(item.id)))
  const tutoringIds = new Set(changes.tutorings.map((item) => String(item.id)))
  const attendanceById = new Map(changes.attendance.map((item) => [String(item.id), item]))
  const tutoringAttendanceById = new Map(
    changes.tutoringAttendance.map((item) => [String(item.id), item])
  )
  const tutorings = [
    ...changes.tutorings,
    ...baseData.tutorings.filter((item) => !tutoringIds.has(String(item.id)))
  ].map((item) => {
    const override = tutoringAttendanceById.get(String(item.id))
    return {
      ...item,
      status: override?.tutoringStatus || item.status,
      attendanceStatus: override?.status ?? item.attendanceStatus ?? null
    }
  })

  return {
    ...baseData,
    citations: [
      ...changes.citations,
      ...baseData.citations.filter((item) => !citationIds.has(String(item.id)))
    ],
    tutorings,
    attendance: baseData.attendance.map((item) => {
      const override = attendanceById.get(String(item.id))
      return override ? { ...item, status: override.status } : item
    })
  }
}

export function createLocalCitationRecords(form) {
  const { assignment, students } = form
  if (!assignment || !Array.isArray(students) || students.length === 0) {
    throw new Error('Seleccioná una materia y al menos un estudiante para crear la citación.')
  }

  const id = createLocalId('citacion')
  const course = `${assignment.year}°`
  const citation = {
    id,
    date: form.date,
    time: form.time,
    place: form.place,
    course,
    subject: assignment.subject,
    teacherCode: assignment.teacherCode,
    teacher: assignment.teacher,
    students: students.map((student) => student.name),
    studentIds: students.map((student) => student.id),
    studentCodes: students.map((student) => student.code),
    reason: form.reason.trim(),
    content: form.content.trim(),
    observations: form.observations.trim(),
    status: 'Pendiente',
    notification: form.notification
  }

  const tutorings = students.map((student, index) => ({
    id: `${id}-tutoria-${index + 1}`,
    citationId: id,
    date: form.date,
    time: form.time,
    studentId: student.id,
    studentCode: student.code,
    student: student.name,
    course,
    subject: assignment.subject,
    teacherCode: assignment.teacherCode,
    teacher: assignment.teacher,
    place: form.place,
    reason: form.reason.trim(),
    content: form.content.trim(),
    observations: form.observations.trim(),
    notification: form.notification,
    attendanceStatus: null,
    status: 'Programada'
  }))

  return { citation, tutorings }
}

export function saveLocalCitation(citation, tutorings) {
  const changes = readLocalDemoChanges()
  const tutoringIds = new Set(tutorings.map((item) => String(item.id)))
  changes.citations = [
    citation,
    ...changes.citations.filter((item) => String(item.id) !== String(citation.id))
  ]
  changes.tutorings = [
    ...tutorings,
    ...changes.tutorings.filter((item) => !tutoringIds.has(String(item.id)))
  ]
  writeChanges(changes)
}

export function saveLocalTutoringAttendance(id, status) {
  if (!attendanceStatuses.includes(status)) {
    throw new Error('El estado de asistencia seleccionado no es válido.')
  }
  if (id === undefined || id === null || id === '') {
    throw new Error('No se pudo identificar la tutoría para actualizar su asistencia.')
  }

  const changes = readLocalDemoChanges()
  const tutoring = changes.tutorings.find((item) => String(item.id) === String(id))
  const tutoringStatus = status === 'Pendiente' ? 'Pendiente' : 'Realizada'
  changes.tutoringAttendance = [
    ...changes.tutoringAttendance.filter((item) => String(item.id) !== String(id)),
    { id, status, tutoringStatus }
  ]

  if (tutoring) {
    const linkedTutorings = changes.tutorings.filter((item) => item.citationId === tutoring.citationId)
    const attendanceById = new Map(changes.tutoringAttendance.map((item) => [String(item.id), item.status]))
    const citationIsComplete = linkedTutorings.length > 0 && linkedTutorings.every((item) => (
      ['Presente', 'Ausente'].includes(attendanceById.get(String(item.id)))
    ))
    changes.citations = changes.citations.map((item) => (
      String(item.id) === String(tutoring.citationId)
        ? { ...item, status: citationIsComplete ? 'Realizada' : 'Pendiente' }
        : item
    ))
  }

  writeChanges(changes)
}

export function resetLocalDemoChanges() {
  window.localStorage.removeItem(LOCAL_DEMO_STORAGE_KEY)
}

function writeChanges(changes) {
  try {
    window.localStorage.setItem(LOCAL_DEMO_STORAGE_KEY, JSON.stringify(changes))
  } catch (error) {
    throw new Error(`No se pudieron guardar los cambios en este navegador: ${error.message}`)
  }
}

function createLocalId(prefix) {
  const uuid = globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function'
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  return `local-${prefix}-${uuid}`
}
