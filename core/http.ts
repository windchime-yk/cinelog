/** 使用するHTTPステータスコード */
export const STATUS_CODE = {
  OK: 200,
  Found: 302,
  Unauthorized: 401,
} as const;

/** HTTPステータスコード */
export type StatusCode = (typeof STATUS_CODE)[keyof typeof STATUS_CODE];
