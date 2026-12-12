'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { clientPortalLoginPath } from '../../../../../lib/client-portal/loginPath'
import { safeInternalPath, withQueryParams } from '../../../../../lib/navigation/safeReturnTo'
import { createClient } from '../../../../../lib/supabase/server'

function portalBase(slug: string) {
  return `/c/${slug}`
}

export async function requestInvoiceAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const paymentLedgerId = String(formData.get('payment_ledger_id') ?? '').trim()
  const comment = String(formData.get('comment') ?? '').trim() || null
  const returnTo = safeInternalPath(
    formData.get('return_to'),
    `${portalBase(slug)}/profil/infos?tab=paiement`,
  )

  if (!slug) redirect('/login/client')
  if (!paymentLedgerId) {
    redirect(
      withQueryParams(returnTo, {
        error: 'Choisis un paiement pour la facture',
      }),
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect(clientPortalLoginPath(slug, returnTo))
  }

  const { data: branding } = await supabase
    .from('coach_branding')
    .select('coach_id')
    .eq('slug', slug)
    .maybeSingle()
  if (!branding) redirect('/')

  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('coach_id', branding.coach_id)
    .eq('user_id', user.id)
    .is('deleted_at', null)
    .maybeSingle()
  if (!client) redirect(`${portalBase(slug)}/showroom?error=not_your_coach`)

  const { data: payment } = await supabase
    .from('payment_ledger')
    .select('id, prestation_id, status, client_id, coach_id')
    .eq('id', paymentLedgerId)
    .eq('client_id', client.id)
    .eq('coach_id', branding.coach_id)
    .maybeSingle()

  if (!payment) {
    redirect(withQueryParams(returnTo, { error: 'Paiement introuvable' }))
  }

  if (payment.status !== 'paid') {
    redirect(
      withQueryParams(returnTo, {
        error: 'La facture n’est dispo que pour un paiement payé',
      }),
    )
  }

  const { data: pendingSame } = await supabase
    .from('invoice_requests')
    .select('id')
    .eq('client_id', client.id)
    .eq('payment_ledger_id', paymentLedgerId)
    .eq('status', 'pending')
    .limit(1)
    .maybeSingle()

  if (pendingSame) {
    redirect(
      withQueryParams(returnTo, {
        error: 'Une demande de facture est déjà en cours pour ce paiement',
      }),
    )
  }

  const { error } = await supabase.from('invoice_requests').insert({
    coach_id: branding.coach_id,
    client_id: client.id,
    prestation_id: payment.prestation_id,
    payment_ledger_id: paymentLedgerId,
    comment,
    status: 'pending',
  })

  if (error) {
    redirect(withQueryParams(returnTo, { error: error.message }))
  }

  revalidatePath(`${portalBase(slug)}/profil/prestations`)
  revalidatePath(`${portalBase(slug)}/profil/infos`)
  revalidatePath(`${portalBase(slug)}/profil/paiements`)
  revalidatePath('/payments/suivi-clients')
  redirect(withQueryParams(returnTo, { invoice_requested: '1' }))
}
