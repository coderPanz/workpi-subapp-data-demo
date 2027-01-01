import { mkdir, readFile, writeFile } from 'node:fs/promises'

const versions = { '1.0.1': 1, '1.1.1': 1, '2.0.1': 2, '3.0.1': 3 }
const version = process.argv[2] ?? '1.0.1'
const schema = versions[version]
if (!schema) throw new Error('Unknown release version')
const packageId = 'workpi-subapp-data-demo'
const collection = 'notes'
const bodyField = schema === 1 ? 'body' : 'content'
const string = { type: 'string', maxLength: 1000 }
const obj = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required, additionalProperties: false })
const record = obj({ title: string, [bodyField]: string, ...(schema === 3 ? { category: string } : {}) })
const method = (name, inputSchema, outputSchema) => ({ name, inputSchema, outputSchema, allowedCallers: ['ui'], requiredCapabilities: ['storage.records'] })
const manifest = {
  formatVersion: 5, apiVersion: 1, packageId, packageVersion: version,
  name: '数据恢复 Demo', description: '使用 WorkPi Storage SDK 保存笔记，验证卸载保留和跨版本自动恢复。',
  ui: { entry: 'ui/index.html' }, service: { entry: 'service/index.js', methods: [
    method('list_notes', obj({}), obj({ rows: { type: 'array', items: obj({ key: string, value: obj({ title: string, body: string }) }) } })),
    method('save_note', obj({ key: string, title: string, body: string }), obj({ saved: { type: 'boolean' } })),
    method('delete_note', obj({ key: string }), obj({ deleted: { type: 'boolean' } })),
  ] },
  capabilities: [{ name: 'storage.records', required: true, reason: '保存此应用自己的笔记。' }],
  storageSchemaVersion: schema, recordModels: [{ collection, schema: record }],
  ...(schema === 2 ? { storageMigrations: [{ from: 1, to: 2, operations: [{ type: 'renameField', collection, from: 'body', to: 'content' }] }] } : {}),
}
const files = []
for (const path of ['ui/index.html', 'ui/notes.js', 'ui/notes.css', 'service/index.js']) {
  const source = await readFile(new URL(path, import.meta.url), 'utf8')
  const output = source.replaceAll('__APP_VERSION__', version).replaceAll('__SCHEMA__', String(schema)).replaceAll('__BODY_FIELD__', bodyField)
  await mkdir(`dist/${path.split('/')[0]}`, { recursive: true })
  await writeFile(`dist/${path}`, output)
  files.push({ path, base64: Buffer.from(output).toString('base64') })
}
await writeFile('dist/manifest.json', JSON.stringify(manifest, null, 2) + '\n')
await writeFile(`dist/${packageId}.workpi-subapp`, JSON.stringify({ bundleVersion: 1, manifest, files }) + '\n')
console.log(`${packageId} v${version} (schema ${schema}) → dist/${packageId}.workpi-subapp`)
