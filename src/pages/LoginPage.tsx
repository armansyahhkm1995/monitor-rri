import React, { useState } from 'react'
import { Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import rriLogo from '../assets/rri-logo.svg'
import loginHero from '../assets/login-hero.jpg'

export const LoginPage: React.FC = () => {
  const { login } = useAuth()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!identifier.trim() || !password) {
      setErrorMsg('Harap masukkan NIP/email dan kata sandi.')
      return
    }
    if (!login(identifier, password)) setErrorMsg('NIP/email atau kata sandi salah, atau akun tidak aktif.')
  }

  const input =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors'

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-slate-50 font-sans">
      <div className="relative w-full md:w-1/2 min-h-[320px] md:min-h-screen bg-[#1866EF] text-white p-8 sm:p-12 md:p-16 flex flex-col justify-end overflow-hidden">
        {/* Foto ruang kontrol siaran di belakang biru, terlihat lewat blend dan opasitas (cara yang sama dengan Edit Tool) */}
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-[position:55%_center] mix-blend-overlay opacity-40 pointer-events-none"
          style={{ backgroundImage: `url(${loginHero})` }}
        />

        <div className="relative z-10 space-y-4 max-w-lg mb-4 sm:mb-8">
          <h1 className="font-['Oxanium'] font-bold text-3xl sm:text-4xl md:text-[38px] text-white tracking-tight leading-tight">
            Monitoring Studio
            <br />
            RRI
          </h1>
          <p className="text-sm font-semibold text-white/90 max-w-sm leading-relaxed">
            Memantau kondisi studio siaran secara real time dalam satu layar.
          </p>
          <div className="pt-2 text-xs font-normal text-white/70 font-sans">RRI Monitoring Studio v0.1</div>
        </div>
      </div>

      <div className="w-full md:w-1/2 p-6 sm:p-12 md:p-16 flex flex-col justify-center items-center bg-white">
        <div className="max-w-md w-full">
          <div className="mb-8">
            <img src={rriLogo} alt="RRI Radio Republik Indonesia" className="h-10 w-auto" />
          </div>
          <div className="mb-6">
            <h2 className="text-2xl sm:text-[26px] font-bold text-[#1866EF] tracking-tight">Selamat datang</h2>
            <p className="text-sm text-slate-500 mt-1">Silakan masuk menggunakan NIP atau Email Anda.</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="identifier" className="block text-xs font-semibold text-slate-800 mb-1.5">
                Masukkan NIP / email pengguna <span className="text-red-500">*</span>
              </label>
              <input
                id="identifier"
                type="text"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value)
                  setErrorMsg('')
                }}
                placeholder="Masukkan NIP / email pengguna di sini ..."
                className={input}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-800 mb-1.5">
                Masukkan kata sandi pengguna <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setErrorMsg('')
                  }}
                  placeholder="Masukkan kata sandi di sini..."
                  className={`${input} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div role="alert" className="flex items-start gap-2 p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-px" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#1866EF] hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm mt-2"
            >
              Masuk
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
