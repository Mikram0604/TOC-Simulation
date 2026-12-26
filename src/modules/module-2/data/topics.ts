export const ids = ['language-to-re', 're-to-fa', 'state-elimination', 'kleene', 'pumping-lemma'] as const
export const banks = ['questions', 'machines', 'conversions', 'kleene', 'pumping'] as const
const lessons = ['lesson', 'machine', 'reverse', 'closure', 'proof']

export function topicUrl(index: number, question?: string) {
  const base = '#/module-2/' + ids[index]
  return question ? base + '/' + question : base
}
export function lessonUrl(name: string) {
  const topic = banks.findIndex(b => b === name)
  if (topic >= 0) return topicUrl(topic)
  const index = lessons.indexOf(name.split('-')[0])
  return index < 0 ? '#/module-2' : topicUrl(index, name)
}
export function currentLesson(index: number, hash: string) {
  const parts = hash.split('/')
  if (parts[2] !== ids[index]) return null
  const key = parts[3] ?? ''
  return '#' + (key.startsWith(lessons[index] + '-') && /^\w+-\d+$/.test(key) ? key : banks[index])
}
