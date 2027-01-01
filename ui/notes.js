const form = document.querySelector('#editor')
const title = document.querySelector('#note-title')
const body = document.querySelector('#note-body')
const save = document.querySelector('#save')
const cancel = document.querySelector('#cancel')
const status = document.querySelector('#status')
const notes = document.querySelector('#notes')
let editing
let busy = false

async function call(method, input = {}) {
  const response = await window.piSubapp.service.call(method, input)
  if (!response.ok) throw new Error(response.message)
  return response.value
}
function reset() {
  editing = undefined
  form.reset()
  save.textContent = '添加记录'
  cancel.hidden = true
}
async function refresh() {
  const { rows } = await call('list_notes')
  document.querySelector('#count').textContent = `· ${rows.length} 条`
  notes.replaceChildren(...rows.map(({ key, value }) => {
    const li = document.createElement('li')
    const heading = document.createElement('strong')
    heading.textContent = value.title
    const text = document.createElement('p')
    text.textContent = value.body
    const actions = document.createElement('div')
    actions.className = 'actions'
    const edit = document.createElement('button')
    edit.textContent = '编辑'
    edit.onclick = () => {
      if (busy) return
      editing = key
      title.value = value.title
      body.value = value.body
      save.textContent = '保存修改'
      cancel.hidden = false
      title.focus()
    }
    const remove = document.createElement('button')
    remove.textContent = '删除'
    remove.onclick = () => void run(async () => {
      await call('delete_note', { key })
      if (editing === key) reset()
      await refresh()
    })
    actions.append(edit, remove)
    li.append(heading, text, actions)
    return li
  }))
  status.textContent = rows.length ? '' : '还没有记录。'
}
async function run(operation) {
  if (busy) return
  busy = true
  save.disabled = true
  try { await operation() }
  catch (error) { status.textContent = error.message }
  finally { busy = false; save.disabled = false }
}
form.onsubmit = event => {
  event.preventDefault()
  void run(async () => {
    await call('save_note', { key: editing ?? crypto.randomUUID(), title: title.value.trim(), body: body.value })
    reset()
    await refresh()
  })
}
cancel.onclick = reset
void run(refresh)
