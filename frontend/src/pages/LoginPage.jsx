import { useState } from 'react'
import { Check, ChevronRight, ShieldCheck, Users } from 'lucide-react'
import { authApi } from '../api/auth'
import BrandLogo from '../components/layout/BrandLogo'
import ThemeToggle from '../components/ui/ThemeToggle'

function LoginShowcase() {
  return (
    <div className="login-panel">
      <div className="login-brand">
        <BrandLogo />
      </div>
      <div className="login-art">
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="art-card art-card-a">
          <span className="art-avatar art-lavender">AM</span>
          <span>
            <b>Alex Morgan</b>
            <small>Product design</small>
          </span>
          <span className="art-pill" />
        </div>
        <div className="art-card art-card-b">
          <span className="art-avatar art-mint">JL</span>
          <span>
            <b>Jamie Lee</b>
            <small>Engineering</small>
          </span>
          <span className="art-pill" />
        </div>
        <div className="art-center">
          <Users size={29} />
        </div>
        <div className="art-spark spark-a">✳</div>
        <div className="art-spark spark-b">✦</div>
      </div>
      <div className="login-copy">
        <div className="eyebrow">
          <span className="eyebrow-dot" /> A BETTER WAY TO WORK
        </div>
        <h1>
          Good work
          <br />
          starts with <span>good people.</span>
        </h1>
        <p>
          Your team, thoughtfully organized.
          <br />
          Everything you need to help people thrive.
        </p>
        <div className="login-features">
          <span>
            <Check size={14} /> One clear view of your team
          </span>
          <span>
            <Check size={14} /> A little less busywork
          </span>
        </div>
      </div>
      <div className="login-legal">
        © 2024 PeopleOS <span>·</span> Built for better work
      </div>
    </div>
  )
}

export default function LoginPage({ onLogin, theme, setTheme }) {
  const [register, setRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (register) await authApi.register(username, password)
      const result = await authApi.login(username, password)
      onLogin(result.token)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function toggleMode() {
    setRegister(!register)
    setError('')
  }

  let submitLabel = register ? 'Create account' : 'Sign in'
  if (busy) submitLabel = 'Please wait…'

  return (
    <div className="login-screen">
      <div className="login-decoration decoration-one" />
      <div className="login-decoration decoration-two" />
      <LoginShowcase />
      <div className="login-form-side">
        <ThemeToggle theme={theme} setTheme={setTheme} className="login-theme-toggle" />
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-overline">WELCOME TO PEOPLEOS</div>
          <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
          <p className="login-subtitle">
            {register
              ? 'New accounts start as Employee. Share your username with your leave approver if you need that role.'
              : 'Sign in to pick up where you left off.'}
          </p>
          {error && <div className="form-error">{error}</div>}
          <label className="field-label">
            Username
            <input
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
            />
          </label>
          <label className="field-label">
            Password
            <input
              required
              type="password"
              autoComplete={register ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </label>
          {!register && (
            <div className="forgot-link">
              Protected with secure sign-in <ShieldCheck size={14} />
            </div>
          )}
          <button disabled={busy} className="primary-button login-submit">
            {submitLabel}
            <ChevronRight size={17} />
          </button>
          <div className="register-prompt">
            {register ? 'Already have an account?' : 'New to PeopleOS?'}{' '}
            <button type="button" onClick={toggleMode}>
              {register ? 'Sign in' : 'Create an account'}
            </button>
          </div>
          <div className="login-security">
            <span>
              <ShieldCheck size={15} />
            </span>{' '}
            Your information is protected and secure
          </div>
        </form>
        <div className="form-corner">
          PEOPLE FIRST, ALWAYS <span>✳</span>
        </div>
      </div>
    </div>
  )
}
