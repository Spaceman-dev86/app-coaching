'use client'

import { appUrl } from '@/lib/urls'
import Link from 'next/link'
import { useState } from 'react'

import {
  PRICING_PLANS,
  buildContactOfferHref,
  getPlanDisplayPrice,
  type PricingBillingInterval,
  type PricingPlan,
} from '../../lib/appPricing'
import { Container, SectionHeading } from './index'

function BillingIntervalSwitch({
  value,
  onChange,
}: {
  value: PricingBillingInterval
  onChange: (next: PricingBillingInterval) => void
}) {
  return (
    <div className="mx-auto mt-8 flex flex-col items-center gap-2">
      <div
        role="group"
        aria-label="Période de facturation"
        className="inline-flex rounded-full bg-[#f8f6fa] p-1 ring-1 ring-black/10"
      >
        {(
          [
            { id: 'month' as const, label: 'Mensuel' },
            { id: 'year' as const, label: 'Annuel' },
          ] as const
        ).map((option) => {
          const active = value === option.id
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.id)}
              className={[
                'relative inline-flex h-10 min-w-[7.5rem] items-center justify-center rounded-full px-4 text-sm font-extrabold transition',
                active
                  ? 'bg-gradient-to-r from-[#d6c4e8] to-[#341c44] text-white shadow-[0_6px_16px_rgba(52,28,68,0.2)]'
                  : 'text-[#341c44]/70 hover:text-[#341c44]',
              ].join(' ')}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {value === 'year' ? (
        <p className="text-xs font-semibold text-[#9b6bb8]">2 mois offerts · facturé à l&apos;année</p>
      ) : (
        <p className="text-xs font-semibold text-black/40">Sans engagement</p>
      )}
    </div>
  )
}

function PricingCard({
  plan,
  interval,
}: {
  plan: PricingPlan
  interval: PricingBillingInterval
}) {
  const display =
    plan.monthlyPrice !== undefined ? getPlanDisplayPrice(plan.monthlyPrice, interval) : null

  const priceForClientCalc = display?.amount ?? plan.monthlyPrice
  const pricePerClient =
    priceForClientCalc !== undefined && plan.clientsForPriceCalc
      ? priceForClientCalc / plan.clientsForPriceCalc
      : null

  const formattedPricePerClient =
    pricePerClient !== null
      ? pricePerClient.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : null

  return (
    <article
      className={[
        'flex h-full flex-col rounded-[1.75rem] border bg-white p-5 shadow-[0_12px_32px_rgba(52,28,68,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(52,28,68,0.1)] sm:p-6',
        plan.highlighted ? 'border-[#9b6bb8] ring-2 ring-[#9b6bb8]/25' : 'border-black/10',
      ].join(' ')}
    >
      {plan.highlighted ? (
        <div className="mb-3 inline-flex w-fit rounded-full bg-[#9b6bb8]/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#9b6bb8]">
          Populaire
        </div>
      ) : (
        <div className="mb-3 h-6" />
      )}

      <h3 className="text-xl font-extrabold text-[#9b6bb8]">{plan.name}</h3>
      <div className="mt-2 inline-flex w-fit rounded-full bg-[#f8f6fa] px-3 py-1 text-xs font-extrabold text-[#341c44] ring-1 ring-black/10">
        {plan.clientRange}
      </div>
      <p className="mt-2 text-sm text-black/60">{plan.tagline}</p>

      <div className="mt-5 flex items-end gap-1">
        <div className="text-4xl font-extrabold tracking-tight text-[#341c44]">
          {display ? (
            <>
              {plan.pricePrefix ? (
                <span className="mr-2 text-sm font-extrabold uppercase tracking-wide text-black/45">
                  {plan.pricePrefix}
                </span>
              ) : null}
              {display.amount}€
            </>
          ) : (
            'Sur devis'
          )}
        </div>
        {display ? <div className="pb-1 text-sm font-semibold text-black/45">{display.periodLabel}</div> : null}
      </div>

      {display?.yearlyTotal != null ? (
        <div className="mt-1 text-xs font-semibold text-[#9b6bb8]">
          {display.yearlyTotal}€ / an · {display.savingsLabel}
        </div>
      ) : (
        <div className="mt-1 text-xs font-semibold text-black/45">
          {plan.setupFeeLabel ??
            (plan.setupFee && plan.setupFee > 0
              ? `+ ${plan.setupFee}€ de mise en place`
              : 'Sans frais de mise en place')}
        </div>
      )}

      {formattedPricePerClient ? (
        <div className="mt-2 inline-flex w-fit rounded-full bg-[#faf9fb] px-3 py-1 text-xs font-extrabold text-black/55 ring-1 ring-black/10">
          {formattedPricePerClient}€ / client
        </div>
      ) : null}

      <ul className="mt-5 flex flex-1 flex-col gap-2">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-black/65">
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#9b6bb8]/15 text-[11px] font-extrabold text-[#9b6bb8]">
              ✓
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {plan.id === 'studio' ? (
        <Link
          href={buildContactOfferHref(plan)}
          className={[
            'mt-6 inline-flex h-11 items-center justify-center rounded-2xl text-sm font-extrabold transition',
            plan.highlighted
              ? 'bg-gradient-to-r from-[#d6c4e8] to-[#341c44] text-white shadow-[0_8px_20px_rgba(52,28,68,0.2)] hover:opacity-95'
              : 'bg-white ring-1 ring-[#d6c4e8] hover:bg-[#f8f6fa] hover:ring-[#9b6bb8]/40',
          ].join(' ')}
        >
          {plan.highlighted ? (
            <span className="text-white">Candidater au Studio</span>
          ) : (
            <span className="bg-gradient-to-r from-[#9b6bb8] to-[#341c44] bg-clip-text text-transparent">
              Candidater au Studio
            </span>
          )}
        </Link>
      ) : (
        <a
          href={appUrl('/signup?plan=business&mode=signup')}
          className={[
            'mt-6 inline-flex h-11 items-center justify-center rounded-2xl text-sm font-extrabold transition',
            plan.highlighted
              ? 'bg-gradient-to-r from-[#d6c4e8] to-[#341c44] text-white shadow-[0_8px_20px_rgba(52,28,68,0.2)] hover:opacity-95'
              : 'bg-white ring-1 ring-[#d6c4e8] hover:bg-[#f8f6fa] hover:ring-[#9b6bb8]/40',
          ].join(' ')}
        >
          {plan.highlighted ? (
            <span className="text-white">Démarrer l&apos;essai gratuit</span>
          ) : (
            <span className="bg-gradient-to-r from-[#9b6bb8] to-[#341c44] bg-clip-text text-transparent">
              Démarrer l&apos;essai gratuit
            </span>
          )}
        </a>
      )}
    </article>
  )
}

export default function AppPricingSection() {
  const [interval, setInterval] = useState<PricingBillingInterval>('month')

  return (
    <section className="bg-white">
      <Container className="py-12 md:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <SectionHeading
            title="Nos offres"
            titleClassName="text-[#9b6bb8]"
            subtitle="Starter pour prouver. Business pour faire tourner ton studio. Scale pour fidéliser et sortir sur les stores. Studio pour devenir propriétaire."
            className="[&_h2]:text-3xl [&_h2]:sm:text-4xl [&_h2]:md:text-5xl"
          />
        </div>

        <BillingIntervalSwitch value={interval} onChange={setInterval} />

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {PRICING_PLANS.map((plan) => (
            <PricingCard key={plan.id} plan={plan} interval={interval} />
          ))}
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-black/60 sm:text-base">
          PWA et Strava sont inclus dès Starter. La vraie montée en gamme, c&apos;est l&apos;automatisation,
          la marque complète, puis l&apos;engagement client et les stores.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/contact"
            className="inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-sm font-extrabold ring-1 ring-[#d6c4e8] transition hover:bg-[#f8f6fa] hover:ring-[#9b6bb8]/40 focus:outline-none focus:ring-2 focus:ring-[#9b6bb8] focus:ring-offset-2"
          >
            <span className="bg-gradient-to-r from-[#9b6bb8] to-[#341c44] bg-clip-text text-transparent">
              Nous contacter
            </span>
          </Link>
          <a
            href={appUrl('/signup?mode=login')}
            className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-[#d6c4e8] to-[#341c44] px-6 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(52,28,68,0.22)] transition hover:opacity-95"
          >
            Se connecter
          </a>
        </div>
      </Container>
    </section>
  )
}
