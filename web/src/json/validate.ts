import Ajv2020 from 'ajv/dist/2020'
import type { ErrorObject } from 'ajv'
import type { JsonIssue } from './issues'
import { isEditorOnlyKind } from './kinds'

export type LayoutValidator = (value: unknown) => JsonIssue[]

const TYPE_LABEL: Record<string, string> = {
  integer: 'số nguyên',
  number: 'số',
  string: 'chuỗi',
  boolean: 'true hoặc false',
  object: 'object',
  array: 'mảng',
  null: 'null',
}

/** JSON pointer của Ajv (`/screens/home/components/1/z`) thành đường dẫn Android (`$.screens.home.components[1].z`). */
export function pointerToPath(pointer: string): string {
  let out = '$'
  for (const raw of pointer.split('/').slice(1)) {
    const seg = raw.replace(/~1/g, '/').replace(/~0/g, '~')
    out += /^\d+$/.test(seg) ? `[${seg}]` : `.${seg}`
  }
  return out
}

function messageOf(e: ErrorObject): string {
  switch (e.keyword) {
    case 'type':
      return `Cần là ${TYPE_LABEL[String(e.params.type)] ?? String(e.params.type)}`
    case 'enum': {
      const allowed = (e.params.allowedValues as unknown[]).map(String).join(', ')
      if (e.instancePath.endsWith('/kind') && typeof e.data === 'string') {
        return isEditorOnlyKind(e.data)
          ? `kind "${e.data}" chưa có trong XOYO v1 (launcher chưa hỗ trợ)`
          : `kind "${e.data}" không hợp lệ`
      }
      return `Giá trị không hợp lệ. Chấp nhận: ${allowed}`
    }
    case 'const':
      return `Phải bằng ${String(e.params.allowedValue)}`
    case 'pattern':
      return 'Sai định dạng'
    case 'minimum':
      return `Nhỏ hơn tối thiểu ${String(e.params.limit)}`
    case 'maximum':
      return `Lớn hơn tối đa ${String(e.params.limit)}`
    case 'maxItems':
      return `Quá ${String(e.params.limit)} phần tử`
    case 'maxProperties':
      return `Quá ${String(e.params.limit)} thuộc tính`
    case 'maxLength':
      return `Quá ${String(e.params.limit)} ký tự`
    case 'required':
      return `Thiếu ${String(e.params.missingProperty)}`
    case 'additionalProperties':
      return 'Khóa không được phép'
    case 'oneOf':
      return 'Cần là số từ 0 đến 10000 hoặc "fill"'
    default:
      return e.message ?? 'Không hợp lệ'
  }
}

function toIssue(e: ErrorObject): JsonIssue {
  let path = pointerToPath(e.instancePath)
  if (e.keyword === 'required') path += `.${String(e.params.missingProperty)}`
  if (e.keyword === 'additionalProperties') path += `.${String(e.params.additionalProperty)}`
  return { path, message: messageOf(e), source: 'schema' }
}

/**
 * Tạo bộ kiểm tra từ JSON Schema draft 2020-12.
 * Nhận schema làm tham số, nên dùng được cả trên trình duyệt lẫn trong test Node.
 */
export function createLayoutValidator(schema: object): LayoutValidator {
  const ajv = new Ajv2020({ allErrors: true, verbose: true, strict: false })
  const validate = ajv.compile(schema)
  return (value) => {
    if (validate(value)) return []
    return (validate.errors ?? [])
      // Lỗi con của oneOf trùng với lỗi oneOf đã có. Bỏ đi.
      .filter((e) => e.keyword === 'oneOf' || !e.schemaPath.includes('/oneOf/'))
      .map(toIssue)
  }
}
