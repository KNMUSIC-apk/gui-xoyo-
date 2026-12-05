/** Nguồn lỗi: đọc file, schema, hay quy tắc tương thích launcher. */
export type IssueSource = 'parse' | 'schema' | 'compat'

/** Một lỗi cụ thể. `path` dạng Android: `$.screens.home.components[1].z`. */
export interface JsonIssue {
  path: string
  message: string
  source: IssueSource
  /** Chỉ có với lỗi cú pháp JSON. */
  line?: number
  column?: number
}
