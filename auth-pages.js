/* Login, Signup and Forgot Password pages. Client-side validation only; all auth goes through AuthService. */
/* ---- pure helpers (unit-testable) ---- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const pwRules = p => [['At least 8 characters', p.length >= 8], ['An uppercase letter', /[A-Z]/.test(p)], ['A lowercase letter', /[a-z]/.test(p)], ['A number', /\d/.test(p)]];
const emailErr = v => !v.trim() ? 'Enter your email address.' : !EMAIL_RE.test(v.trim()) ? 'Enter a valid email address, like name@example.com.' : '';
const AUTH_PREFS = 'habitflow_auth_prefs';
const authPrefs = () => { try { return JSON.parse(localStorage.getItem(AUTH_PREFS)) || {}; } catch (e) { return {}; } };
/* Only the "remember me" flag and email are stored. Passwords are never stored. */
const saveAuthPrefs = (remember, email) => { try { if (remember) localStorage.setItem(AUTH_PREFS, JSON.stringify({ remember: true, email })); else localStorage.removeItem(AUTH_PREFS); } catch (e) {} };
const setStoredTheme = t => { try { const d = load(); d.prefs.theme = t; localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
/* ---- UI ---- */
function useSubmit(fn) {
  const [busy, setBusy] = useState(false), [res, setRes] = useState(null);
  const run = async () => {
    setBusy(true); setRes(null); const t0 = Date.now(); let r;
    try { r = await fn(); } catch (e) { r = { data: null, error: { code: 'auth/unknown', message: 'Something went wrong. Please try again.' } }; }
    const w = 350 - (Date.now() - t0); if (w > 0) await new Promise(x => setTimeout(x, w));
    setBusy(false); setRes(r);
  };
  return { busy, res, run };
}
function Notice({ res, okMsg }) {
  if (!res) return null;
  if (res.error) { const info = res.error.code === 'auth/not-configured'; return html`<div class=${'note ' + (info ? 'info' : 'bad')} role=${info ? 'status' : 'alert'}><${I} n=${info ? 'info' : 'alert'} s=18/><span>${res.error.message}</span></div>`; }
  return html`<div class='note ok' role='status'><${I} n='check' s=18/><span>${okMsg}</span></div>`;
}
function Field({ id, label, err, children }) { return html`<div class='fld'><label for=${id}>${label}</label>${children}${err && html`<div class='err' role='alert' id=${id + '-err'}>${err}</div>`}</div>`; }
function PwField({ id, label, value, onChange, err, auto }) {
  const [show, setShow] = useState(false);
  return html`<${Field} id=${id} label=${label} err=${err}><div class='pw'><input id=${id} type=${show ? 'text' : 'password'} value=${value} autocomplete=${auto} aria-invalid=${!!err} aria-describedby=${err ? id + '-err' : undefined} onInput=${e => onChange(e.target.value)}/><button type='button' class='eye' aria-label=${show ? 'Hide password' : 'Show password'} onClick=${() => setShow(!show)}><${I} n=${show ? 'eyeoff' : 'eye'} s=18/></button></div><//>`;
}
const SubmitBtn = ({ busy, label, busyLabel }) => html`<button class='btn pri block' type='submit' disabled=${busy}>${busy ? html`<span class='spin'></span> ${busyLabel}` : label}</button>`;

function AuthSide() {
  const rows = [['sun', 'Wake up early', '🔥 12 · Health', true], ['dumbbell', 'Exercise', '🔥 5 · 45 min', true], ['book', 'Read for 30 minutes', '🔥 9 · Mind', false]];
  return html`<aside class='auth-side'><div><h2 style=${{ display: 'block', fontSize: 'clamp(26px,3vw,36px)', lineHeight: 1.2, margin: '0 0 10px' }}>Build habits.<br/>Manage time.<br/>Make progress.</h2><p style=${{ color: 'var(--mu)', maxWidth: 420 }}>Track streaks, run focus timers and watch your consistency grow, one day at a time.</p></div>
    <div class='card' style=${{ maxWidth: 440 }} aria-hidden='true'><small style=${{ color: 'var(--mu)', letterSpacing: 1 }}>SAMPLE PREVIEW</small>
      <div style=${{ display: 'flex', gap: 16, alignItems: 'center', margin: '10px 0 14px' }}><${Ring} p=${67} s=96/><div><b>Great momentum</b><p style=${{ color: 'var(--mu)', fontSize: 13 }}>2 of 3 habits done today</p></div></div>
      ${rows.map(([ic, n, m, d]) => html`<div class=${'row ' + (d ? 'is-done' : '')} key=${n}><div class='ico'><${I} n=${ic}/></div><div class='grow'><b>${n}</b><small>${m}</small></div><span class='tag'>${d ? 'Done' : 'To do'}</span></div>`)}</div>
    <p style=${{ color: 'var(--mu)', fontSize: 14 }}>“Small steps every day add up to big change.”</p></aside>`;
}
function AuthShell({ children }) {
  const [t, setT] = useState(() => { try { return load().prefs.theme; } catch (e) { return 'dark'; } });
  const toggle = () => { const n = t === 'dark' ? 'light' : 'dark'; setT(n); document.documentElement.dataset.theme = n; setStoredTheme(n); };
  return html`<div class='auth'><main class='auth-main'><button class='btn sm auth-theme' aria-label='Toggle theme' onClick=${toggle}>${t === 'dark' ? '☀️' : '🌙'}</button>
    <div class='auth-box view'><div class='brand' style=${{ padding: '0 0 22px' }}><i><${I} n='flame' s=19/></i>HabitFlow</div>${children}</div></main><${AuthSide}/></div>`;
}
const Foot = ({ q, to, label }) => html`<p class='auth-foot'>${q} <a class='lnk' href=${to}>${label}</a></p>`;

function Login() {
  const ap = authPrefs();
  const [f, setF] = useState({ email: ap.remember ? ap.email || '' : '', pw: '', remember: !!ap.remember });
  const [tried, setTried] = useState(false);
  const sub = useSubmit(() => AuthService.signIn({ email: f.email.trim(), password: f.pw }));
  const er = tried ? { email: emailErr(f.email), pw: f.pw ? '' : 'Enter your password.' } : {};
  useEffect(() => { if (sub.res && sub.res.data) location.hash = '#/'; }, [sub.res]);
  const go = e => { e.preventDefault(); setTried(true); if (emailErr(f.email) || !f.pw) return; saveAuthPrefs(f.remember, f.email.trim()); sub.run(); };
  return html`<${AuthShell}><h1 class='auth-h'>Welcome back</h1><p class='auth-sub'>Log in to pick up your streaks and keep your momentum going.</p>
    <form noValidate onSubmit=${go}><${Notice} res=${sub.res} okMsg='Logged in.'/>
      <${Field} id='li-email' label='Email address' err=${er.email}><input id='li-email' type='email' autocomplete='email' placeholder='you@example.com' value=${f.email} aria-invalid=${!!er.email} onInput=${e => setF({ ...f, email: e.target.value })}/><//>
      <${PwField} id='li-pw' label='Password' auto='current-password' value=${f.pw} err=${er.pw} onChange=${v => setF({ ...f, pw: v })}/>
      <div class='auth-row'><label class='chk' style=${{ margin: 0 }}><input type='checkbox' checked=${f.remember} onChange=${e => setF({ ...f, remember: e.target.checked })}/> Remember me</label><a class='lnk' href='#/forgot'>Forgot password?</a></div>
      <${SubmitBtn} busy=${sub.busy} label='Log in' busyLabel='Logging in…'/></form>
    <${Foot} q='New to HabitFlow?' to='#/signup' label='Create an account'/><${Foot} q='Just looking around?' to='#/' label='Continue without an account'/><//>`;
}

function Signup() {
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '', terms: false });
  const [tried, setTried] = useState(false);
  const rules = pwRules(f.pw), pwOk = rules.every(r => r[1]);
  const check = () => ({
    name: !f.name.trim() ? 'Enter your full name.' : f.name.trim().length < 2 ? 'Name must be at least 2 characters.' : f.name.trim().length > 60 ? 'Name must be 60 characters or fewer.' : '',
    email: emailErr(f.email), pw: !f.pw ? 'Create a password.' : pwOk ? '' : 'Your password does not meet all the requirements below.',
    pw2: !f.pw2 ? 'Confirm your password.' : f.pw2 !== f.pw ? 'Passwords do not match.' : '', terms: f.terms ? '' : 'Please accept the Terms and Conditions to continue.' });
  const er = tried ? check() : (f.pw2 && f.pw2 !== f.pw ? { pw2: 'Passwords do not match.' } : {});
  const sub = useSubmit(() => AuthService.signUp({ name: f.name.trim(), email: f.email.trim(), password: f.pw }));
  useEffect(() => {
  if (sub.res?.data?.session) {
    location.hash = '#/';
  }
}, [sub.res]);
  const go = e => { e.preventDefault(); setTried(true); if (Object.values(check()).some(Boolean)) return; sub.run(); };
  const up = k => v => setF({ ...f, [k]: v });
  return html`<${AuthShell}><h1 class='auth-h'>Create your account</h1><p class='auth-sub'>Start building habits that stick. It only takes a minute.</p>
    <form noValidate onSubmit=${go}><${Notice}
  res=${sub.res?.data?.needsEmailConfirmation
    ? null
    : sub.res}
  okMsg='Account created.'
/>
${sub.res?.data?.needsEmailConfirmation &&
  html`<div class='note ok' role='status'>
    Please check your email and click the confirmation link to activate your account.
  </div>`}
      <${Field} id='su-name' label='Full name' err=${er.name}><input id='su-name' autocomplete='name' placeholder='Alex Morgan' value=${f.name} aria-invalid=${!!er.name} onInput=${e => up('name')(e.target.value)}/><//>
      <${Field} id='su-email' label='Email address' err=${er.email}><input id='su-email' type='email' autocomplete='email' placeholder='you@example.com' value=${f.email} aria-invalid=${!!er.email} onInput=${e => up('email')(e.target.value)}/><//>
      <${PwField} id='su-pw' label='Password' auto='new-password' value=${f.pw} err=${er.pw} onChange=${up('pw')}/>
      <ul class='rules' aria-label='Password requirements'>${rules.map(([t, ok]) => html`<li key=${t} class=${ok ? 'ok' : ''}>${ok ? '✓' : '○'} ${t}</li>`)}</ul>
      <${PwField} id='su-pw2' label='Confirm password' auto='new-password' value=${f.pw2} err=${er.pw2} onChange=${up('pw2')}/>
      <label class='chk'><input type='checkbox' checked=${f.terms} aria-invalid=${!!er.terms} onChange=${e => up('terms')(e.target.checked)}/> <span>I agree to the Terms and Conditions and Privacy Policy</span></label>
      ${er.terms && html`<div class='err' role='alert' style=${{ marginTop: -6, marginBottom: 8 }}>${er.terms}</div>`}
      <${SubmitBtn} busy=${sub.busy} label='Create account' busyLabel='Creating account…'/></form>
    <${Foot} q='Already have an account?' to='#/login' label='Log in'/><//>`;
}

function Forgot() {
  const [email, setEmail] = useState(''); const [tried, setTried] = useState(false);
  const sub = useSubmit(() => AuthService.resetPassword({ email: email.trim() }));
  const err = tried ? emailErr(email) : '';
  const sent = sub.res && sub.res.data;
  const go = e => { e.preventDefault(); setTried(true); if (emailErr(email)) return; sub.run(); };
  return html`<${AuthShell}><h1 class='auth-h'>Reset your password</h1><p class='auth-sub'>Enter the email you signed up with and we will send you a link to reset your password.</p>
    ${sent ? html`<div class='note ok' role='status'><${I} n='check' s=18/><span>If an account exists for <b>${email.trim()}</b>, a reset link is on its way. Check your inbox and spam folder.</span></div>`
    : html`<form noValidate onSubmit=${go}><${Notice} res=${sub.res}/><${Field} id='fp-email' label='Email address' err=${err}><input id='fp-email' type='email' autocomplete='email' placeholder='you@example.com' value=${email} aria-invalid=${!!err} onInput=${e => setEmail(e.target.value)}/><//>
      <${SubmitBtn} busy=${sub.busy} label='Send reset link' busyLabel='Sending…'/></form>`}
    <${Foot} q='Remembered it?' to='#/login' label='Back to log in'/><//>`;
}
function AuthPage({ page }) { return page === 'signup' ? html`<${Signup}/>` : page === 'forgot' ? html`<${Forgot}/>` : html`<${Login}/>`; }
