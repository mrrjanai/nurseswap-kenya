import { Link } from 'react-router-dom'
import {
  ArrowLeftRight,
  ShieldCheck,
  Search,
  UserCheck,
  ArrowRight,
  Smartphone,
  Lock,
  Users,
} from 'lucide-react'

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Manually verified members',
    desc: 'Every profile is checked by our team before it goes live, so you know you are talking to a real, registered nurse.',
  },
  {
    icon: Search,
    title: 'Search by hospital',
    desc: 'Filter by current posting or desired hospital and find nurses whose move could complete a swap with yours.',
  },
  {
    icon: Users,
    title: 'Mutual interest, made visible',
    desc: 'See at a glance when someone wants to move where you are, and you want to move where they are.',
  },
  {
    icon: Lock,
    title: 'Your details stay private',
    desc: 'Only verified members can view the directory. Your national ID and phone are never shown publicly.',
  },
]

const STEPS = [
  {
    title: 'Register',
    desc: 'Create your account with your name, phone, national ID, and a password.',
  },
  {
    title: 'Pay the one-time fee',
    desc: 'Pay via M-Pesa and upload your receipt so our team can verify you.',
  },
  {
    title: 'Get verified',
    desc: 'Our admin team checks your payment and confirms your account, usually within a day.',
  },
  {
    title: 'Find your swap',
    desc: 'Set your current and desired hospitals, then browse verified nurses looking to move too.',
  },
]

export default function Landing() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-forest-100 bg-gradient-to-b from-forest-50 to-sand-50">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 px-3 py-1 text-xs font-semibold text-forest-700">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified nurses only
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Swap hospital postings with a nurse who wants to go where you are.
            </h1>
            <p className="mt-5 max-w-lg text-base text-forest-600 sm:text-lg">
              NurseSwap Kenya connects nurses in public hospitals across the country who want to
              exchange postings — transparently, and with every member verified by hand.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/register" className="btn-primary">
                Register now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-secondary">
                Log in
              </Link>
            </div>
            <p className="mt-4 text-xs text-forest-500">
              Hospitali Yangu ➝ Hospitali Tarajiwa. Mfumo wa uwazi, ulioidhinishwa kwa mkono.
            </p>
          </div>

          <div className="relative">
            <div className="card mx-auto max-w-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-forest-400">Hospitali Yangu</p>
                  <p className="font-display text-sm font-bold">Kakamega County Gen.</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-600 text-white">
                  <ArrowLeftRight className="h-5 w-5" />
                </span>
                <div className="text-right">
                  <p className="text-xs font-medium text-forest-400">Hospitali Tarajiwa</p>
                  <p className="font-display text-sm font-bold">Nairobi — Mama Lucy Kibaki</p>
                </div>
              </div>
              <div className="mt-5 rounded-lg bg-forest-50 p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-forest-700">
                  <UserCheck className="h-3.5 w-3.5" /> Mutual interest found
                </p>
                <p className="mt-1 text-xs text-forest-500">
                  A verified nurse at Mama Lucy Kibaki wants to move to Kakamega County Gen.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold sm:text-3xl">Why nurses trust NurseSwap Kenya</h2>
        <p className="mt-2 max-w-2xl text-forest-600">
          Built specifically for the realities of finding a hospital transfer match in Kenya's
          public health service.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-forest-100 text-forest-700">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-forest-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-forest-100 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">How it works</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative">
                <span className="font-display text-3xl font-extrabold text-forest-200">
                  0{i + 1}
                </span>
                <h3 className="mt-2 text-base font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm text-forest-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="card flex flex-col items-center gap-6 bg-forest-700 px-6 py-12 text-center text-white sm:px-12">
          <Smartphone className="h-8 w-8" />
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to find your match?</h2>
          <p className="max-w-xl text-forest-100">
            Registration takes a few minutes. Verification is manual, so your account stays safe
            and the directory stays trustworthy.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-forest-700 transition hover:bg-forest-50"
          >
            Create your account <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
