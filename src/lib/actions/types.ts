export type FieldErrors = Record<string, string[] | undefined>;

export type ActionResult<T = undefined> =
  | {
      ok: true;
      data: T;
      message?: string;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: FieldErrors;
    };

export function actionError(
  error: string,
  fieldErrors?: FieldErrors
): ActionResult<never> {
  return {
    ok: false,
    error,
    fieldErrors,
  };
}
