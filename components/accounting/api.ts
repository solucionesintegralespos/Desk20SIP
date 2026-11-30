// Small fetch helper for the accounting screens: JSON in, JSON out, server message on error.
export async function api<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init || {}
  const response = await fetch(url, {
    cache: 'no-store', ...rest,
    headers: { ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(rest.headers || {}) },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  })
  const text = await response.text()
  let data: unknown = null
  try { data = text ? JSON.parse(text) : null } catch { data = null }
  if (!response.ok) throw new Error((data as { error?: string } | null)?.error || 'No se pudo completar la operación')
  return data as T
}

export type CustomerOption = { id: string; name: string; businessName: string | null; taxId: string | null; email: string | null; phone: string | null; address: string | null; city: string | null }
/**
 * Customer search entry: the business name as the main line and the contact name underneath.
 * Without a business name only the contact name is shown, so nothing is printed twice.
 */
export const customerSearchOption = (customer: Pick<CustomerOption, 'id' | 'name' | 'businessName'>) => {
  const business = customer.businessName?.trim() || ''
  return { id: customer.id, label: business || customer.name, description: business && business !== customer.name.trim() ? customer.name : undefined }
}
export type CompanyBranding = {
  company: { name: string; nit: string; phone: string; email: string; website: string; address: string; city: string; paymentInfo: string; legalNote: string; quoteConditions: string; billingDueDays: number }
  /** Issuer printed on cuentas de cobro (may differ from the company). */
  billing: { name: string; taxId: string; phone: string; email: string; city: string; paymentInfo: string; legalNote: string; dueDays: number }
  /** Current user: signer of the quotes. */
  issuer: { id: string; name: string; jobTitle: string | null; email: string | null; phone: string | null } | null
  logo: { dataUrl: string; format: 'PNG' | 'JPEG' } | null
}
