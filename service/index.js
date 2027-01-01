const { storage: { records }, service } = window.piSubapp
const field = '__BODY_FIELD__'
const schema = __SCHEMA__
service.handle('list_notes', async () => ({ rows: (await records.list('notes')).map(({ key, value }) => ({ key, value: { title: value.title, body: value[field] } })) }))
service.handle('save_note', async ({ key, title, body }) => {
  if (!title.trim()) throw new Error('标题不能为空。')
  await records.put('notes', key, { title, [field]: body, ...(schema === 3 ? { category: 'note' } : {}) })
  return { saved: true }
})
service.handle('delete_note', async ({ key }) => {
  await records.batch([{ type: 'delete', collection: 'notes', key }])
  return { deleted: true }
})
