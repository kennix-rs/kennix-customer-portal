/** A refused action, with what's missing when a check refuses it. */
export class AccountError extends Error {
  missing?: string[]
  code?: string
  constructor(message: string, missing?: string[], code?: string) {
    super(message)
    this.missing = missing
    this.code = code
  }
}
