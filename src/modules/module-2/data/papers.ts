const pages = import.meta.glob<string>('./papers/*.jpg', { eager: true, import: 'default', query: '?url' })
export function paperUrl(page: string): string {
  return pages['./papers/page-' + page + '.jpg']
}
