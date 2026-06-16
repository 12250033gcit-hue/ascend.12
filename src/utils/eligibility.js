import { courses, colleges } from '../data/mockData'

// ─────────────────────────────────────────────
//  Check if a student is eligible for a course
// ─────────────────────────────────────────────
export function checkEligibility(student, course) {
  if (!student || !course) return { eligible: false, reasons: ['No student data'] }

  const reasons = []
  const passes = []

  // Stream check
  if (course.eligibility.streams && !course.eligibility.streams.includes(student.stream)) {
    reasons.push(`Requires ${course.eligibility.streams.join(' or ')} stream (you are ${student.stream})`)
  } else {
    passes.push(`${student.stream} stream accepted`)
  }

  // Aggregate check
  if (student.aggregate < course.eligibility.minAggregate) {
    reasons.push(`Requires aggregate ≥ ${course.eligibility.minAggregate}% (yours: ${student.aggregate}%)`)
  } else {
    passes.push(`Aggregate ${student.aggregate}% meets requirement of ≥ ${course.eligibility.minAggregate}%`)
  }

  // Subject requirements
  if (course.eligibility.subjectRequirements) {
    for (const req of course.eligibility.subjectRequirements) {
      if (req.orSubject) {
        // Either/or subject requirement
        const sub1Mark = student.marks[req.subject]
        const sub2Mark = student.marks[req.orSubject]
        if ((sub1Mark === undefined || sub1Mark < req.minMark) &&
            (sub2Mark === undefined || sub2Mark < req.orMinMark)) {
          reasons.push(
            `Requires ${capitalize(req.subject)} ≥ ${req.minMark} or ${capitalize(req.orSubject)} ≥ ${req.orMinMark}`
          )
        } else {
          const metSubject = (sub1Mark !== undefined && sub1Mark >= req.minMark)
            ? `${capitalize(req.subject)}: ${sub1Mark}`
            : `${capitalize(req.orSubject)}: ${sub2Mark}`
          passes.push(`${metSubject} meets requirement`)
        }
      } else {
        const mark = student.marks[req.subject]
        if (mark === undefined) {
          // Subject not taken — stream likely doesn't have it
          if (req.subject === 'biology' || req.subject === 'physics' || req.subject === 'chemistry') {
            if (student.stream !== 'Science') {
              reasons.push(`Requires ${capitalize(req.subject)} ≥ ${req.minMark} (not taken in ${student.stream} stream)`)
            }
          }
        } else if (mark < req.minMark) {
          reasons.push(`Requires ${capitalize(req.subject)} ≥ ${req.minMark} (yours: ${mark})`)
        } else {
          passes.push(`${capitalize(req.subject)}: ${mark} meets requirement of ≥ ${req.minMark}`)
        }
      }
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    passes,
  }
}

// ─────────────────────────────────────────────
//  Get all eligible courses for a student
// ─────────────────────────────────────────────
export function getEligibleCourses(student) {
  return courses.map(course => ({
    ...course,
    college: colleges.find(c => c.id === course.collegeId),
    ...checkEligibility(student, course),
  }))
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : str
}
