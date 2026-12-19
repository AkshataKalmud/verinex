import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth'
import { Mail, Lock, Eye, EyeOff, SearchCheck, Workflow, Gauge, ShieldCheck } from 'lucide-react'
import { auth } from '../firebase'
import { useAuth } from '../AuthContext'

function friendly(code) {
  if (code === 'auth/email-already-in-use') return 'An account with this email already exists.'
  if (code === 'auth/weak-password') return 'Choose a stronger password (at least 8 characters).'
  if (code === 'auth/too-many-requests') return 'Too many attempts. Please wait and try again.'
  if (code === 'auth/invalid-email') return 'Enter a valid email address.'
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found')
    return 'Incorrect email or password.'
  return 'Something went wrong (' + code + '). Please try again.'
}
const points = [
  { icon: SearchCheck, title: 'Find every approval', text: 'Know exactly which licences and NOCs your project needs.' },
  { icon: Workflow, title: 'Save time', text: 'See how parallel processing cuts your waiting days.' },
  { icon: Gauge, title: 'Track your progress', text: 'A clear readiness score shows where you stand.' },
]

function Entry() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user && user.emailVerified) navigate('/home')
  }, [user, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      if (mode === 'signup') {
        if (password.length < 8) {
          setError('Password must be at least 8 characters.')
          return
        }
        const cred = await createUserWithEmailAndPassword(auth, email, password)
        await sendEmailVerification(cred.user)
        await signOut(auth)
        setMode('login')
        setPassword('')
        setMessage('Account created. Check your email, click the verification link, then log in.')
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, password)
        if (!cred.user.emailVerified) {
          await signOut(auth)
          setError('Please verify your email first. Check your inbox.')
          return
        }
        navigate('/home')
      }
        } catch (err) {
      console.error(err)
      setError(friendly(err.code))
    }
  }

  async function handleReset() {
    setError('')
    setMessage('')
    if (!email) {
      setError('Enter your email above first.')
      return
    }
    try {
      await sendPasswordResetEmail(auth, email)
    } catch {
      // same message either way, so nobody can check which emails exist
    }
    setMessage('If this email has an account, a reset link has been sent.')
  }

  return (
    <div className="entry">
      <div className="entry-art">
        <div className="entry-art-inner">
          <div className="brand">
            <ShieldCheck size={30} />
            <span>VERINEX</span>
          </div>
          <h1>One Platform.<br />Every Approval.<br />Smarter Compliance.</h1>
          <p className="entry-lead">
            Tell us what you want to build. We tell you which approvals you need and what to do next.
          </p>

          <div className="entry-points">
            {points.map((p) => {
              const Icon = p.icon
              return (
                <div className="point" key={p.title}>
                  <div className="point-icon"><Icon size={22} /></div>
                  <div>
                    <strong>{p.title}</strong>
                    <span>{p.text}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="entry-panel">
        <form className="entry-card" onSubmit={handleSubmit}>
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="entry-sub">
            {mode === 'login' ? 'Log in to check your approvals.' : 'Sign up to get started in minutes.'}
          </p>

          <label className="field">
            <span>Email address</span>
            <div className="input-wrap">
              <Mail size={18} />
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </label>

          <label className="field">
            <span>Password</span>
            <div className="input-wrap">
              <Lock size={18} />
              <input
                type={show ? 'text' : 'password'}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button type="button" className="eye" onClick={() => setShow(!show)} aria-label="Show or hide password">
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {mode === 'login' && (
            <button type="button" className="forgot" onClick={handleReset}>Forgot password?</button>
          )}

          {error && <p className="msg error">{error}</p>}
          {message && <p className="msg ok">{message}</p>}

          <button type="submit" className="btn full">{mode === 'login' ? 'Log in' : 'Create account'}</button>

          <p className="switch">
            {mode === 'login' ? 'New to VERINEX?' : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setMessage('') }}
            >
              {mode === 'login' ? 'Create an account' : 'Log in'}
            </button>
          </p>

          <p className="secure"><ShieldCheck size={14} /> Secured with email verification</p>
        </form>
      </div>
    </div>
  )
}

export default Entry