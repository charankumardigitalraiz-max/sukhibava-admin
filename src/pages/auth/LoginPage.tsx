import React, { useState } from 'react'
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react'
import { Button } from '../../components/common/Button'
import { useToast } from '../../components/common/useToast'

import { useLogin } from "../../hooks/useAuth";

interface LoginPageProps {
  onLogin: () => void
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const toast = useToast()
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const loginMutation = useLogin();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setErrorMsg('')

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.')
      return
    }

    loginMutation.mutate(
      {
        email: email.trim(),
        password,
      },
      {
        onSuccess: () => {
          toast.success('Successfully signed in.', 'Welcome Back')
          onLogin()
        },
        onError: (error: any) => {
          const message =
            error.response?.data?.message ||
            error.message ||
            'Invalid email or password.'

          setErrorMsg(message)
          toast.error(message, 'Login Failed')
        },
      }
    )
  }
  // const [email, setEmail] = useState('admin@sukhibava.in')
  // const [password, setPassword] = useState('admin123')
  // const handleSubmit = (e: React.FormEvent) => {
  //   e.preventDefault()
  //   if (!email.trim() || !password.trim()) {
  //     setErrorMsg('Please enter both email and password.')
  //     toast.error('Please enter both email and password.', 'Login Failed')
  //     return
  //   }
  //   if (password.trim().length < 6) {
  //     setErrorMsg('Invalid credentials. Password must be at least 6 characters.')
  //     toast.error('Invalid email or password.', 'Login Failed')
  //     return
  //   }
  //   setErrorMsg('')
  //   toast.success('Signed in to Sukhibava Admin Portal.', 'Welcome Back')
  //   onLogin()
  // }

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-surface">
      {/* Left 70% Brand Panel */}
      <div className="relative flex w-full lg:w-[70%] flex-col justify-between bg-primary-800 p-8 sm:p-12 lg:p-16 text-white overflow-hidden">
        {/* Subtle decorative highlights */}
        <span className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/5" />
        <span className="pointer-events-none absolute -bottom-32 left-16 h-96 w-96 rounded-full bg-primary-700/40" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 border border-white/15 p-1.5">
            <img
              src="/sukhibhava-emblem-clean.png"
              alt="Sukhibhava Agro Projects"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">
              Sukhibhava Agro
            </h2>
            <p className="text-[11px] font-medium text-white/75">
              Admin Portal
            </p>
          </div>
        </div>

        <div className="relative my-10 lg:my-0 max-w-2xl space-y-4">
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/90">
            Sukhibava Agro Projects · Operations Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-white">
            Manage Agents, Users &amp; Orders in One Place
          </h1>
          <p className="text-sm text-white/75 leading-relaxed max-w-xl">
            Approve single-use agent onboarding requests, monitor product orders and
            business volume, and track your referral network securely.
          </p>
        </div>

        {/* <div className="relative max-w-sm rounded-xl border border-white/15 bg-white/10 p-4 text-xs backdrop-blur-xs">
          <div className="flex items-center gap-1.5 font-semibold text-white">
            <ShieldCheck size={14} className="text-primary-300" />
            <span>Demo Admin Access</span>
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-white/85 space-y-0.5">
            <div>Email: admin@sukhibava.in</div>
            <div>Password: admin123</div>
          </div>
        </div> */}
      </div>

      {/* Right 30% Login Form */}
      <div className="flex w-full lg:w-[30%] lg:min-w-[360px] flex-col justify-center bg-surface p-8 sm:p-10 border-t lg:border-t-0 lg:border-l border-border">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-6">
            <img
              src="/Sukhibava logo.png"
              alt="Sukhibava"
              className="mb-6 h-24 w-auto max-w-[280px] object-contain"
            />
            <h2 className="text-xl font-semibold tracking-tight text-heading">
              Sign in to Admin
            </h2>
            <p className="text-xs text-muted mt-1">
              Enter your administrator credentials to continue
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-muted font-medium mb-1">
                Admin Email or Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@sukhibava.in"
                  className="input-field pl-9"
                />
                <Mail
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
              </div>
            </div>

            <div>
              <label className="block text-muted font-medium mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-9 pr-9"
                />
                <Lock
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-heading cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-text cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                />
                <span>Remember this device</span>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-2"
              icon={<ArrowRight size={15} />}
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
