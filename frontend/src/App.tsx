import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const paths = {
  shield: 'M12 22s7-3.4 7-10V5l-7-3-7 3v7c0 6.6 7 10 7 10Z M9 12l2 2 4-4',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  scan: 'M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M3 12h18',
  image: 'M7 7h.01M3 15l5-5 4 4 3-3 6 6M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z',
  book: 'M12 7c-3-2-6-2.5-10-1v13c4-1.5 7-1 10 1 3-2 6-2.5 10-1V6c-4-1.5-7-1-10 1Zm0 0v13',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20Z',
  check: 'm5 12 4 4L19 6',
  alert: 'M12 8v5m0 3h.01M10.3 4.8l-8 14A1.5 1.5 0 0 0 3.6 21h16.8a1.5 1.5 0 0 0 1.3-2.2l-8-14a2 2 0 0 0-3.4 0Z',
  lock: 'M7 11V7a5 5 0 0 1 10 0v4m-5 4v2M5 11h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  chart: 'M4 4v16h16M8 15v-3m5 3V8m5 7V5',
  flag: 'M5 22V3m0 1c3-3 8 3 14 0v11c-6 3-11-3-14 0',
  spark: 'M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z',
}
type IconName = keyof typeof paths
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

const pages = [
  ['Home', 'হোম'], ['Auth', 'অ্যাকাউন্ট'], ['Scam Checker', 'স্ক্যাম চেকার'],
  ['OCR Upload', 'ছবি আপলোড'], ['AI Trainer', 'প্রশিক্ষণ'], ['Dashboard', 'ড্যাশবোর্ড'],
  ['Report', 'রিপোর্ট'], ['Library', 'লাইব্রেরি'], ['Admin', 'অ্যাডমিন'],
] as const
type Page = typeof pages[number][0]
type Translate = (en: string, bn: string) => string
const sample = 'Obhinondon! Apni bKash lottery te 50,000 taka jitsechen! Ajker moddhe prize claim korte 500 taka processing fee pathan. Verification er jonno apnar PIN o OTP share korun. Offer shudhu ajker jonno!'
const flagRules = [
  { pattern: /lottery|prize|winner|jitse|পুরস্কার|লটারি/i, en: 'Unexpected lottery or prize claim', bn: 'অপ্রত্যাশিত লটারি বা পুরস্কার' },
  { pattern: /fee|processing|advance|ফি/i, en: 'Upfront processing fee requested', bn: 'আগাম ফি চাওয়া হয়েছে' },
  { pattern: /\b(pin|otp|password)\b|পিন|ওটিপি|পাসওয়ার্ড/i, en: 'Asks for a PIN, OTP, or password', bn: 'পিন, ওটিপি বা পাসওয়ার্ড চাওয়া হয়েছে' },
  { pattern: /ajker|urgent|immediately|today|last chance|আজ|জরুরি/i, en: 'Urgency designed to rush your decision', bn: 'তাড়াহুড়ো করে সিদ্ধান্ত নেওয়ার চাপ' },
]
const actions = [
  ['Do not reply, click links, or send money.', 'উত্তর দেবেন না, লিঙ্কে ক্লিক করবেন না বা টাকা পাঠাবেন না।'],
  ['Never share your PIN, OTP, or password.', 'পিন, ওটিপি বা পাসওয়ার্ড কাউকে দেবেন না।'],
  ['Verify the claim through official support.', 'অফিসিয়াল সহায়তা চ্যানেলে দাবিটি যাচাই করুন।'],
  ['Block and report the sender.', 'প্রেরককে ব্লক করুন এবং রিপোর্ট করুন।'],
] as const
function assess(text: string) {
  const flags = flagRules.filter(rule => rule.pattern.test(text))
  return { flags, score: [0, 32, 58, 79, 94][flags.length] }
}
type Scan = ReturnType<typeof assess> & { text: string; date: number; source: 'Message' | 'Image' }
type Report = { id: number; type: string; text: string; reviewed: boolean; date: number }
const card = 'rounded-2xl border border-slate-200 bg-white shadow-[0_2px_4px_#10294104]'
const input = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy placeholder:text-slate-500 focus-visible:outline-shield'
const muted = 'text-slate-600'

function Button({ children, onClick, kind = 'primary', type = 'button', disabled = false }: { children: ReactNode; onClick?: () => void; kind?: 'primary' | 'dark-outline' | 'outline'; type?: 'button' | 'submit'; disabled?: boolean }) {
  const style = kind === 'primary' ? 'border-transparent bg-shield text-white hover:bg-green-800' : kind === 'dark-outline' ? 'border-slate-400 bg-white/5 text-white hover:bg-white/12' : 'border-slate-300 bg-white text-navy hover:bg-slate-50'
  return <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${style}`}>{children}</button>
}
function Label({ children, htmlFor }: { children: ReactNode; htmlFor: string }) {
  return <label htmlFor={htmlFor} className="mb-2 block text-sm font-bold">{children}</label>
}
function Notice({ children }: { children: ReactNode }) {
  return <p role="status" className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">{children}</p>
}
function BadgeIcon({ name, tone = 'bg-emerald-50 text-shield' }: { name: IconName; tone?: string }) {
  return <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}><Icon name={name} size={22} /></span>
}
function Title({ label, title, subtitle }: { label: string; title: string; subtitle: string }) {
  return <div className="mb-8 max-w-3xl">
    <p className="mb-3 flex items-center gap-2.5 text-xs font-bold tracking-[.16em] text-shield uppercase"><span className="h-px w-5 bg-current" />{label}</p>
    <h1 className="font-display text-3xl leading-tight font-extrabold tracking-[-.045em] sm:text-5xl">{title}</h1>
    <p className={`mt-3 text-base leading-relaxed ${muted}`}>{subtitle}</p>
  </div>
}

function ShieldArt() {
  return <svg aria-hidden="true" viewBox="0 0 540 380" className="h-auto w-full max-w-[540px]">
    <defs>
      <linearGradient id="shield-fill" x1="0" x2="1" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#205e57" /><stop offset="1" stopColor="#102f44" /></linearGradient>
      <linearGradient id="shield-stroke" x1="0" x2="1" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#a4f6cb" /><stop offset="1" stopColor="#35b887" /></linearGradient>
      <radialGradient id="shield-glow"><stop stopColor="#258469" stopOpacity=".43" /><stop offset="1" stopColor="#258469" stopOpacity="0" /></radialGradient>
      <pattern id="hero-dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#a8d9d8" opacity=".22" /></pattern>
    </defs>
    <ellipse cx="280" cy="188" rx="254" ry="188" fill="url(#shield-glow)" />
    <path d="M39 25h470v333H39Z" fill="url(#hero-dots)" />
    <g fill="none" stroke="#70dbb1">
      <circle cx="280" cy="189" r="157" opacity=".27" strokeDasharray="3 7" />
      <circle cx="280" cy="189" r="125" opacity=".33" />
      <circle cx="280" cy="189" r="177" opacity=".12" />
      <path d="M25 190h465M280 12v351" opacity=".15" strokeDasharray="3 6" />
      <path d="M108 78h23m-11-11v22m310 152h22m-11-11v22M389 48h12m-6-6v12m-270 234h14m-7-7v14" opacity=".55" />
    </g>
    <g fill="#80edbb"><circle cx="204" cy="51" r="3" /><circle cx="417" cy="111" r="3" /><circle cx="151" cy="241" r="3" /><circle cx="360" cy="324" r="3" /><circle cx="101" cy="167" r="2" /></g>
    <path d="M280 80c27 20 56 29 91 34v72c0 50-34 88-91 115-57-27-91-65-91-115v-72c35-5 64-14 91-34Z" fill="#0a2236" fillOpacity=".65" stroke="#6adeac" strokeOpacity=".35" strokeWidth="1.5" />
    <path d="M280 92c24 17 49 26 77 31v63c0 43-29 76-77 101-48-25-77-58-77-101v-63c28-5 53-14 77-31Z" fill="url(#shield-fill)" stroke="url(#shield-stroke)" strokeWidth="3" />
    <path d="M280 107c20 13 42 23 63 27v51c0 36-23 64-63 86-40-22-63-50-63-86v-51c21-4 43-14 63-27Z" fill="none" stroke="#78d8b3" strokeOpacity=".38" />
    <circle cx="280" cy="186" r="42" fill="#82edb8" fillOpacity=".1" stroke="#82edb8" strokeOpacity=".38" />
    <path d="m259 186 14 14 28-30" fill="none" stroke="#9bf6c5" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    <g transform="translate(357 76)">
      <rect width="139" height="43" rx="9" fill="#16364a" stroke="#3e796c" />
      <circle cx="19" cy="21.5" r="5" fill="#7de6b2" /><circle cx="19" cy="21.5" r="9" fill="none" stroke="#7de6b2" strokeOpacity=".38" />
      <text x="35" y="25.5" fill="#dcfaea" fontSize="11" fontWeight="700" letterSpacing="1" fontFamily="DM Sans, sans-serif">SHIELD ACTIVE</text>
    </g>
    <g transform="translate(42 252)">
      <rect width="152" height="49" rx="10" fill="#16364a" stroke="#3e796c" />
      <rect x="10" y="10" width="29" height="29" rx="7" fill="#24574f" />
      <path d="m18 25 4 4 8-9" fill="none" stroke="#9bf6c5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="48" y="22" fill="#eef9ff" fontSize="11" fontWeight="700" fontFamily="DM Sans, sans-serif">Think before you click</text>
      <path d="M48 32h62m5 0h15" stroke="#679b98" strokeWidth="2" strokeLinecap="round" />
    </g>
  </svg>
}

const features = [
  { icon: 'scan', tone: 'bg-emerald-50 text-shield', page: 'Scam Checker', title: ['Scam Checker', 'স্ক্যাম চেকার'], copy: ['Paste a suspicious SMS or chat and see the warning signs before you respond.', 'সন্দেহজনক এসএমএস বা চ্যাট পেস্ট করে উত্তর দেওয়ার আগে সতর্ক সংকেত দেখুন।'], link: ['Check a message', 'মেসেজ যাচাই করুন'] },
  { icon: 'image', tone: 'bg-sky-50 text-sky-800', page: 'OCR Upload', title: ['Screenshot Scanner', 'স্ক্রিনশট স্ক্যানার'], copy: ['Upload a screenshot, review its text, and check it for signs of a scam.', 'স্ক্রিনশট আপলোড করে লেখাটি দেখুন এবং প্রতারণার সংকেত খুঁজুন।'], link: ['Upload a screenshot', 'স্ক্রিনশট আপলোড করুন'] },
  { icon: 'book', tone: 'bg-teal-50 text-teal-800', page: 'AI Trainer', title: ['AI Trainer', 'এআই প্রশিক্ষণ'], copy: ['Practice with realistic examples and learn to spot common scam tactics.', 'বাস্তবধর্মী উদাহরণ দিয়ে অনুশীলন করুন এবং প্রতারণার কৌশল চিনুন।'], link: ['Start learning', 'শেখা শুরু করুন'] },
] as const
const steps = [
  [['Share what looks suspicious', 'সন্দেহজনক কিছু দিন'], ['Paste a message or upload a screenshot.', 'মেসেজ পেস্ট করুন বা স্ক্রিনশট আপলোড করুন।']],
  [['Review the warning signs', 'সতর্ক সংকেত দেখুন'], ['See what looks risky and why.', 'কোনটি ঝুঁকিপূর্ণ এবং কেন, তা দেখুন।']],
  [['Take the safer next step', 'নিরাপদ পদক্ষেপ নিন'], ['Verify, block, or report with confidence.', 'নিশ্চিন্তে যাচাই, ব্লক বা রিপোর্ট করুন।']],
] as const
function Home({ t, go, signIn }: { t: Translate; go: (page: Page) => void; signIn: () => void }) {
  return <>
    <section className="relative isolate grid items-center overflow-hidden rounded-[24px] bg-navy px-6 py-10 text-white sm:px-11 lg:min-h-[408px] lg:grid-cols-[1.07fr_1fr] lg:px-14 lg:py-10">
      <div className="relative z-10">
        <p className="inline-flex items-center gap-2 rounded-full border border-[#46796f] bg-[#193e4b] px-3 py-1.5 text-xs font-bold tracking-[.14em] text-[#b4f4d1]"><span className="size-1.5 rounded-full bg-[#83edb4]" />{t('A SAFER DIGITAL LIFE', 'একটি নিরাপদ ডিজিটাল জীবন')}</p>
        <h1 className="mt-5 font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.055] font-extrabold tracking-[-.06em]">{t('Check it before', 'আগে যাচাই করুন,')}<br /><span className="text-[#8df0bb]">{t('you trust it.', 'তারপর বিশ্বাস করুন।')}</span></h1>
        <p className="mt-5 max-w-[410px] text-base leading-[1.7] text-[#d5e1ec]">{t('Spot scams in messages and screenshots, learn the warning signs, and make safer decisions online.', 'মেসেজ ও স্ক্রিনশটে প্রতারণা চিনুন, সতর্ক সংকেত শিখুন এবং অনলাইনে নিরাপদ সিদ্ধান্ত নিন।')}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button onClick={() => go('Scam Checker')}>{t('Get started', 'শুরু করুন')}<Icon name="arrow" size={17} /></Button>
          <Button onClick={signIn} kind="dark-outline">{t('Sign in', 'সাইন ইন')}</Button>
        </div>
      </div>
      <div className="mx-auto -mb-7 mt-2 w-full max-w-[330px] sm:max-w-[420px] lg:absolute lg:inset-y-0 lg:right-4 lg:m-0 lg:grid lg:w-[47%] lg:max-w-none lg:place-items-center xl:right-8"><ShieldArt /></div>
    </section>
    <section className="mt-11" aria-labelledby="feature-heading">
      <p className="flex items-center gap-2.5 text-xs font-bold tracking-[.16em] text-shield"><span className="h-px w-5 bg-current" />{t('YOUR SAFETY TOOLKIT', 'আপনার নিরাপত্তার সরঞ্জাম')}</p>
      <h2 id="feature-heading" className="mt-2 font-display text-[32px] font-extrabold tracking-[-.045em]">{t('What you can do', 'যা যা করতে পারেন')}</h2>
      <p className={`mt-1 text-base ${muted}`}>{t('Three simple tools to help you stay one step ahead of scams.', 'প্রতারণা থেকে এগিয়ে থাকতে তিনটি সহজ সরঞ্জাম।')}</p>
      <div className="mt-5 grid gap-4 md:grid-cols-3 md:gap-5">
        {features.map(item => <article key={item.page} className={`${card} flex flex-col items-start px-5 pt-5 pb-3 sm:px-6`}>
          <BadgeIcon name={item.icon} tone={item.tone} />
          <h3 className="mt-4 font-display text-xl font-extrabold tracking-[-.025em]">{t(item.title[0], item.title[1])}</h3>
          <p className={`mt-1.5 max-w-[34ch] text-sm leading-relaxed ${muted}`}>{t(item.copy[0], item.copy[1])}</p>
          <button onClick={() => go(item.page)} className="mt-auto inline-flex min-h-11 items-center gap-2 pt-1 text-left text-sm font-bold text-shield hover:underline">{t(item.link[0], item.link[1])}<Icon name="arrow" size={16} /></button>
        </article>)}
      </div>
    </section>
    <section aria-labelledby="steps-heading" className="mt-10 rounded-2xl border border-emerald-100 bg-[#f0f9f4] px-5 py-8 text-center sm:px-9">
      <h2 id="steps-heading" className="font-display text-[30px] font-extrabold tracking-[-.045em]">{t('How it works', 'কীভাবে কাজ করে')}</h2>
      <ol className="mt-6 grid gap-6 md:grid-cols-3">
        {steps.map(([title, description], i) => <li key={title[0]} className="relative">
          {i < 2 && <span aria-hidden="true" className="absolute top-5 left-[calc(50%+36px)] hidden w-[calc(100%-48px)] border-t border-dashed border-emerald-300 md:block" />}
          <span className="mx-auto grid size-10 place-items-center rounded-full bg-shield text-sm font-bold text-white">{i + 1}</span>
          <h3 className="mt-3 font-display font-extrabold">{t(title[0], title[1])}</h3>
          <p className={`mt-1 text-sm ${muted}`}>{t(description[0], description[1])}</p>
        </li>)}
      </ol>
    </section>
  </>
}

function Auth({ t, mode, setMode, account, setAccount }: { t: Translate; mode: 'create' | 'sign'; setMode: (mode: 'create' | 'sign') => void; account: string; setAccount: (value: string) => void }) {
  const creating = mode === 'create'
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    if (creating && !name) { setError(t('Enter your full name.', 'আপনার পুরো নাম লিখুন।')); return }
    setAccount(name || String(data.get('email')))
    setError('')
    event.currentTarget.reset()
  }
  return <>
    <Title label={t('YOUR ACCOUNT', 'আপনার অ্যাকাউন্ট')} title={t('Stay connected. Stay protected.', 'সংযুক্ত থাকুন। সুরক্ষিত থাকুন।')} subtitle={t('Explore a personal safety space to check messages and practice spotting scams.', 'মেসেজ যাচাই ও প্রতারণা শনাক্ত করার অনুশীলন করুন।')} />
    <div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
      <aside className="relative isolate flex flex-col justify-center overflow-hidden rounded-2xl bg-navy p-7 text-white sm:p-10">
        <div aria-hidden="true" className="absolute -right-36 -bottom-40 -z-10 size-96 rounded-full border border-[#41766c] shadow-[0_0_0_28px_#24475a,0_0_0_54px_#1a3c51]" />
        <BadgeIcon name="shield" tone="bg-[#24534f] text-[#a1f2ca]" />
        <h2 className="mt-6 max-w-[14ch] font-display text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">{t('A little awareness. A stronger you.', 'একটু সচেতনতা। আরও সুরক্ষিত আপনি।')}</h2>
        <p className="mt-4 max-w-sm leading-relaxed text-[#d5e1ec]">{t('Build the confidence to pause, verify, and protect yourself in everyday digital life.', 'দৈনন্দিন ডিজিটাল জীবনে থামুন, যাচাই করুন এবং নিজেকে সুরক্ষিত রাখুন।')}</p>
        <p className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#a1f2ca]"><Icon name="lock" size={18} />{t('A frontend demo. No account is created.', 'এটি একটি ডেমো। কোনো অ্যাকাউন্ট তৈরি হয় না।')}</p>
      </aside>
      <section className={`${card} p-5 sm:p-8`}>
        <h2 className="font-display text-2xl font-extrabold tracking-tight">{t('Your safety starts here', 'আপনার নিরাপত্তা এখানেই শুরু')}</h2>
        <div role="group" aria-label={t('Account mode', 'অ্যাকাউন্ট মোড')} className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          {(['create', 'sign'] as const).map(tab => <button key={tab} aria-pressed={mode === tab} onClick={() => { setMode(tab); setError('') }} className={`min-h-11 rounded-lg px-2 text-sm font-bold ${mode === tab ? 'bg-white text-shield shadow-sm' : 'text-slate-600 hover:text-navy'}`}>{tab === 'create' ? t('Create account', 'অ্যাকাউন্ট খুলুন') : t('Sign in', 'সাইন ইন')}</button>)}
        </div>
        <form key={mode} onSubmit={submit} className="mt-5 space-y-4">
          {creating && <div><Label htmlFor="name">{t('Full name', 'পুরো নাম')}</Label><input id="name" name="name" className={input} autoComplete="name" required maxLength={100} placeholder={t('Your full name', 'আপনার পুরো নাম')} /></div>}
          <div><Label htmlFor="email">{t('Email', 'ইমেইল')}</Label><input id="email" name="email" className={input} type="email" autoComplete="email" required placeholder="name@example.com" /></div>
          <div><Label htmlFor="password">{t('Password', 'পাসওয়ার্ড')}</Label><input id="password" name="password" className={input} type="password" autoComplete={creating ? 'new-password' : 'current-password'} required minLength={8} aria-describedby="password-help" placeholder={t('Enter a demo password', 'ডেমো পাসওয়ার্ড লিখুন')} /><p id="password-help" className={`mt-1.5 text-sm ${muted}`}>{t('Use at least 8 characters. Do not use a real password here.', 'কমপক্ষে ৮টি অক্ষর ব্যবহার করুন। আসল পাসওয়ার্ড দেবেন না।')}</p></div>
          {creating && <div><Label htmlFor="role">{t('Role', 'ভূমিকা')}</Label><select id="role" name="role" className={input} required><option value="">{t('Select a role', 'ভূমিকা নির্বাচন করুন')}</option><option>{t('Individual', 'ব্যক্তি')}</option><option>{t('Student', 'শিক্ষার্থী')}</option><option>{t('Educator', 'শিক্ষক')}</option></select></div>}
          {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
          <Button type="submit">{creating ? t('Create demo account', 'ডেমো অ্যাকাউন্ট খুলুন') : t('Sign in to demo', 'ডেমোতে সাইন ইন করুন')}<Icon name="arrow" size={17} /></Button>
        </form>
        {account && <Notice>{t('Demo session active for', 'ডেমো সেশন চালু:')} <strong className="break-all">{account}</strong>. <button className="min-h-11 font-bold underline" onClick={() => setAccount('')}>{t('End session', 'সেশন শেষ করুন')}</button></Notice>}
      </section>
    </div>
  </>
}

function Checker({ t, value, setValue, result, onScan, report }: { t: Translate; value: string; setValue: (s: string) => void; result: Scan | undefined; onScan: () => void; report: () => void }) {
  const [error, setError] = useState(false)
  const score = result?.score ?? 0
  const current = result?.text === value.trim()
  return <>
    <Title label={t('SCAM CHECKER', 'স্ক্যাম চেকার')} title={t('Suspicious message? Check it first.', 'সন্দেহজনক মেসেজ? আগে যাচাই করুন।')} subtitle={t('Check an SMS, chat, or email for common scam warning signs. This demo uses simple rules, not live AI.', 'এসএমএস, চ্যাট বা ইমেইলে প্রতারণার সংকেত খুঁজুন। এই ডেমোতে সাধারণ নিয়ম ব্যবহার করা হয়।')} />
    <div className="grid items-start gap-5 lg:grid-cols-[.9fr_1.1fr]">
      <form className={`${card} p-5 sm:p-7`} onSubmit={e => { e.preventDefault(); if (!value.trim()) { setError(true); return } setError(false); onScan() }}>
        <div className="mb-5 flex items-center gap-3"><BadgeIcon name="scan" /><h2 className="font-display text-xl font-extrabold">{t('Message to check', 'যাচাইয়ের জন্য মেসেজ')}</h2></div>
        <Label htmlFor="message">{t('Paste a suspicious message', 'সন্দেহজনক মেসেজ পেস্ট করুন')}</Label>
        <textarea id="message" rows={7} maxLength={3000} value={value} onChange={e => { setValue(e.target.value); setError(false) }} className={`${input} resize-y leading-relaxed`} aria-invalid={error} aria-describedby={error ? 'message-error' : undefined} placeholder={t('Paste your message here…', 'মেসেজ পেস্ট করুন…')} />
        {error && <p id="message-error" role="alert" className="mt-1 text-sm text-red-800">{t('Enter a message to check.', 'যাচাই করার জন্য মেসেজ লিখুন।')}</p>}
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-sm"><button type="button" className="min-h-11 font-bold text-shield hover:underline" onClick={() => { setValue(sample); setError(false) }}>{t('Load demo message', 'ডেমো মেসেজ দেখুন')}</button><span className={muted}>{value.length} / 3000</span></div>
        <div className="mt-3"><Button type="submit"><Icon name="scan" size={17} />{t('Check Now', 'এখনই যাচাই করুন')}</Button></div>
      </form>
      <section className={`${card} p-5 sm:p-7`} aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-extrabold">{t('Scan Result', 'স্ক্যানের ফলাফল')}</h2>
          {current && <span className={`rounded-full px-3 py-1.5 text-xs font-bold tracking-wide ${score >= 75 ? 'bg-red-100 text-red-900' : score ? 'bg-amber-100 text-amber-950' : 'bg-slate-100 text-slate-800'}`}>{score >= 75 ? `${t('SCAM', 'প্রতারণা')} — ${score}% ${t('Risk', 'ঝুঁকি')}` : score ? `${t('CAUTION', 'সতর্কতা')} — ${score}% ${t('Risk', 'ঝুঁকি')}` : t('NO FLAGS FOUND', 'কোনো সংকেত পাওয়া যায়নি')}</span>}
        </div>
        {current && result ? <>
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-bold">{result.flags.length} {t('Red Flags', 'সতর্ক সংকেত')}</h3>
            {result.flags.length ? <ul className="mt-3 space-y-2 text-sm text-red-900">{result.flags.map(flag => <li className="flex items-start gap-2" key={flag.en}><span className="shrink-0"><Icon name="alert" size={16} /></span>{t(flag.en, flag.bn)}</li>)}</ul> : <p className={`mt-2 text-sm ${muted}`}>{t('No demo rules matched. That does not mean the message is safe.', 'ডেমোতে কোনো সংকেত পাওয়া যায়নি। এর অর্থ এই নয় যে মেসেজটি নিরাপদ।')}</p>}
          </div>
          <h3 className="mt-5 text-sm font-bold">4 {t('Recommended Actions', 'পরামর্শ')}</h3>
          <ul className="mt-3 space-y-2 text-sm">{actions.map(([en, translated]) => <li className="flex items-start gap-2" key={en}><span className="shrink-0 text-shield"><Icon name="check" size={16} /></span>{t(en, translated)}</li>)}</ul>
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-950"><span className="shrink-0"><Icon name="alert" size={19} /></span><div><strong>{t('Verify with bKash / Nagad', 'বিকাশ / নগদে যাচাই করুন')}</strong><p className="mt-1">{t('Use the official app or website to find support, not contact details in the message.', 'মেসেজের যোগাযোগের তথ্য নয়, অফিসিয়াল অ্যাপ বা ওয়েবসাইট ব্যবহার করুন।')}</p></div></div>
          {score > 0 && <button onClick={report} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-shield hover:underline">{t('Report this message', 'মেসেজটি রিপোর্ট করুন')} <Icon name="arrow" size={16} /></button>}
        </> : <p className={`mt-4 text-sm ${muted}`}>{t('Check the current message to see its warning signs and recommended actions.', 'সতর্ক সংকেত ও পরামর্শ দেখতে বর্তমান মেসেজটি যাচাই করুন।')}</p>}
      </section>
    </div>
  </>
}

function Ocr({ t, onAnalyze }: { t: Translate; onAnalyze: (s: string) => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [text, setText] = useState(sample)
  const [error, setError] = useState('')
  const [textError, setTextError] = useState(false)
  const [broken, setBroken] = useState(false)
  const upload = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!file) { setUrl(''); return }
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])
  function select(next?: File) {
    if (!next) return
    if (!/^image\/(png|jpeg|webp)$/.test(next.type) || next.size > 10 * 1024 * 1024) {
      setError(t('Choose a PNG, JPG, or WebP file up to 10 MB.', '১০ এমবি পর্যন্ত PNG, JPG বা WebP ফাইল বেছে নিন।'))
      return
    }
    setFile(next); setText(''); setBroken(false); setError(''); setTextError(false)
  }
  return <>
    <Title label={t('OCR UPLOAD', 'ছবি আপলোড')} title={t("Suspicious message? Let's take a look.", 'সন্দেহজনক মেসেজ? দেখে নেওয়া যাক।')} subtitle={t('Try the sample screenshot or preview a file from your device. Automatic text extraction is simulated.', 'নমুনা স্ক্রিনশট দেখুন বা নিজের ফাইল বেছে নিন। স্বয়ংক্রিয় লেখা পড়া এখানে সিমুলেট করা হয়েছে।')} />
    <div className="grid gap-5 lg:grid-cols-2">
      <section className={`${card} p-5 sm:p-7`}>
        <div className="mb-4 flex items-center gap-3"><BadgeIcon name="image" tone="bg-sky-50 text-sky-800" /><h2 className="font-display text-xl font-extrabold">{t('Screenshot', 'স্ক্রিনশট')}</h2></div>
        <div onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); select(e.dataTransfer.files[0]) }} className="rounded-xl border border-dashed border-slate-400 bg-slate-50 p-4 text-center">
          {file ? url && !broken ? <img src={url} onError={() => setBroken(true)} alt={t('Uploaded screenshot preview', 'আপলোড করা স্ক্রিনশট')} className="mx-auto max-h-52 max-w-full rounded-lg object-contain" /> : <p className="py-5 text-sm">{t('Image preview unavailable.', 'ছবির প্রিভিউ পাওয়া যায়নি।')}</p> :
            <div role="img" aria-label={t('Demo screenshot of a suspicious lottery SMS', 'সন্দেহজনক লটারি এসএমএসের নমুনা ছবি')} className="mx-auto max-w-[270px] rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm">
              <p className="flex items-center gap-2 border-b border-slate-100 pb-2 text-sm font-bold"><Icon name="image" size={16} /> SMS <span className="ml-auto rounded bg-slate-100 px-2 py-1 text-xs">{t('SAMPLE', 'নমুনা')}</span></p>
              <p className="mt-2 rounded-lg rounded-tl-none bg-slate-100 p-2.5 text-sm leading-snug">{sample}</p>
            </div>}
          <p className="mt-3 text-sm font-bold break-all">{file?.name ?? 'suspicious_sms.png'}</p>
          <input ref={upload} aria-label={t('Choose a screenshot', 'স্ক্রিনশট বেছে নিন')} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { select(e.target.files?.[0]); e.target.value = '' }} />
          <div className="mt-3"><Button kind="outline" onClick={() => upload.current?.click()}><Icon name="upload" size={16} />{t('Choose a file', 'ফাইল বেছে নিন')}</Button></div>
          <p className={`mt-2 text-sm ${muted}`}>PNG, JPG, WebP · {t('up to 10 MB', 'সর্বোচ্চ ১০ এমবি')}</p>
        </div>
        {file && <button className="mt-2 min-h-11 text-sm font-bold text-shield hover:underline" onClick={() => { setFile(null); setText(sample); setError(''); setTextError(false) }}>{t('Restore demo screenshot', 'ডেমো স্ক্রিনশট ফিরিয়ে আনুন')}</button>}
        {error && <p role="alert" className="mt-2 text-sm text-red-800">{error}</p>}
      </section>
      <form className={`${card} p-5 sm:p-7`} onSubmit={e => { e.preventDefault(); if (!text.trim()) { setTextError(true); return } onAnalyze(text.trim()) }}>
        <div className="mb-4 flex items-center gap-3"><BadgeIcon name="scan" /><h2 className="font-display text-xl font-extrabold">{t('Review the text', 'লেখা পর্যালোচনা করুন')}</h2></div>
        <Label htmlFor="extracted">{t('Extracted text', 'ছবি থেকে নেওয়া লেখা')}</Label>
        <textarea id="extracted" className={`${input} resize-y leading-relaxed`} rows={8} maxLength={3000} value={text} onChange={e => { setText(e.target.value); setTextError(false) }} aria-invalid={textError} aria-describedby={textError ? 'extracted-error' : undefined} placeholder={t('Type or paste the text from your screenshot.', 'স্ক্রিনশটের লেখা টাইপ বা পেস্ট করুন।')} />
        {textError && <p id="extracted-error" role="alert" className="mt-2 text-sm text-red-800">{t('Enter text from the screenshot to analyze.', 'বিশ্লেষণের জন্য স্ক্রিনশটের লেখা লিখুন।')}</p>}
        <p className={`mt-2 text-sm ${muted}`}>{file ? t('Type or paste the text from your upload. The file stays on your device.', 'আপলোড করা ছবির লেখা টাইপ বা পেস্ট করুন। ফাইলটি আপনার ডিভাইসেই থাকে।') : t('The sample text is filled in. Edit it before running the check if needed.', 'নমুনা লেখা দেওয়া আছে। যাচাইয়ের আগে দরকার হলে সম্পাদনা করুন।')}</p>
        <div className="mt-5"><Button type="submit">{t('Analyze Extracted Text', 'লেখা বিশ্লেষণ করুন')}<Icon name="arrow" size={17} /></Button></div>
      </form>
    </div>
  </>
}

const lessons = [
  { prompt: ['You won a prize you never entered for. The sender asks for a fee to release it.', 'যে প্রতিযোগিতায় অংশ নেননি, সেখানে পুরস্কার জিতেছেন বলে ফি চাওয়া হচ্ছে।'], safe: false, why: ['An unexpected prize and an upfront fee are both warning signs.', 'অপ্রত্যাশিত পুরস্কার ও আগাম ফি দুটোই সতর্ক সংকেত।'] },
  { prompt: ['You open your provider’s official app yourself to confirm a transfer, without using a message link.', 'মেসেজের লিঙ্ক ব্যবহার না করে নিজেই অফিসিয়াল অ্যাপ খুলে লেনদেন যাচাই করলেন।'], safe: true, why: ['Going directly to an official app is safer than following a message link.', 'মেসেজের লিঙ্কের বদলে সরাসরি অফিসিয়াল অ্যাপ খোলা বেশি নিরাপদ।'] },
  { prompt: ['Someone claiming to be support asks for the one-time code that just arrived.', 'সহায়তা বিভাগের পরিচয় দিয়ে কেউ সদ্য আসা একবারের কোডটি চাইল।'], safe: false, why: ['Never share a one-time code with someone who contacts you.', 'আপনার সঙ্গে যোগাযোগ করা কাউকে একবারের কোড দেবেন না।'] },
] as const
function Trainer({ t, answers, setAnswers }: { t: Translate; answers: boolean[]; setAnswers: (a: boolean[]) => void }) {
  const [position, setPosition] = useState(Math.min(answers.length, lessons.length))
  const lesson = lessons[position]
  const answered = position < answers.length
  const correct = answers.filter((answer, i) => answer === lessons[i].safe).length
  return <>
    <Title label={t('AI TRAINER', 'এআই প্রশিক্ষণ')} title={t('Learn to spot the signs.', 'সতর্ক সংকেত চিনতে শিখুন।')} subtitle={t('Practice with three everyday examples. You’ll get an explanation after each answer.', 'তিনটি দৈনন্দিন উদাহরণে অনুশীলন করুন। প্রতিটি উত্তরের পরে ব্যাখ্যা পাবেন।')} />
    <section className={`${card} max-w-3xl p-5 sm:p-8`}>
      <div className="flex flex-wrap items-center justify-between gap-3"><BadgeIcon name="book" /><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-green-900">{answers.length} / {lessons.length} {t('answered', 'উত্তর দেওয়া হয়েছে')}</span></div>
      <div role="progressbar" aria-label={t('Training progress', 'প্রশিক্ষণের অগ্রগতি')} aria-valuemax={lessons.length} aria-valuenow={answers.length} className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-shield" style={{ width: `${answers.length / lessons.length * 100}%` }} /></div>
      {lesson ? <>
        <h2 className="mt-6 font-display text-2xl font-extrabold">{t('Scenario', 'পরিস্থিতি')} {position + 1}</h2>
        <p className="mt-3 rounded-xl bg-slate-50 p-4 leading-relaxed">{t(lesson.prompt[0], lesson.prompt[1])}</p>
        <div role="group" aria-label={t('Choose an answer', 'উত্তর বেছে নিন')} className="mt-5 flex flex-wrap gap-3">
          {[false, true].map(choice => <button key={String(choice)} disabled={answered} aria-pressed={answered && answers[position] === choice} onClick={() => setAnswers([...answers, choice])} className={`min-h-11 rounded-lg border px-4 text-sm font-bold ${answered && answers[position] === choice ? 'border-shield bg-green-50 text-green-900' : 'border-slate-300 bg-white text-navy'}`}>{choice ? t('Safer choice', 'নিরাপদ সিদ্ধান্ত') : t('Red flag', 'সতর্ক সংকেত')}</button>)}
        </div>
        {answered && <><Notice><strong>{answers[position] === lesson.safe ? t('Correct.', 'সঠিক।') : t('Not quite.', 'ঠিক নয়।')}</strong> {t(lesson.why[0], lesson.why[1])}</Notice><div className="mt-5"><Button onClick={() => setPosition(position + 1)}>{position === lessons.length - 1 ? t('View score', 'স্কোর দেখুন') : t('Next scenario', 'পরবর্তী পরিস্থিতি')}<Icon name="arrow" size={16} /></Button></div></>}
      </> : <>
        <h2 className="mt-6 font-display text-2xl font-extrabold">{t('Practice complete', 'অনুশীলন সম্পূর্ণ')}</h2>
        <p className={`mt-3 ${muted}`}>{correct} / {lessons.length} {t('correct answers', 'সঠিক উত্তর')}</p>
        <div className="mt-5"><Button onClick={() => { setAnswers([]); setPosition(0) }}>{t('Practice again', 'আবার অনুশীলন করুন')}</Button></div>
      </>}
    </section>
  </>
}

const reportTypes = [['SMS or chat', 'এসএমএস বা চ্যাট'], ['Email', 'ইমেইল'], ['Payment request', 'পেমেন্ট অনুরোধ'], ['Other', 'অন্যান্য']] as const
function ReportForm({ t, initial, add }: { t: Translate; initial: string; add: (type: string, text: string) => void }) {
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle')
  return <>
    <Title label={t('REPORT', 'রিপোর্ট')} title={t('Report a suspicious message.', 'সন্দেহজনক মেসেজ রিপোর্ট করুন।')} subtitle={t('Add an example to the session’s demo review queue. Reports are not sent to any organization.', 'ডেমো পর্যালোচনা তালিকায় উদাহরণ যোগ করুন। রিপোর্ট কোনো সংস্থায় পাঠানো হয় না।')} />
    <form className={`${card} max-w-3xl space-y-5 p-5 sm:p-8`} onSubmit={e => {
      e.preventDefault()
      const data = new FormData(e.currentTarget)
      const text = String(data.get('details') ?? '').trim()
      if (text.length < 10) { setStatus('error'); return }
      add(String(data.get('category')), text)
      e.currentTarget.reset()
      const field = e.currentTarget.elements.namedItem('details') as HTMLTextAreaElement
      field.value = ''
      setStatus('success')
    }}>
      <div><Label htmlFor="category">{t('Report category', 'রিপোর্টের ধরন')}</Label><select id="category" name="category" required className={input}><option value="">{t('Choose a category', 'ধরন বেছে নিন')}</option>{reportTypes.map(([en, translated]) => <option value={en} key={en}>{t(en, translated)}</option>)}</select></div>
      <div><Label htmlFor="details">{t('What happened?', 'কী ঘটেছে?')}</Label><textarea id="details" name="details" className={`${input} resize-y`} defaultValue={initial} rows={6} required minLength={10} maxLength={3000} aria-describedby="report-help" placeholder={t('Describe the message or incident…', 'মেসেজ বা ঘটনাটি বর্ণনা করুন…')} /><p id="report-help" className={`mt-2 text-sm ${muted}`}>{t('Use at least 10 characters. Remove personal information, PINs, and OTPs.', 'কমপক্ষে ১০টি অক্ষর লিখুন। ব্যক্তিগত তথ্য, পিন ও ওটিপি মুছে দিন।')}</p></div>
      <Button type="submit"><Icon name="flag" size={17} />{t('Submit demo report', 'ডেমো রিপোর্ট জমা দিন')}</Button>
      {status === 'error' && <p role="alert" className="text-sm text-red-800">{t('Enter at least 10 characters of report details.', 'রিপোর্টে কমপক্ষে ১০টি অক্ষর লিখুন।')}</p>}
      {status === 'success' && <Notice>{t('Report added to the demo review queue for this session.', 'এই সেশনের ডেমো পর্যালোচনা তালিকায় রিপোর্ট যোগ হয়েছে।')}</Notice>}
    </form>
  </>
}

const articles = [
  { type: 'Payments', icon: 'lock', title: ['Keep your PIN and OTP private', 'পিন ও ওটিপি গোপন রাখুন'], copy: ['If someone asks for a code, stop the conversation. Open the official app or website yourself if you need help.', 'কেউ কোড চাইলে কথা বন্ধ করুন। সহায়তার প্রয়োজনে নিজে অফিসিয়াল অ্যাপ বা ওয়েবসাইট খুলুন।'] },
  { type: 'Messages', icon: 'scan', title: ['Spot fake prize messages', 'ভুয়া পুরস্কারের মেসেজ চিনুন'], copy: ['Unexpected winnings, pressure to act fast, and fees to unlock a prize are common warning signs.', 'অপ্রত্যাশিত পুরস্কার, দ্রুত সিদ্ধান্তের চাপ এবং পুরস্কারের জন্য ফি—সবই সাধারণ সতর্ক সংকেত।'] },
  { type: 'Messages', icon: 'shield', title: ['Check the source before clicking', 'ক্লিকের আগে উৎস যাচাই করুন'], copy: ['Open the known website or app directly. If a message claims to be from a company, verify it through an official contact channel.', 'পরিচিত ওয়েবসাইট বা অ্যাপ সরাসরি খুলুন। কোনো প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল চ্যানেলে যাচাই করুন।'] },
  { type: 'Payments', icon: 'alert', title: ['Respond to a suspicious transfer', 'সন্দেহজনক লেনদেনে কী করবেন'], copy: ['Contact your provider through official support as soon as possible. Save relevant messages and transaction details securely.', 'যত দ্রুত সম্ভব অফিসিয়াল সহায়তায় যোগাযোগ করুন। প্রাসঙ্গিক মেসেজ ও লেনদেনের তথ্য সুরক্ষিতভাবে রাখুন।'] },
] as const
function Library({ t }: { t: Translate }) {
  const [filter, setFilter] = useState('All')
  return <>
    <Title label={t('SAFETY LIBRARY', 'নিরাপত্তা লাইব্রেরি')} title={t('Practical guides for safer decisions.', 'নিরাপদ সিদ্ধান্তের জন্য নির্দেশিকা।')} subtitle={t('Explore quick, practical advice for common scams and risky situations.', 'সাধারণ প্রতারণা ও ঝুঁকিপূর্ণ পরিস্থিতির জন্য সহজ পরামর্শ দেখুন।')} />
    <div role="group" aria-label={t('Guide category', 'নির্দেশিকার ধরন')} className="mb-5 flex flex-wrap gap-2">
      {([['All', 'সব'], ['Messages', 'মেসেজ'], ['Payments', 'পেমেন্ট']] as const).map(([en, translated]) => <button key={en} aria-pressed={filter === en} className={`min-h-11 rounded-lg border px-4 text-sm font-bold ${filter === en ? 'border-shield bg-shield text-white' : 'border-slate-300 bg-white text-navy'}`} onClick={() => setFilter(en)}>{t(en, translated)}</button>)}
    </div>
    <div className="grid items-start gap-4 sm:grid-cols-2">
      {articles.filter(article => filter === 'All' || article.type === filter).map(article => <details key={article.title[0]} className={`${card} group p-5`}>
        <summary className="flex min-h-11 list-none items-center gap-3 [&::-webkit-details-marker]:hidden"><BadgeIcon name={article.icon} /><span className="flex-1 font-display font-extrabold">{t(article.title[0], article.title[1])}</span><span className="group-open:rotate-90"><Icon name="arrow" size={17} /></span></summary>
        <p className={`mt-4 text-sm leading-relaxed ${muted}`}>{t(article.copy[0], article.copy[1])}</p>
      </details>)}
    </div>
  </>
}

function dateLabel(date: number, bn: boolean) {
  return new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}
function Dashboard({ t, bn, scans, reports, answers, go }: { t: Translate; bn: boolean; scans: Scan[]; reports: Report[]; answers: boolean[]; go: (page: Page) => void }) {
  const metrics = [
    { title: t('Checks run', 'মোট যাচাই'), value: scans.length, icon: 'scan' },
    { title: t('High-risk results', 'উচ্চ ঝুঁকির ফলাফল'), value: scans.filter(scan => scan.score >= 75).length, icon: 'alert' },
    { title: t('Reports submitted', 'জমা দেওয়া রিপোর্ট'), value: reports.length, icon: 'flag' },
    { title: t('Lessons answered', 'প্রশিক্ষণের উত্তর'), value: `${answers.length} / ${lessons.length}`, icon: 'book' },
  ] as const
  const high = scans.filter(scan => scan.score >= 75).length
  const caution = scans.filter(scan => scan.score > 0 && scan.score < 75).length
  return <>
    <Title label={t('DASHBOARD', 'ড্যাশবোর্ড')} title={t('Your safety activity.', 'আপনার নিরাপত্তা কার্যক্রম।')} subtitle={t('See your checks, reports, and training progress in this demo session.', 'এই ডেমো সেশনের যাচাই, রিপোর্ট ও প্রশিক্ষণের অগ্রগতি দেখুন।')} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(metric => <article key={metric.title} className={`${card} p-5`}><BadgeIcon name={metric.icon} /><p className="mt-3 font-display text-3xl font-extrabold">{metric.value}</p><h2 className={`mt-1 text-sm font-bold ${muted}`}>{metric.title}</h2></article>)}</div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[.75fr_1.25fr]">
      <section className={`${card} p-5 sm:p-7`}>
        <h2 className="font-display text-xl font-extrabold">{t('Risk breakdown', 'ঝুঁকির বিভাজন')}</h2>
        <ul className="mt-5 space-y-4">{[
          { label: t('High risk', 'উচ্চ ঝুঁকি'), n: high, color: 'bg-red-700' },
          { label: t('Caution', 'সতর্কতা'), n: caution, color: 'bg-amber-600' },
          { label: t('No flags found', 'সংকেত পাওয়া যায়নি'), n: scans.length - high - caution, color: 'bg-shield' },
        ].map(item => <li key={item.label}><div className="flex justify-between gap-2 text-sm font-bold"><span>{item.label}</span><span>{item.n}</span></div><div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full ${item.color}`} style={{ width: `${scans.length ? item.n / scans.length * 100 : 0}%` }} /></div></li>)}</ul>
      </section>
      <section className={`${card} p-5 sm:p-7`}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-xl font-extrabold">{t('Recent checks', 'সাম্প্রতিক যাচাই')}</h2><Button kind="outline" onClick={() => go('Scam Checker')}>{t('New check', 'নতুন যাচাই')}</Button></div>
        <ul className="mt-3 divide-y divide-slate-200">{scans.slice(0, 5).map((scan, i) => <li className="flex min-w-0 items-center justify-between gap-3 py-3" key={`${scan.date}-${i}`}><div className="min-w-0"><p className="truncate text-sm font-bold">{scan.text}</p><p className={`mt-1 text-sm ${muted}`}>{scan.source === 'Image' ? t('Image', 'ছবি') : t('Message', 'মেসেজ')} · {dateLabel(scan.date, bn)}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${scan.score >= 75 ? 'bg-red-100 text-red-900' : scan.score ? 'bg-amber-100 text-amber-950' : 'bg-slate-100 text-slate-800'}`}>{scan.score ? `${scan.score}%` : t('No flags', 'সংকেত নেই')}</span></li>)}</ul>
      </section>
    </div>
  </>
}

function Admin({ t, bn, reports, toggle }: { t: Translate; bn: boolean; reports: Report[]; toggle: (id: number) => void }) {
  const [filter, setFilter] = useState('all')
  const pending = reports.filter(report => !report.reviewed).length
  const shown = reports.filter(report => filter === 'all' || report.reviewed === (filter === 'reviewed'))
  return <>
    <Title label={t('ADMIN DEMO', 'অ্যাডমিন ডেমো')} title={t('Review incoming reports.', 'জমা দেওয়া রিপোর্ট পর্যালোচনা করুন।')} subtitle={t('This is a mock review screen, not a protected admin area. Changes last for this session only.', 'এটি একটি ডেমো পর্যালোচনা স্ক্রিন, সুরক্ষিত অ্যাডমিন এলাকা নয়। পরিবর্তন শুধু এই সেশনে থাকবে।')} />
    <section className={`${card} p-5 sm:p-7`}>
      <div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-display text-2xl font-extrabold">{t('Report queue', 'রিপোর্ট তালিকা')}</h2><p className={`mt-1 text-sm ${muted}`}>{pending} {t('pending', 'অপেক্ষমাণ')} · {reports.length - pending} {t('reviewed', 'পর্যালোচিত')}</p></div><div><Label htmlFor="review-filter">{t('Filter by status', 'অবস্থা অনুযায়ী দেখুন')}</Label><select id="review-filter" value={filter} onChange={e => setFilter(e.target.value)} className={input}><option value="all">{t('All statuses', 'সব অবস্থা')}</option><option value="pending">{t('Pending', 'অপেক্ষমাণ')}</option><option value="reviewed">{t('Reviewed', 'পর্যালোচিত')}</option></select></div></div>
      <div className="mt-5 divide-y divide-slate-200 border-t border-slate-200">
        {shown.length ? shown.map(report => <article key={report.id} className="flex flex-wrap items-center justify-between gap-3 py-4 sm:flex-nowrap">
          <div className="min-w-0 sm:pr-4"><h3 className="font-bold">{t(report.type, reportTypes.find(type => type[0] === report.type)?.[1] ?? report.type)}</h3><p className={`mt-1 text-sm break-words ${muted}`}>{report.text}</p><p className="mt-1 text-sm text-slate-600">{dateLabel(report.date, bn)}</p></div>
          <div className="flex shrink-0 flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${report.reviewed ? 'bg-emerald-50 text-green-900' : 'bg-amber-100 text-amber-950'}`}>{report.reviewed ? t('Reviewed', 'পর্যালোচিত') : t('Pending', 'অপেক্ষমাণ')}</span><Button kind="outline" onClick={() => toggle(report.id)}>{report.reviewed ? t('Reopen', 'ফিরিয়ে আনুন') : t('Mark reviewed', 'পর্যালোচিত করুন')}</Button></div>
        </article>) : <p className={`py-5 text-sm ${muted}`}>{t('No reports match this filter.', 'এই অবস্থার কোনো রিপোর্ট নেই।')}</p>}
      </div>
    </section>
  </>
}

export default function App() {
  const [page, setPage] = useState<Page>('Home')
  const [bn, setBn] = useState(false)
  const [menu, setMenu] = useState(false)
  const [mode, setMode] = useState<'create' | 'sign'>('create')
  const [account, setAccount] = useState('')
  const [value, setValue] = useState(sample)
  const [scans, setScans] = useState<Scan[]>(() => [{ ...assess(sample), text: sample, date: Date.now(), source: 'Message' }])
  const [reports, setReports] = useState<Report[]>(() => [{ id: 0, type: 'SMS or chat', text: 'Demo report: An unexpected lottery message requested a processing fee.', reviewed: false, date: Date.now() }])
  const [answers, setAnswers] = useState<boolean[]>([])
  const [draft, setDraft] = useState('')
  const main = useRef<HTMLElement>(null)
  const previous = useRef<Page>('Home')
  const t: Translate = (en, translated) => bn ? translated : en
  useEffect(() => { document.documentElement.lang = bn ? 'bn' : 'en' }, [bn])
  useEffect(() => {
    if (previous.current !== page) {
      previous.current = page
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
  }, [page])
  function go(next: Page) { setPage(next); setMenu(false) }
  function scan(text: string, source: Scan['source']) {
    const clean = text.trim()
    setScans(items => [{ ...assess(clean), text: clean, date: Date.now(), source }, ...items])
  }
  function navigation(mobile = false) {
    return pages.map(([name, translation]) => <button key={name} aria-current={page === name ? 'page' : undefined} onClick={() => go(name)} className={`min-h-11 rounded-lg px-2.5 text-sm font-bold whitespace-nowrap transition-colors ${mobile ? 'text-left' : ''} ${page === name ? 'bg-[#e9f6ee] text-green-800' : 'text-slate-600 hover:bg-slate-100 hover:text-navy'}`}>{t(name, translation)}</button>)
  }
  return <>
    <a href="#main" className="sr-only z-50 rounded bg-white p-3 text-shield focus:not-sr-only focus:absolute focus:top-2 focus:left-2">{t('Skip to content', 'মূল অংশে যান')}</a>
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-[76px] max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-7 xl:px-9">
        <button onClick={() => go('Home')} className="flex min-h-11 min-w-0 items-center gap-2 text-left sm:gap-2.5">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-shield font-display text-[23px] font-extrabold text-white shadow-[0_2px_4px_#15803d26]">S</span>
          <span><span className="block font-display text-[17px] leading-tight font-extrabold tracking-[-.035em]">AI Scam Shield</span><span className="mt-1 hidden text-xs leading-none font-bold tracking-[.015em] text-slate-600 sm:block">{t('AWARENESS IS YOUR STRONGEST SHIELD', 'সচেতনতাই আপনার সবচেয়ে শক্তিশালী ঢাল')}</span></span>
        </button>
        <nav aria-label={t('Main navigation', 'প্রধান নেভিগেশন')} className="hidden items-center gap-0.5 xl:flex">{navigation()}</nav>
        <div className="flex shrink-0 items-center gap-2">
          <div role="group" aria-label={t('Language', 'ভাষা')} className="flex items-center rounded-lg border border-slate-200 bg-white px-1 text-slate-600">
            <span className="ml-1 hidden text-slate-600 sm:inline"><Icon name="globe" size={15} /></span>
            <button aria-label="English" aria-pressed={!bn} className={`min-h-11 min-w-11 text-sm font-bold ${!bn ? 'text-shield' : 'text-slate-600'}`} onClick={() => setBn(false)}>EN</button><span aria-hidden="true" className="text-sm text-slate-500">/</span><button aria-label="বাংলা" aria-pressed={bn} className={`min-h-11 min-w-11 text-sm font-bold ${bn ? 'text-shield' : 'text-slate-600'}`} onClick={() => setBn(true)}>BN</button>
          </div>
          <button aria-label={menu ? t('Close navigation', 'নেভিগেশন বন্ধ করুন') : t('Open navigation', 'নেভিগেশন খুলুন')} aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu(!menu)} className="grid size-11 shrink-0 place-items-center rounded-lg border border-slate-200 xl:hidden"><Icon name={menu ? 'close' : 'menu'} /></button>
        </div>
      </div>
      <nav id="mobile-nav" aria-label={t('Main navigation', 'প্রধান নেভিগেশন')} onKeyDown={e => { if (e.key === 'Escape') { setMenu(false); document.querySelector<HTMLButtonElement>('[aria-controls="mobile-nav"]')?.focus() } }} className={`${menu ? 'grid' : 'hidden'} grid-cols-2 gap-1 border-t border-slate-200 p-3 sm:grid-cols-3 xl:hidden`}>{navigation(true)}</nav>
    </header>
    <main id="main" tabIndex={-1} ref={main} className="mx-auto min-h-[calc(100vh-168px)] max-w-[1280px] px-4 pt-7 pb-11 outline-none sm:px-7 sm:pt-9">
      {page === 'Home' && <Home t={t} go={go} signIn={() => { setMode('sign'); go('Auth') }} />}
      {page === 'Auth' && <Auth t={t} mode={mode} setMode={setMode} account={account} setAccount={setAccount} />}
      {page === 'Scam Checker' && <Checker t={t} value={value} setValue={setValue} result={scans[0]} onScan={() => scan(value, 'Message')} report={() => { setDraft(value); go('Report') }} />}
      {page === 'OCR Upload' && <Ocr t={t} onAnalyze={text => { setValue(text); scan(text, 'Image'); go('Scam Checker') }} />}
      {page === 'AI Trainer' && <Trainer t={t} answers={answers} setAnswers={setAnswers} />}
      {page === 'Dashboard' && <Dashboard t={t} bn={bn} scans={scans} reports={reports} answers={answers} go={go} />}
      {page === 'Report' && <ReportForm t={t} initial={draft} add={(type, text) => { setDraft(''); setReports(items => [{ id: items.length, type, text, reviewed: false, date: Date.now() }, ...items]) }} />}
      {page === 'Library' && <Library t={t} />}
      {page === 'Admin' && <Admin t={t} bn={bn} reports={reports} toggle={id => setReports(items => items.map(item => item.id === id ? { ...item, reviewed: !item.reviewed } : item))} />}
    </main>
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-7"><span className="inline-flex items-center gap-2 text-sm font-bold"><span className="text-shield"><Icon name="shield" size={17} /></span>AI Scam Shield</span><p className={`text-sm ${muted}`}>{t('Awareness is your strongest shield. • Session-only demo', 'সচেতনতাই আপনার সবচেয়ে শক্তিশালী ঢাল। • সেশন-ভিত্তিক ডেমো')}</p></div>
    </footer>
  </>
}
