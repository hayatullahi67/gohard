import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, LockKeyhole } from 'lucide-react';
import logo from '@/assets/logo.png';
import heroImage from '@/assets/gohard.png';
import { ADMIN_CREDENTIALS, SITE } from '@/config/site';
import { controlClass, labelClass } from '@/components/ui/Field';

interface AdminLoginProps {
    onLogin: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin }) => {
    const [usernameInput, setUsernameInput] = useState('');
    const [passwordInput, setPasswordInput] = useState('');
    const [authError, setAuthError] = useState<string | null>(null);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (usernameInput === ADMIN_CREDENTIALS.username && passwordInput === ADMIN_CREDENTIALS.password) {
            localStorage.setItem('isLoggedIn', 'true');
            setAuthError(null);
            onLogin();
        } else {
            setAuthError('Access Denied: Invalid Credentials');
        }
    };

    return (
        <div className="flex min-h-screen bg-paper text-ink">
            {/* Visual panel */}
            <div className="relative hidden w-[46%] shrink-0 overflow-hidden bg-ink text-paper lg:flex lg:flex-col lg:justify-between lg:p-12">
                <div className="absolute inset-0">
                    <img src={heroImage} alt="" aria-hidden className="h-full w-full object-cover opacity-40 grayscale" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />
                </div>

                <Link to="/" className="relative z-10 inline-flex items-center gap-3">
                    <img src={logo} alt="" className="h-9 w-auto invert" />
                    <span className="font-display text-base uppercase leading-none tracking-[0.2em]">
                        GOHARD<span className="text-gold">REPUBLIC</span>
                    </span>
                </Link>

                <div className="relative z-10">
                    <span className="eyebrow text-gold">Brand Admin</span>
                    <p className="mt-5 max-w-md font-display text-[clamp(2.8rem,4.6vw,4.6rem)] uppercase leading-[0.9] tracking-[0.01em]">
                        Go hard,
                        <br />
                        <span className="font-serif font-normal normal-case italic text-gold">or don’t go at all.</span>
                    </p>
                    <p className="mt-6 max-w-sm font-serif text-xl italic leading-relaxed text-paper/65">
                        “We wear our struggle like a badge, and our progress like a crown.”
                    </p>
                </div>

                <div className="relative z-10 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.28em] text-paper/40">
                    <span>{SITE.sector}</span>
                    <span>{SITE.established}</span>
                </div>
            </div>

            {/* Form panel */}
            <div className="flex flex-1 items-center justify-center px-5 py-12 md:px-10">
                <div className="w-full max-w-sm">
                    <Link to="/" className="mb-10 inline-flex items-center gap-3 lg:hidden">
                        <img src={logo} alt="" className="h-8 w-auto" />
                        <span className="font-display text-sm uppercase leading-none tracking-[0.2em]">
                            GOHARD<span className="text-gold-deep">REPUBLIC</span>
                        </span>
                    </Link>

                    <div className="mb-10">
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center border border-ink/15">
                                <LockKeyhole className="h-4 w-4 text-gold-deep" strokeWidth={1.75} />
                            </span>
                            <span className="eyebrow text-clay">Authorized Access Only.</span>
                        </div>
                        <h1 className="mt-6 font-display text-5xl uppercase leading-[0.9] tracking-[0.01em] md:text-6xl">
                            Admin
                            <br />
                            <span className="font-serif font-normal normal-case italic text-gold-deep">Command</span>
                        </h1>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        {authError && (
                            <div
                                role="alert"
                                className="border border-danger/30 bg-danger/10 px-4 py-3 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-danger"
                            >
                                {authError}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label htmlFor="admin-username" className={labelClass}>
                                Admin Username
                            </label>
                            <input
                                id="admin-username"
                                type="text"
                                required
                                value={usernameInput}
                                onChange={(e) => setUsernameInput(e.target.value)}
                                className={controlClass}
                                placeholder="e.g. gohard"
                                autoComplete="username"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="admin-password" className={labelClass}>
                                Security Key
                            </label>
                            <input
                                id="admin-password"
                                type="password"
                                required
                                value={passwordInput}
                                onChange={(e) => setPasswordInput(e.target.value)}
                                className={controlClass}
                                placeholder="••••••••"
                                autoComplete="current-password"
                            />
                        </div>

                        <button
                            type="submit"
                            className="mt-2 flex w-full items-center justify-center bg-ink py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-paper transition-colors duration-300 hover:bg-gold hover:text-ink"
                        >
                            Enter Dashboard
                        </button>
                    </form>

                    <div className="mt-10 border-t border-ink/10 pt-6">
                        <Link
                            to="/"
                            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-clay transition-colors hover:text-ink"
                        >
                            <ChevronLeft className="h-3.5 w-3.5" />
                            Return to Public Site
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
