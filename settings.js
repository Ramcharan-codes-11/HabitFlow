/* ===== settings.js ===== */
/* Settings: Profile | Preferences | Data Management */

const OCC = [
  'Student',
  'Working professional',
  'Freelancer',
  'Content creator',
  'Developer',
  'Other'
];

const initials = n =>
  (n || '').trim().split(/\s+/)
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';

function Avatar({ photo, name, size = 72 }) {
  return photo
    ? html`<img class='avatar' src=${photo}
        alt='Profile photo'
        style=${{ width: size, height: size }}/>`
    : html`<div class='avatar'
        style=${{ width: size, height: size }}
        aria-label='Profile initials'>${initials(name)}</div>`;
}

function Profile({ s, A, flash }) {
  const p = s.profile;

  const [f, setF] = useState({
    name: s.prefs.name || '',
    email: p.email || '',
    dob: p.dob || '',
    occupation: p.occupation || '',
    bio: p.bio || ''
  });

  const [er, setEr] = useState({});

  // Account authentication state
  const [account, setAccount] = useState({
    status: 'checking',
    email: ''
  });

  // Check existing Supabase session
  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
      // Wait for Supabase to finish initializing
for (let i = 0; i < 50 && !window.supabase?.auth; i++) {
  await new Promise(resolve => setTimeout(resolve, 100));
}

if (!window.supabase?.auth) {
  throw new Error('Supabase initialization timed out.');
}
        if (typeof AuthService === 'undefined') {
          throw new Error('Authentication service unavailable.');
        }

        const { data, error } = await AuthService.getSession();

        if (error) throw error;

        if (!active) return;

        if (data && data.user) {
          setAccount({
            status: 'signed-in',
            email: data.user.email || ''
          });
        } else {
          setAccount({
            status: 'signed-out',
            email: ''
          });
        }
      } catch (error) {
        console.error('HabitFlow account check:', error);

        if (active) {
          setAccount({
            status: 'error',
            email: ''
          });
        }
      }
    };

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  const set = k => e =>
    setF({ ...f, [k]: e.target.value });

  const save = () => {
    const e = {};

    if (f.name.trim().length > 40)
      e.name = 'Name must be 40 characters or fewer.';

    if (f.email.trim() && !EMAIL_RE.test(f.email.trim()))
      e.email = 'Enter a valid email address.';

    if (f.dob && (f.dob > today() || f.dob < '1900-01-01'))
      e.dob = 'Enter a valid date of birth.';

    if (f.bio.length > 160)
      e.bio = 'Bio must be 160 characters or fewer.';

    setEr(e);

    if (Object.keys(e).length)
      return flash('Please fix the highlighted fields');

    A.pref({ name: f.name.trim() });

    A.profile({
      email: f.email.trim(),
      dob: f.dob,
      occupation: f.occupation,
      bio: f.bio.trim()
    });

    flash('Profile saved');
  };

  const photo = e => {
    const file = e.target.files[0];
    e.target.value = '';

    if (!file) return;

    if (!/^image\//.test(file.type))
      return flash('Please choose an image file');

    const r = new FileReader();

    r.onerror = () => flash('Could not read that file');

    r.onload = () => {
      const img = new Image();

      img.onerror = () => flash('Could not read that image');

      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = 128;

        const m = Math.min(img.width, img.height);

        c.getContext('2d').drawImage(
          img,
          (img.width - m) / 2,
          (img.height - m) / 2,
          m,
          m,
          0,
          0,
          128,
          128
        );

        A.profile({
          photo: c.toDataURL('image/jpeg', 0.82)
        });

        flash('Photo updated');
      };

      img.src = r.result;
    };

    r.readAsDataURL(file);
  };

  const logout = async () => {
    try {
      const { error } = await AuthService.signOut();

      if (error) throw error;

      setAccount({
        status: 'signed-out',
        email: ''
      });

      window.location.hash = '#/login';

    } catch (error) {
      console.error('Logout error:', error);
      flash(error.message || 'Could not log out');
    }
  };

  const fl = (id, label, err, input) =>
    html`<div>
      <label for=${id}>${label}</label>
      ${input}
      ${err && html`<div class='err' role='alert'>${err}</div>`}
    </div>`;

  return html`<div class='grid two'>

    <div class='card'>
      <h2>Profile</h2>

      <div style=${{
        display: 'flex',
        gap: 14,
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <${Avatar} photo=${p.photo} name=${f.name}/>

        <div class='wr'>
          <label class='btn sm'
            style=${{ margin: 0, cursor: 'pointer' }}>
            Change photo
            <input type='file'
              accept='image/*'
              onChange=${photo}
              style=${{ display: 'none' }}/>
          </label>

          ${p.photo && html`
            <button class='btn sm ghost bad'
              onClick=${() => {
                A.profile({ photo: '' });
                flash('Photo removed');
              }}>
              Remove
            </button>
          `}
        </div>
      </div>

      ${fl('pf-name', 'Full name', er.name,
        html`<input id='pf-name'
          value=${f.name}
          maxlength='60'
          autocomplete='name'
          onInput=${set('name')}/>`
      )}

      ${fl('pf-email', 'Email (optional)', er.email,
        html`<input id='pf-email'
          type='email'
          value=${f.email}
          autocomplete='email'
          onInput=${set('email')}/>`
      )}

      ${fl('pf-dob', 'Date of birth (optional)', er.dob,
        html`<input id='pf-dob'
          type='date'
          value=${f.dob}
          max=${today()}
          onInput=${set('dob')}/>`
      )}

      ${fl('pf-occ', 'Occupation (optional)', '',
        html`<select id='pf-occ'
          value=${f.occupation}
          onChange=${set('occupation')}>
          <option value=''>Prefer not to say</option>
          ${OCC.map(o => html`<option key=${o}>${o}</option>`)}
        </select>`
      )}

      ${fl('pf-bio', 'Short bio (optional)', er.bio,
        html`<textarea id='pf-bio'
          style=${{
            minHeight: 80,
            fontFamily: 'inherit',
            fontSize: 14
          }}
          maxlength='200'
          value=${f.bio}
          onInput=${set('bio')}></textarea>`
      )}

      <small style=${{ color: 'var(--mu)' }}>
        ${f.bio.length}/160
      </small>

      <div class='acts'>
        <button class='btn pri' onClick=${save}>
          Save profile
        </button>
      </div>
    </div>

    <div class='card'>
      <h2>Account</h2>

      ${account.status === 'checking' && html`
        <p>Checking account...</p>
      `}

      ${account.status === 'signed-in' && html`
        <p style=${{ marginBottom: 6 }}>
          <b>Signed in</b>
        </p>

        <p style=${{
          color: 'var(--mu)',
          fontSize: 14
        }}>
          ${account.email}
        </p>

        <button class='btn bad'
          style=${{ marginTop: 14 }}
          onClick=${logout}>
          Log out
        </button>
      `}

      ${account.status === 'signed-out' && html`
        <p style=${{ marginBottom: 6 }}>
          <b>Not signed in</b>
        </p>

        <p style=${{
          color: 'var(--mu)',
          fontSize: 14
        }}>
          Sign in to your HabitFlow account.
        </p>

        <div class='wr' style=${{ marginTop: 14 }}>
          <a class='btn pri' href='#/login'>Log in</a>
          <a class='btn' href='#/signup'>Create account</a>
        </div>
      `}

      ${account.status === 'error' && html`
        <p><b>Unable to check account.</b></p>
        <p style=${{ color: 'var(--mu)', fontSize: 14 }}>
          Please refresh and try again.
        </p>
      `}
    </div>

  </div>`;
}

function DataMgmt({ s, A, setModal }) {
  const open = k => () => setModal({ t: 'data', k });

  return html`<div>
    <p style=${{
      color: 'var(--mu)',
      marginBottom: 14
    }}>
      Keep your HabitFlow progress safe with a backup.
    </p>

    <div class='grid two'>

      <div class='card'>
        <h2>Export Backup</h2>
        <p style=${{
          color: 'var(--mu)',
          fontSize: 14,
          marginBottom: 12
        }}>
          Download all your HabitFlow data as a JSON file.
          You can use it to restore your progress later.
        </p>

        <button class='btn pri' onClick=${open('json')}>
          <${I} n='down' s=15/> Export Backup
        </button>
      </div>

      <div class='card'>
        <h2>Import Backup</h2>
        <p style=${{
          color: 'var(--mu)',
          fontSize: 14,
          marginBottom: 12
        }}>
          Restore your habits and saved progress
          from a previous JSON backup.
        </p>

        <button class='btn' onClick=${open('import')}>
          <${I} n='up' s=15/> Import Backup
        </button>
      </div>

    </div>
  </div>`;
}

function Settings({ s, A, setModal, flash }) {
  const [tab, setTab] = useState('profile');

  return html`<div>

    <div class='seg'
      style=${{ marginBottom: 14, maxWidth: 520 }}
      role='tablist'>

      ${[
        ['profile', 'Profile'],
        ['prefs', 'Preferences'],
        ['data', 'Data Management']
      ].map(([k, l]) => html`
        <button
          key=${k}
          role='tab'
          aria-selected=${tab === k}
          class=${tab === k ? 'on' : ''}
          onClick=${() => setTab(k)}>
          ${l}
        </button>
      `)}
    </div>

    ${tab === 'profile'
      ? html`<${Profile}
          s=${s}
          A=${A}
          flash=${flash}/>`

      : tab === 'prefs'
        ? html`<div class='card'
            style=${{ maxWidth: 520 }}>
            <h2>Appearance</h2>
            <label>Theme</label>

            <div class='wr'>
              <button
                class=${'btn ' + (s.prefs.theme === 'dark' ? 'pri' : '')}
                onClick=${() => A.pref({ theme: 'dark' })}>
                🌙 Dark
              </button>

              <button
                class=${'btn ' + (s.prefs.theme === 'light' ? 'pri' : '')}
                onClick=${() => A.pref({ theme: 'light' })}>
                ☀️ Light
              </button>
            </div>
          </div>`

        : html`<${DataMgmt}
            s=${s}
            A=${A}
            setModal=${setModal}/>`
    }

  </div>`;
}
