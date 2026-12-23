/**
 * Filters the fictional student directory using only fields already displayed
 * in the demo cards. This module is dependency-free so Node's test runner can
 * exercise the same filtering logic used by the React interface.
 *
 * @template {{ name: string, institution: string, study: string, city: string, province: string, goal: string }} T
 * @param {readonly T[]} students
 * @param {{ query?: string, province?: string, city?: string, institution?: string }} filters
 * @returns {T[]}
 */
export function filterStudentProfiles(students, filters = {}) {
  const query = (filters.query ?? '').trim().toLocaleLowerCase('fr')
  return students.filter((student) => {
    const searchable = [
      student.name,
      student.institution,
      student.study,
      student.city,
      student.province,
      student.goal,
    ].join(' ').toLocaleLowerCase('fr')

    return searchable.includes(query)
      && (!filters.province || student.province === filters.province)
      && (!filters.city || student.city === filters.city)
      && (!filters.institution || student.institution === filters.institution)
  })
}
