/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Book as BookIcon, 
  GraduationCap, 
  Library, 
  Download, 
  Filter,
  X,
  ChevronRight,
  BookOpen,
  Lock,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Copy,
  Plus,
  FileUp,
  Loader2,
  Menu,
  Eye,
  EyeOff,
  ShieldAlert,
  Info,
  Edit,
  Trash2,
  RefreshCw
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { Book, BookCategory, Department, FilterState, User } from './types';
import { INITIAL_BOOKS, DEFAULT_DEPARTMENTS, LASU_FACULTIES_AND_SCHOOLS, LEVELS, getFallbackCover } from './constants';
import { resolveMaterialCoverUrl } from './utils/coverUrl';
import { supabase, getResetPasswordRedirectUrl } from './supabaseClient';

// Slideshow / landing showcase images
import slide1 from '../assets/20260611_193907.jpg';
import slide2 from '../assets/20260611_200000.jpg';
import slide3 from '../assets/InShot_20260614_104539506.jpg';
import slide4 from '../assets/InShot_20260614_104633849.jpg';
import slide5 from '../assets/InShot_20260622_200418401.jpg';
import dlcfLogo from '../assets/dlcf.jpeg';

// Set worker source for pdfjs
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

const SLIDES = [
  {
    image: slide1,
    title: "Access Academic Excellence",
    description: "Explore a vast collection of academic books, lecture notes, and resources tailored for campus success."
  },
  {
    image: slide2,
    title: "Spiritual Growth & Guidance",
    description: "Nurture your faith with spiritual books, messages, and publications readily available at your fingertips."
  },
  {
    image: slide3,
    title: "Past Questions Repository",
    description: "Prepare thoroughly with organized past questions and solutions from various departments and levels."
  },
  {
    image: slide4,
    title: "Seamless Digital Reading",
    description: "Read, study, and reference your books anytime, anywhere, with our fast and responsive reader."
  },
  {
    image: slide5,
    title: "Connect & Grow",
    description: "Join the DLCF community in pursuing academic distinction and spiritual integrity."
  }
];

function AuthSlideshow({
  showText = true,
  onContinue,
  currentSlide,
  onSlideChange,
}: {
  showText?: boolean;
  onContinue?: () => void;
  currentSlide?: number;
  onSlideChange?: (index: number) => void;
}) {
  const [internalCurrent, setInternalCurrent] = useState(0);
  const current = currentSlide !== undefined ? currentSlide : internalCurrent;
  const setCurrent = (updater: number | ((prev: number) => number)) => {
    const next = typeof updater === 'function' ? updater(current) : updater;
    if (onSlideChange) {
      onSlideChange(next);
    } else {
      setInternalCurrent(next);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      if (onSlideChange) {
        onSlideChange((current + 1) % SLIDES.length);
      } else {
        setInternalCurrent((prev) => (prev + 1) % SLIDES.length);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [current, onSlideChange]);

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col justify-end p-6 sm:p-10 md:p-12 text-white">
      {/* Background Slides */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.img
            key={current}
            src={SLIDES[current].image}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full object-cover"
            alt="Slideshow Background"
          />
        </AnimatePresence>
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-slate-950/20" />
      </div>

      {showText && (
        <>
          {/* Slide Text Content */}
          <div className="relative z-10 max-w-lg mb-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <span className="inline-block bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4">
                  DLCF E-Library
                </span>
                <h2 className="text-3xl font-extrabold md:text-4xl leading-tight mb-4 tracking-tight drop-shadow-md">
                  {SLIDES[current].title}
                </h2>
                <p className="text-slate-200 text-sm md:text-base leading-relaxed">
                  {SLIDES[current].description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Slide Indicators & Continue Container */}
          <div className="relative z-10 flex flex-col gap-6">
            {/* Slide Indicators */}
            <div className="flex gap-2">
              {SLIDES.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrent(index)}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    index === current ? 'w-8 bg-emerald-50' : 'w-2.5 bg-white/40 hover:bg-white/60'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            {/* Continue Button (mobile only) */}
            {onContinue && (
              <button
                onClick={onContinue}
                className="w-full sm:max-w-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 group transition-all cursor-pointer active:scale-95 text-sm uppercase tracking-wider"
              >
                <span>Continue</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

interface AuthLayoutProps {
  children: React.ReactNode;
  showMobileAuth: boolean;
  onContinueMobile: () => void;
}

function AuthLayout({ children, showMobileAuth, onContinueMobile }: AuthLayoutProps) {
  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950 flex flex-col md:grid md:grid-cols-12">
      {/* Left Column: Full-height slideshow for md and up */}
      <div className="hidden md:block md:col-span-7 lg:col-span-8 relative overflow-hidden h-screen">
        <AuthSlideshow showText={true} />
      </div>

      {/* Right Column: Centered form container */}
      <div className="col-span-12 md:col-span-5 lg:col-span-4 relative flex items-center justify-center p-4 sm:p-8 md:p-12 min-h-screen bg-slate-950 md:bg-slate-900/40 border-l border-slate-800/30">
        {/* On mobile, render the slideshow as background */}
        <div className="absolute inset-0 z-0 md:hidden">
          <AuthSlideshow showText={!showMobileAuth} onContinue={!showMobileAuth ? onContinueMobile : undefined} />
          {showMobileAuth && (
            <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px]" />
          )}
        </div>

        {/* Form content */}
        <div className={`relative z-10 w-full max-w-md ${showMobileAuth ? 'block' : 'hidden md:block'}`}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  // authLoading: true until localStorage session has been restored AND
  // the /api/auth/me round-trip is complete. Guards member fetching and
  // role-sensitive action buttons from firing before state is hydrated.
  const [authLoading, setAuthLoading] = useState(true);
  const [view, setView] = useState<'landing' | 'login' | 'register' | 'library' | 'admin' | 'forgot-password' | 'profile' | 'reset-password'>('landing');
  const [showMobileAuth, setShowMobileAuth] = useState(() => {
    return localStorage.getItem('dlcf_slideshow_seen') === 'true';
  });
  const [landingSlide, setLandingSlide] = useState(0);
  
  // Library State
  const [books, setBooks] = useState<Book[]>([]);
  const [departments, setDepartments] = useState<Department[]>(DEFAULT_DEPARTMENTS);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptFaculty, setNewDeptFaculty] = useState(LASU_FACULTIES_AND_SCHOOLS[0]);
  const [customFaculty, setCustomFaculty] = useState('');
  const [addingDept, setAddingDept] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    category: BookCategory.ACADEMIC, // Default to Academic
    department: 'All',
    level: 'All',
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);
  const [revokedModal, setRevokedModal] = useState<{ message: string } | null>(null);
  const [confirmModal, setConfirmModal] = useState<{ 
    id?: string; 
    type: 'book' | 'link' | 'logout' | 'revoke' | 'restore' | 'demote' | 'promote' | 'promote-super'; 
    title: string;
    message?: string;
    action: () => void;
  } | null>(null);

  // Admin State
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isMembersLoading, setIsMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [adminLinks, setAdminLinks] = useState<any[]>([]);
  const [adminTab, setAdminTab] = useState<'users' | 'books' | 'mass-upload'>('users');
  const [adminBookSearch, setAdminBookSearch] = useState('');
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [formCategory, setFormCategory] = useState<BookCategory>(BookCategory.ACADEMIC);
  const [massUploadCategory, setMassUploadCategory] = useState<BookCategory>(BookCategory.ACADEMIC);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);



  useEffect(() => {
    setSelectedCourse(null);
  }, [filters.category]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const Toast = () => (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          className={`fixed bottom-8 right-8 z-[110] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border ${
            toast.type === 'success' ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-rose-600 border-rose-500 text-white'
          }`}
        >
          <div className="p-2 rounded-xl bg-white/20">
            {toast.type === 'success' ? <CheckCircle2 size={20} /> : <X size={20} />}
          </div>
          <span className="font-bold tracking-tight">{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const fetchBooks = async () => {
    try {
      const res = await fetch('/api/books');
      if (!res.ok) {
        const errorData = await res.json();
        console.warn('Backend books API error:', errorData.error);
        if (errorData.error?.includes('SUPABASE_URL')) {
          setDbError('Database not configured. Showing demo materials.');
        }
        setBooks(INITIAL_BOOKS);
        return;
      }
      
      const data = await res.json();
      setDbError(null);
      if (!Array.isArray(data)) {
        setBooks(INITIAL_BOOKS);
        return;
      }

      const normalized = data.map((b: any) => {
        let metadata: any = {};
        let cleanDescription = b.description || '';
        
        if (cleanDescription.includes('JSON_META:')) {
          const parts = cleanDescription.split('JSON_META:');
          cleanDescription = parts[0].trim();
          try {
            metadata = JSON.parse(parts[1]);
          } catch (e) {
            console.error('Failed to parse metadata from description', e);
          }
        }

        const cat = b.category || BookCategory.ACADEMIC;
        const cCode = b.course_code || b.courseCode || metadata.course_code || metadata.courseCode || '';
        const cTitle = b.course_title || b.courseTitle || metadata.course_title || metadata.courseTitle || b.title || '';
        const dept = b.department || metadata.department || '';

        return {
          ...b,
          description: cleanDescription,
          coverUrl: resolveMaterialCoverUrl({
            id: b.id,
            slug: b.slug,
            title: cTitle || b.title,
            courseCode: cCode,
            department: dept,
            existingCoverUrl: b.cover_url || b.coverUrl || metadata.cover_url,
            imagekitEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT,
          }),
          downloadUrl: b.download_url || b.downloadUrl || metadata.download_url,
          courseCode: cCode,
          courseTitle: cTitle,
          materialType: b.material_type || b.materialType || metadata.material_type || metadata.materialType,
          department: dept,
          level: b.level || metadata.level
        };
      });
      
      // Only show INITIAL_BOOKS if we are sure the DB is not just empty
      setBooks(normalized.length > 0 ? normalized : []);
    } catch (err) {
      console.error('Failed to fetch books:', err);
      setBooks(INITIAL_BOOKS);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await fetch('/api/departments');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setDepartments(data);
      }
    } catch (err) {
      console.warn('Failed to fetch dynamic departments, using defaults:', err);
    }
  };

  useEffect(() => {
    fetchBooks();
    fetchDepartments();
  }, []);

  // Listen for Supabase Auth PASSWORD_RECOVERY and capture recovery token from URL hash/query
  useEffect(() => {
    // 1. Supabase Auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('[Supabase Auth Event]:', event);
      if (event === 'PASSWORD_RECOVERY') {
        setView('reset-password');
        showToast('Password recovery detected. Please enter your new password.');
      }
    });

    // 2. Fallback check for URL hash / query parameters (e.g. #access_token=...&type=recovery or ?type=recovery)
    const hash = window.location.hash || '';
    const search = window.location.search || '';
    const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.substring(1) : hash);
    const searchParams = new URLSearchParams(search);

    const isRecovery =
      hashParams.get('type') === 'recovery' ||
      searchParams.get('type') === 'recovery' ||
      hash.includes('type=recovery') ||
      hash.includes('reset-password') ||
      searchParams.get('view') === 'reset-password';

    if (isRecovery) {
      setView('reset-password');
    }

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Restore session from localStorage on mount.
  // After restoring the cached user object we immediately re-validate it
  // against /api/auth/me so that any role changes (e.g. a super_admin
  // promotion that happened while the tab was closed) are picked up before
  // any member-fetch or role-check runs.
  useEffect(() => {
    const savedUser = localStorage.getItem('dlcf_user');
    if (!savedUser) {
      // No session — show the landing page for unauthenticated visitors.
      setView('landing');
      setAuthLoading(false);
      return;
    }

    let parsedUser: User | null = null;
    try {
      parsedUser = JSON.parse(savedUser);
    } catch (e) {
      console.error('Failed to restore session:', e);
      localStorage.removeItem('dlcf_user');
      setAuthLoading(false);
      return;
    }

    if (!parsedUser) {
      setAuthLoading(false);
      return;
    }

    // Apply the cached user immediately so the UI renders the correct view,
    // then refresh from the server to get the latest role / superadmin flags.
    setUser(parsedUser);
    setView(parsedUser.isAdmin ? 'admin' : 'library');

    // Re-validate against the server
    fetch(`/api/auth/me?userId=${parsedUser.id}`)
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          const freshUser: User = data.user;
          setUser(freshUser);
          localStorage.setItem('dlcf_user', JSON.stringify(freshUser));
          // Redirect if admin status changed while logged out
          setView(freshUser.isAdmin ? 'admin' : 'library');
        } else {
          console.warn('[Session Restore] /api/auth/me returned non-ok:', res.status);
        }
      })
      .catch((err) => {
        console.warn('[Session Restore] /api/auth/me network error:', err);
      })
      .finally(() => {
        setAuthLoading(false);
      });
  }, []);

  // API Calls
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email');
    const password = formData.get('password');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (res.status === 404) {
        showToast('Login API not found. Please ensure the server is running correctly.', 'error');
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        localStorage.setItem('dlcf_user', JSON.stringify(data.user));
        setView(data.user.isAdmin ? 'admin' : 'library');
        setAuthLoading(false); // Fresh login — auth is now fully resolved
        showToast(`Welcome back, ${data.user.name}!`);
      } else {
        if (res.status === 403 && data.error === 'Access Revoked') {
          setRevokedModal({ message: data.message });
        } else {
          showToast(data.error || 'Login failed', 'error');
        }
      }
    } catch (err) {
      console.error('Login error:', err);
      showToast('Could not connect to the server. Please wait a moment and try again.', 'error');
    }
  };


  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const name = formData.get('name') as string;

    if (password.length < 6) {
      showToast('Password must be at least 6 characters long', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (res.ok) {
        setShowPassword(false);
        if (data.user) {
          // Auto-login: persist session and go straight to the library
          setUser(data.user);
          localStorage.setItem('dlcf_user', JSON.stringify(data.user));
          setAuthLoading(false);
          showToast(`Welcome to DLCF E-Library, ${data.user.name}!`);
          setView(data.user.isAdmin ? 'admin' : 'library');
          fetchBooks();
        } else {
          // Edge case: Supabase returned success but no user (e.g. duplicate email needing confirmation)
          showToast('Account created! Please log in with your credentials.');
          setView('login');
        }
      } else {
        showToast(data.error || 'Registration failed', 'error');
      }
    } catch (err) {
      showToast('Registration failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Updated handleLogout - Clears all sessions and data
  const handleLogout = async () => {
    setLoading(true);
    
    try {
      // Call server to invalidate session
      if (user) {
        const response = await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id }),
        });
        
        if (!response.ok) {
          console.warn('Server logout failed:', await response.text());
        }
      }
      
      // Clear all client-side data
      // 1. User data
      setUser(null);
      localStorage.removeItem('dlcf_user');
      localStorage.removeItem('dlcf_session');
      
      // 2. Application state
      setView('landing');
      setShowMobileAuth(false);
      setShowPassword(false);
      setIsNavOpen(false);
      setIsSidebarOpen(false);
      setRevokedModal(null);
      setConfirmModal(null);
      setSelectedCourse(null);
      setEditingBook(null);
      
      // 3. Clear all data
      setBooks([]);
      setAllUsers([]);
      setFilters({
        search: '',
        category: BookCategory.ACADEMIC,
        department: 'All',
        level: 'All',
      });
      
      // 4. Clear browser storage
      sessionStorage.clear();
      
      // 5. Clear any cached data
      if ('caches' in window) {
        try {
          const cacheNames = await caches.keys();
          await Promise.all(
            cacheNames
              .filter(name => name.includes('dlcf') || name.includes('e-library'))
              .map(name => caches.delete(name))
          );
        } catch (err) {
          console.warn('Could not clear cache:', err);
        }
      }
      
      // 6. Show success message
      showToast('Signed out successfully');
      
    } catch (err) {
      console.error('Logout error:', err);
      // Even on error, clear local data
      localStorage.removeItem('dlcf_user');
      setUser(null);
      setView('landing');
      showToast('Signed out', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = (formData.get('email') as string)?.trim();

    if (!email) {
      showToast('Please enter your email address', 'error');
      return;
    }

    setLoading(true);
    try {
      const redirectUrl = getResetPasswordRedirectUrl();
      console.log(`[Supabase Auth] Requesting reset for ${email} with redirect: ${redirectUrl}`);

      // Call /api/auth/forgot-password (uses server-side Supabase client for reliable auth email dispatch)
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, redirectTo: redirectUrl }),
      });

      const data = await res.json();

      if (res.ok) {
        showToast(data.message || 'Password recovery email sent! Check your inbox.');
        setView('login');
      } else {
        showToast(data.error || 'Failed to send recovery email', 'error');
      }
    } catch (err: any) {
      console.error('[Supabase Auth] Forgot password exception:', err);
      showToast(err.message || 'Connection error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (!password || password.length < 6) {
      showToast('Password must be at least 6 characters long', 'error');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      // 1. Get access token and email from URL hash or current session
      const hash = window.location.hash || '';
      const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.substring(1) : hash);
      const session = (await supabase.auth.getSession()).data.session;
      const accessToken = hashParams.get('access_token') || session?.access_token || '';
      const sessionEmail = session?.user?.email || '';

      // 2. Call Supabase Auth client to update password
      let clientUpdated = false;
      try {
        const { error } = await supabase.auth.updateUser({ password });
        if (!error) clientUpdated = true;
      } catch (clientErr) {
        console.warn('[Supabase Auth] Client update notice:', clientErr);
      }

      // 3. Sync hashed password to database
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          accessToken,
          email: sessionEmail,
        }),
      });

      const data = await res.json();

      if (res.ok || clientUpdated) {
        showToast('Password updated successfully! Please log in.');
        if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
          window.history.replaceState(null, '', window.location.pathname);
        }
        setShowPassword(false);
        setView('login');
      } else {
        showToast(data.error || 'Failed to update password', 'error');
      }
    } catch (err: any) {
      console.error('[Supabase Auth] Update password exception:', err);
      showToast(err.message || 'Failed to update password', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');

    setLoading(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id, name, email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        localStorage.setItem('dlcf_user', JSON.stringify(data.user));
        showToast('Profile updated successfully');
        setView(data.user.isAdmin ? 'admin' : 'library');
      } else {
        showToast(data.error || 'Failed to update profile', 'error');
      }
    } catch (err) {
      showToast('Connection error', 'error');
    } finally {
      setLoading(false);
    }
  };

  const demoteSelf = () => {
    setConfirmModal({
      type: 'demote',
      title: 'Revoke Admin Rights',
      message: 'Are you sure you want to revoke your own administrative rights? You will become a standard user and lose access to this dashboard.',
      action: async () => {
        try {
          const res = await fetch('/api/admin/demote-self', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user?.id }),
          });
          if (res.ok) {
            const updatedUser = { ...user!, isAdmin: false, isSuperAdmin: false };
            setUser(updatedUser);
            localStorage.setItem('dlcf_user', JSON.stringify(updatedUser));
            showToast('Admin rights revoked successfully');
            setView('library');
          } else {
            const data = await res.json();
            showToast(data.error || 'Failed to revoke admin rights', 'error');
          }
        } catch (err) {
          showToast('Connection error', 'error');
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  const promoteToAdmin = (userId: string, userName: string) => {
    setConfirmModal({
      id: userId,
      type: 'promote',
      title: 'Promote to Admin',
      message: `Are you sure you want to promote ${userName} to an Administrator? They will have full access to manage the library.`,
      action: async () => {
        try {
          const res = await fetch('/api/admin/promote-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, requesterId: user?.id }),
          });
          if (res.ok) {
            showToast(`${userName} has been promoted to Admin`);
            fetchAdminData();
          } else {
            const data = await res.json();
            showToast(data.error || 'Failed to promote user', 'error');
          }
        } catch (err) {
          showToast('Connection error', 'error');
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  const demoteAdmin = (userId: string, userName: string) => {
    setConfirmModal({
      id: userId,
      type: 'demote',
      title: 'Revoke Admin Access',
      message: `Are you sure you want to revoke administrative rights from ${userName}? Only Superadmins can perform this action.`,
      action: async () => {
        try {
          const res = await fetch('/api/admin/demote-admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, requesterId: user?.id }),
          });
          if (res.ok) {
            showToast(`${userName} is no longer an Admin`);
            fetchAdminData();
          } else {
            const data = await res.json();
            showToast(data.error || 'Failed to demote admin', 'error');
          }
        } catch (err) {
          showToast('Connection error', 'error');
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  const promoteToSuperAdmin = (userId: string, userName: string) => {    setConfirmModal({
      id: userId,
      type: 'promote-super',
      title: 'Promote to Super Admin',
      message: `Are you sure you want to promote ${userName} to a Super Administrator? They will have the highest level of control, including the ability to manage other administrators.`,
      action: async () => {
        try {
          const res = await fetch('/api/admin/promote-superadmin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, requesterId: user?.id }),
          });
          if (res.ok) {
            showToast(`${userName} has been promoted to Super Admin`);
            fetchAdminData();
          } else {
            const data = await res.json();
            showToast(data.error || 'Failed to promote to Super Admin', 'error');
          }
        } catch (err) {
          showToast('Connection error', 'error');
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  // Update a user's role (super_admin only)
  const updateUserRole = async (userId: string, userName: string, newRole: string) => {
    // A user is a Super Admin if either flag is set (guards against stale
    // localStorage that may have one field but not the other).
    const isSuperAdmin = !!(user?.isSuperAdmin || user?.role === 'super_admin');
    if (!isSuperAdmin) {
      showToast('Only Super Admins can change roles.', 'error');
      return;
    }
    try {
      const res = await fetch('/api/admin/update-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole, requesterId: user?.id }),
      });
      if (res.ok) {
        showToast(`${userName}'s role updated to ${newRole}`);
        fetchAdminData();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to update role', 'error');
      }
    } catch {
      showToast('Connection error', 'error');
    }
  };

  const fetchAdminData = async (currentUser = user) => {
    if (!currentUser?.isAdmin) {
      console.warn('[fetchAdminData] Skipped — user is not admin or not yet loaded.');
      return;
    }

    // Show skeleton immediately so the directory never flashes "0 Total" or
    // "No members found" while the network request is in-flight.
    setIsMembersLoading(true);
    setMembersError(null);

    try {
      const [usersRes, linksRes, booksRes] = await Promise.all([
        fetch(`/api/admin/users?requesterId=${encodeURIComponent(currentUser.id)}`),
        fetch('/api/admin/links'),
        fetch('/api/books')
      ]);

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        if (Array.isArray(usersData)) {
          setAllUsers(usersData);
        } else {
          console.error('[fetchAdminData] /api/admin/users returned non-array:', usersData);
          setMembersError('Unexpected data format from server.');
          setAllUsers([]);
        }
      } else {
        const errBody = await usersRes.json().catch(() => ({}));
        console.error('[fetchAdminData] /api/admin/users error:', usersRes.status, errBody);
        setMembersError(`Failed to load members (${usersRes.status}): ${errBody.error || 'Unknown error'}`);
        setAllUsers([]);
      }

      if (linksRes.ok) setAdminLinks(await linksRes.json());
      
      if (booksRes.ok) {
        const booksData = await booksRes.json();
        if (Array.isArray(booksData)) {
          setBooks(booksData.map((b: any) => {
            const cat = b.category || BookCategory.ACADEMIC;
            const cCode = b.course_code || b.courseCode || '';
            const cTitle = b.course_title || b.courseTitle || b.title || '';
            const dept = b.department || '';
            return {
              ...b,
              coverUrl: resolveMaterialCoverUrl({
                id: b.id,
                slug: b.slug,
                title: cTitle || b.title,
                courseCode: cCode,
                department: dept,
                existingCoverUrl: b.cover_url || b.coverUrl,
                imagekitEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT,
              }),
              downloadUrl: b.download_url || b.downloadUrl,
              courseCode: cCode,
              courseTitle: cTitle
            };
          }));
        }
      }
    } catch (err) {
      console.error('[fetchAdminData] Network or parse error:', err);
      setMembersError('Could not connect to server. Check your network.');
    } finally {
      setIsMembersLoading(false);
    }
  };

  // Trigger admin data fetch when the view switches to 'admin' OR when
  // the user object becomes available (fixes the race condition where
  // localStorage restore sets view='admin' before user is hydrated).
  //
  // Guard: only run AFTER auth has fully resolved (authLoading=false) so
  // the first render with the cached user doesn't fire before /api/auth/me
  // has returned the latest role flags. A ref is used to prevent the
  // setUser() call inside fetchAdminData from causing an infinite loop.
  const prevAdminFetchKey = useRef<string | null>(null);
  useEffect(() => {
    if (authLoading) return;                    // wait until auth is hydrated
    if (view !== 'admin') return;
    if (!user?.isAdmin) return;

    // De-duplicate: only re-fetch when the view or the user identity changes,
    // NOT when unrelated user fields (e.g. role string) are updated by the
    // /api/auth/me call inside fetchAdminData itself.
    const key = `${view}:${user.id}`;
    if (prevAdminFetchKey.current === key) return;
    prevAdminFetchKey.current = key;

    fetchAdminData(user);
  }, [view, user?.id, user?.isAdmin, authLoading]);

  const generateLink = async () => {
    try {
      const res = await fetch('/api/admin/generate-link', { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate link');
      const data = await res.json();
      
      // Optimistic update (though we need the token from server)
      // We just fetch again to be safe but we could also add it manually if we had the full object
      fetchAdminData();
      showToast('Registration link generated successfully');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const toggleUserAccess = async (userId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    
    if (!currentStatus) { // Restoring access
      setConfirmModal({
        id: userId,
        type: 'restore',
        title: 'Restore Access',
        message: 'Are you sure you want to restore access for this user?',
        action: () => executeToggleUserAccess(userId, newStatus)
      });
    } else { // Revoking access
      setConfirmModal({
        id: userId,
        type: 'revoke',
        title: 'Revoke Access',
        message: 'Are you sure you want to revoke access for this user? They will no longer be able to log in.',
        action: () => executeToggleUserAccess(userId, newStatus)
      });
    }
  };

  const executeToggleUserAccess = async (userId: string, newStatus: boolean) => {
    // Optimistic Update
    const previousUsers = [...allUsers];
    setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, is_approved: newStatus } : u));
    
    try {
      const res = await fetch('/api/admin/toggle-user-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, isApproved: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update user access');
      showToast(`User access ${newStatus ? 'restored' : 'revoked'} successfully`);
    } catch (err: any) {
      setAllUsers(previousUsers); // Rollback
      showToast(err.message, 'error');
    } finally {
      setConfirmModal(null);
    }
  };

  const deleteLink = async (id: string) => {
    console.log('[Frontend] Attempting to delete link with ID:', id);
    if (!id) {
      showToast('Invalid link ID', 'error');
      return;
    }

    const link = adminLinks.find(l => l.id === id);
    setConfirmModal({ 
      id, 
      type: 'link', 
      title: 'Revoke Link',
      message: `Are you sure you want to revoke this registration link (${link?.token.substring(0, 8)}...)?`,
      action: () => executeDeleteLink(id)
    });
  };

  const executeDeleteLink = async (id: string) => {
    // Optimistic Update
    const previousLinks = [...adminLinks];
    setAdminLinks(prev => prev.filter(l => l.id !== id));

    try {
      const res = await fetch(`/api/admin/links/${id}`, { 
        method: 'DELETE',
        headers: { 'Accept': 'application/json' }
      });
      
      let data;
      const text = await res.text();
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('[Frontend] Failed to parse delete link response:', text);
        throw new Error('Server returned an invalid response');
      }

      if (!res.ok) throw new Error(data.error || 'Failed to delete link');
      
      console.log('[Frontend] Link revoked successfully');
      showToast('Link revoked successfully');
    } catch (err: any) {
      console.error('[Frontend] Delete link error:', err);
      setAdminLinks(previousLinks); // Rollback
      showToast(err.message || 'Failed to revoke link', 'error');
    } finally {
      setConfirmModal(null);
    }
  };

  const handleAddBook = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const file = formData.get('pdf_file') as File;
    
    if (!file) {
      showToast('Please select a PDF file', 'error');
      return;
    }

    setLoading(true);
    setUploadProgress('Generating thumbnail...');

    try {
      // 1. Generate Thumbnail from PDF
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 0.5 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      
      if (context) {
        await page.render({ canvasContext: context, viewport } as any).promise;
      }
      
      const thumbnailBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
      if (!thumbnailBlob) throw new Error('Failed to generate thumbnail');

      // 2. Upload PDF
      setUploadProgress('Uploading PDF...');
      const pdfUploadFormData = new FormData();
      pdfUploadFormData.append('file', file);
      const pdfRes = await fetch('/api/admin/upload', {
        method: 'POST',
        body: pdfUploadFormData
      });
      
      let pdfData;
      const pdfText = await pdfRes.text();
      try {
        pdfData = JSON.parse(pdfText);
      } catch (e) {
        throw new Error(`Server returned non-JSON response during PDF upload (${pdfRes.status})`);
      }
      
      if (!pdfRes.ok) throw new Error(pdfData.error || 'PDF upload failed');

      // 3. Upload Thumbnail
      setUploadProgress('Uploading thumbnail...');
      const thumbUploadFormData = new FormData();
      thumbUploadFormData.append('file', new File([thumbnailBlob], 'thumbnail.jpg', { type: 'image/jpeg' }));
      const thumbRes = await fetch('/api/admin/upload', {
        method: 'POST',
        body: thumbUploadFormData
      });
      
      let thumbData;
      const thumbText = await thumbRes.text();
      try {
        thumbData = JSON.parse(thumbText);
      } catch (e) {
        throw new Error(`Server returned non-JSON response during thumbnail upload (${thumbRes.status})`);
      }
      
      if (!thumbRes.ok) throw new Error(thumbData.error || 'Thumbnail upload failed');

      // 4. Save Book Record
      setUploadProgress('Saving record...');
      const category = formData.get('category') as BookCategory;
      const title = category === BookCategory.ACADEMIC 
        ? formData.get('course_title') as string
        : formData.get('title') as string;

      // Auto-detect material type for academic materials
      let detectedMaterialType = 'Course Material';
      if (category === BookCategory.ACADEMIC) {
        const lowerTitle = title.toLowerCase();
        const lowerCourseCode = (formData.get('course_code') as string || '').toLowerCase();
        const lowerFileName = file.name.toLowerCase();
        
        if (lowerTitle.includes('pq') || lowerTitle.includes('past question') || lowerTitle.includes('exam') || lowerTitle.includes('test') || lowerTitle.includes('quiz') ||
            lowerCourseCode.includes('pq') || lowerCourseCode.includes('past question') ||
            lowerFileName.includes('pq') || lowerFileName.includes('past question') || lowerFileName.includes('exam') || lowerFileName.includes('test') || lowerFileName.includes('quiz')) {
          detectedMaterialType = 'Past Question';
        }
      }

      const bookData = {
        title,
        author: 'DLCF Library', // Default author
        category,
        cover_url: thumbData.url,
        download_url: pdfData.url,
        department: formData.get('department'),
        level: formData.get('level'),
        course_code: formData.get('course_code'),
        course_title: formData.get('course_title'),
        material_type: detectedMaterialType
      };

      const res = await fetch('/api/admin/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookData),
      });

      let responseData;
      const responseText = await res.text();
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        throw new Error(`Server returned non-JSON response during record save (${res.status})`);
      }

      if (res.ok) {
        showToast('Book added successfully!');
        form.reset();
        setFormCategory(BookCategory.ACADEMIC);
        const label = document.getElementById('pdf-label');
        if (label) label.innerText = 'Select PDF from local storage';
        fetchAdminData();
      } else {
        showToast(responseData.error || 'Failed to add book', 'error');
      }
    } catch (err: any) {
      console.error('Upload error:', err);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
      setUploadProgress(null);
    }
  };

  const deleteBook = async (id: string) => {
    console.log('[Frontend] Attempting to delete book with ID:', id);
    if (!id) {
      showToast('Invalid book ID', 'error');
      return;
    }

    // Check if it's a demo book (demo books have short numeric IDs in our constants)
    const isDemoBook = String(id).length < 10;
    if (isDemoBook) {
      console.log('[Frontend] Removing demo book from view');
      setBooks(prev => prev.filter(b => b.id !== id));
      showToast('Demo book removed from view');
      return;
    }

    const book = books.find(b => b.id === id);
    setConfirmModal({ 
      id, 
      type: 'book', 
      title: 'Delete Material',
      message: `Are you sure you want to delete "${book?.title || 'this book'}"? This action cannot be undone.`,
      action: () => executeDeleteBook(id)
    });
  };

  const executeDeleteBook = async (id: string) => {
    // Optimistic Update
    const previousBooks = [...books];
    setBooks(prev => prev.filter(b => b.id !== id));

    try {
      const res = await fetch(`/api/admin/books/${id}`, { 
        method: 'DELETE',
        headers: { 'Accept': 'application/json' }
      });
      
      let data;
      const text = await res.text();
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('[Frontend] Failed to parse delete book response:', text);
        throw new Error('Server returned an invalid response');
      }

      if (!res.ok) throw new Error(data.error || 'Failed to delete book');
      
      console.log('[Frontend] Book deleted successfully');
      showToast('Book deleted successfully');
    } catch (err: any) {
      console.error('[Frontend] Delete book error:', err);
      setBooks(previousBooks); // Rollback
      showToast(err.message || 'Failed to delete book', 'error');
    } finally {
      setConfirmModal(null);
    }
  };

  const handleUpdateBook = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingBook) return;

    const formData = new FormData(e.currentTarget);
    const category = formData.get('category') as string;
    const title = formData.get('title') as string;
    const courseCode = formData.get('course_code') as string || '';

    // Auto-detect material type for academic materials
    let detectedMaterialType = editingBook.materialType || 'Course Material';
    if (category === BookCategory.ACADEMIC) {
      const lowerTitle = title.toLowerCase();
      const lowerCourseCode = courseCode.toLowerCase();
      
      if (lowerTitle.includes('pq') || lowerTitle.includes('past question') || lowerTitle.includes('exam') || lowerTitle.includes('test') || lowerTitle.includes('quiz') ||
          lowerCourseCode.includes('pq') || lowerCourseCode.includes('past question')) {
        detectedMaterialType = 'Past Question';
      } else {
        detectedMaterialType = 'Course Material';
      }
    }

    const description = formData.get('description');
    const updates: Record<string, any> = {
      title,
      category,
      department: formData.get('department') ?? '',
      level: formData.get('level') ?? '',
      course_code: courseCode,
      course_title: formData.get('course_title') ?? '',
      material_type: detectedMaterialType,
    };
    if (description !== null) {
      updates.description = description;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/books/${editingBook.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update material');
      }

      showToast('Material updated successfully');
      setEditingBook(null);
      fetchBooks();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMassUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const folderId = formData.get('folderId');
    const department = formData.get('department');
    const level = formData.get('level');
    const category = formData.get('category');
    const courseCode = formData.get('courseCode');
    const courseTitle = formData.get('courseTitle');
    const materialType = formData.get('materialType');

    setLoading(true);
    setUploadProgress('Starting mass upload...');
    try {
      const res = await fetch('/api/admin/mass-upload-gdrive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folderId, department, level, category, courseCode, courseTitle, materialType }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`Successfully uploaded ${data.count} files!`);
        fetchBooks();
      } else {
        showToast(data.error || 'Mass upload failed', 'error');
      }
    } catch (err) {
      showToast('Connection error', 'error');
    } finally {
      setLoading(false);
      setUploadProgress(null);
    }
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      showToast('You must be signed in as an admin.', 'error');
      return;
    }
    const cleanName = newDeptName.trim().replace(/\s+/g, ' ');
    const targetFaculty =
      newDeptFaculty === '__custom__' ? customFaculty.trim().replace(/\s+/g, ' ') : newDeptFaculty;

    if (!cleanName || !targetFaculty) {
      showToast('Please enter both department name and faculty/school.', 'error');
      return;
    }

    setAddingDept(true);
    try {
      const res = await fetch('/api/admin/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          faculty_or_school: targetFaculty,
          requesterId: user.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to add department', 'error');
        return;
      }

      if (data.department) {
        setDepartments(prev =>
          [...prev, data.department].sort((a, b) =>
            a.faculty_or_school === b.faculty_or_school
              ? a.name.localeCompare(b.name)
              : a.faculty_or_school.localeCompare(b.faculty_or_school)
          )
        );
      } else {
        await fetchDepartments();
      }
      setNewDeptName('');
      setCustomFaculty('');
      showToast(`Added "${cleanName}" to ${targetFaculty}!`);
    } catch (err) {
      showToast('Connection error while adding department.', 'error');
    } finally {
      setAddingDept(false);
    }
  };

  const { groupedDepartments, legacyDepartments } = useMemo(() => {
    const groups: Record<string, Department[]> = {};
    const knownNames = new Set<string>();

    for (const dept of departments) {
      const faculty = dept.faculty_or_school || 'Other Faculties & Schools';
      if (!groups[faculty]) groups[faculty] = [];
      groups[faculty].push(dept);
      knownNames.add(dept.name.trim().toLowerCase());
    }

    const legacySet = new Set<string>();
    for (const b of books) {
      const d = (b.department || '').trim();
      if (d && !knownNames.has(d.toLowerCase())) {
        legacySet.add(d);
      }
    }

    return {
      groupedDepartments: Object.entries(groups).sort(([a], [b]) => a.localeCompare(b)),
      legacyDepartments: Array.from(legacySet).sort((a, b) => a.localeCompare(b)),
    };
  }, [departments, books]);

  const renderDepartmentOptions = (includeLegacy = true) => (
    <>
      {groupedDepartments.map(([faculty, deptList]) => (
        <optgroup key={faculty} label={faculty}>
          {deptList.map(dept => (
            <option key={dept.slug || dept.name} value={dept.name}>
              {dept.name}
            </option>
          ))}
        </optgroup>
      ))}
      {includeLegacy && legacyDepartments.length > 0 && (
        <optgroup label="Legacy / Existing Material Departments">
          {legacyDepartments.map(dept => (
            <option key={`legacy-${dept}`} value={dept}>
              {dept}
            </option>
          ))}
        </optgroup>
      )}
    </>
  );

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch = 
        (book.title || '').toLowerCase().includes(filters.search.toLowerCase()) ||
        (book.author || '').toLowerCase().includes(filters.search.toLowerCase()) ||
        (book.courseCode || '').toLowerCase().includes(filters.search.toLowerCase()) ||
        (book.courseTitle || '').toLowerCase().includes(filters.search.toLowerCase());
      
      const matchesCategory = filters.category === 'All' || book.category === filters.category;
      
      const matchesDept = 
        filters.department === 'All' || 
        (book.category === BookCategory.ACADEMIC && book.department === filters.department);
      
      const matchesLevel = 
        filters.level === 'All' || 
        (book.category === BookCategory.ACADEMIC && book.level === filters.level);

      return matchesSearch && matchesCategory && matchesDept && matchesLevel;
    });
  }, [books, filters]);

  const groupedAdminBooks = useMemo<{ [key: string]: Book[] }>(() => {
    const filtered = books.filter(b => 
      b.title.toLowerCase().includes(adminBookSearch.toLowerCase()) ||
      (b.courseCode || '').toLowerCase().includes(adminBookSearch.toLowerCase()) ||
      (b.author || '').toLowerCase().includes(adminBookSearch.toLowerCase())
    );

    const groups: { [key: string]: Book[] } = {};
    filtered.forEach(b => {
      const key = b.category === BookCategory.ACADEMIC ? (b.courseCode || 'GENERAL') : 'Christian Novels';
      if (!groups[key]) groups[key] = [];
      groups[key].push(b);
    });
    return groups;
  }, [books, adminBookSearch]);

  const groupedCourses = useMemo(() => {
    if (filters.category !== BookCategory.ACADEMIC) return [];
    
    const groups: Record<string, { code: string, title: string, count: number, department: string, level: string, coverUrl: string }> = {};
    
    filteredBooks.forEach(book => {
      if (book.category === BookCategory.ACADEMIC && book.courseCode) {
        if (!groups[book.courseCode]) {
          groups[book.courseCode] = {
            code: book.courseCode,
            title: book.courseTitle || book.title,
            count: 0,
            department: book.department || '',
            level: book.level || '',
            coverUrl: resolveMaterialCoverUrl({
              id: book.id,
              title: book.courseTitle || book.title,
              courseCode: book.courseCode,
              department: book.department,
              existingCoverUrl: book.coverUrl,
              imagekitEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT,
            })
          };
        }
        groups[book.courseCode].count++;
      }
    });
    
    return Object.values(groups);
  }, [filteredBooks, filters.category]);

  const filteredUsers = useMemo(() => {
    const filtered = !userSearch 
      ? allUsers 
      : allUsers.filter(u => 
          u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
          u.email.toLowerCase().includes(userSearch.toLowerCase())
        );
    
    // Sort: superadmins, then admins, then others
    return [...filtered].sort((a, b) => {
      if (a.is_super_admin && !b.is_super_admin) return -1;
      if (!a.is_super_admin && b.is_super_admin) return 1;
      if (a.is_admin && !b.is_admin) return -1;
      if (!a.is_admin && b.is_admin) return 1;
      return 0;
    });
  }, [allUsers, userSearch]);

  // --- Views ---

  // ── Landing / Welcome page (default for unauthenticated visitors) ──
  if (view === 'landing') {
    return (
      <div className="min-h-screen flex flex-col justify-between relative overflow-hidden bg-slate-950">
        <Toast />
        {/* Full-screen slideshow */}
        <div className="absolute inset-0 z-0">
          <AuthSlideshow
            showText={false}
            currentSlide={landingSlide}
            onSlideChange={setLandingSlide}
          />
          {/* Dark gradient for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/25" />
        </div>

        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-emerald-500 bg-white flex items-center justify-center shadow-lg">
              <img src={dlcfLogo} alt="DLCF Logo" className="w-full h-full object-cover" />
            </div>
            <span className="text-white font-extrabold text-lg tracking-tight">
              DLCF <span className="text-emerald-400">E-Library</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setView('login'); setShowMobileAuth(true); localStorage.setItem('dlcf_slideshow_seen', 'true'); }}
              className="text-sm font-bold text-white/90 hover:text-white border border-white/25 hover:border-white/60 px-4 py-2 rounded-xl transition-all cursor-pointer backdrop-blur-sm"
            >
              Log In
            </button>
            <button
              onClick={() => { setView('register'); setShowMobileAuth(true); localStorage.setItem('dlcf_slideshow_seen', 'true'); }}
              className="hidden sm:inline-flex text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-950/40"
            >
              Create Account
            </button>
          </div>
        </div>

        {/* Hero content */}
        <div className="relative z-10 flex-1 flex flex-col items-start justify-end pb-12 sm:pb-16 px-6 sm:px-10 md:px-16 max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={landingSlide}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <span className="inline-block bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4">
                DLCF LASU OJO · Digital Library
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight mb-4 tracking-tight drop-shadow-lg">
                {SLIDES[landingSlide].title}
              </h1>
              <p className="text-slate-200 text-base sm:text-lg leading-relaxed mb-8 max-w-xl">
                {SLIDES[landingSlide].description}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <button
              onClick={() => { setView('register'); setShowMobileAuth(true); localStorage.setItem('dlcf_slideshow_seen', 'true'); }}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 px-8 rounded-2xl shadow-xl shadow-emerald-900/40 flex items-center justify-center gap-2 group transition-all active:scale-95 text-sm sm:text-base cursor-pointer"
            >
              <span>Create Account</span>
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => { setView('login'); setShowMobileAuth(true); localStorage.setItem('dlcf_slideshow_seen', 'true'); }}
              className="border-2 border-white/30 hover:border-white/60 text-white font-bold py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 text-sm sm:text-base backdrop-blur-sm cursor-pointer"
            >
              Log In
            </button>
          </div>

          {/* Interactive slide indicator dots & thumbnails */}
          <div className="mt-8 flex items-center gap-4 flex-wrap">
            <div className="flex gap-2">
              {SLIDES.map((slide, i) => (
                <button
                  key={i}
                  onClick={() => setLandingSlide(i)}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    i === landingSlide ? 'w-8 bg-emerald-400' : 'w-2.5 bg-white/40 hover:bg-white/70'
                  }`}
                  aria-label={`View showcase slide ${i + 1}: ${slide.title}`}
                />
              ))}
            </div>
            <div className="hidden sm:flex items-center gap-2 ml-2">
              {SLIDES.map((slide, i) => (
                <button
                  key={i}
                  onClick={() => setLandingSlide(i)}
                  className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    i === landingSlide ? 'border-emerald-400 scale-105 shadow-lg' : 'border-white/25 opacity-60 hover:opacity-100'
                  }`}
                  title={slide.title}
                >
                  <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'login') {
    return (
      <AuthLayout
        showMobileAuth={showMobileAuth}
        onContinueMobile={() => { setShowMobileAuth(true); localStorage.setItem('dlcf_slideshow_seen', 'true'); }}
      >
        <Toast />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full bg-white/95 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/40 p-8 border border-slate-100/50"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl mb-4 shadow-lg overflow-hidden border-2 border-emerald-500 bg-white flex items-center justify-center">
              <img src={dlcfLogo} alt="DLCF Logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Welcome Back</h1>
            <p className="text-slate-500 text-sm">Sign in to access the DLCF E-Library</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="admin@dlcf.org"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-[0.98] cursor-pointer"
            >
              Sign In
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              onClick={() => setView('forgot-password')}
              className="text-sm text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center space-y-3">
            <p className="text-sm font-medium text-slate-600">New to DLCF E-Library?</p>
            <button
              onClick={() => { setView('register'); setShowPassword(false); }}
              className="w-full border-2 border-emerald-600 text-emerald-700 py-3 rounded-2xl font-bold hover:bg-emerald-50 transition-all active:scale-[0.98] cursor-pointer"
            >
              Create Account
            </button>
            <button
              onClick={() => setView('landing')}
              className="w-full text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              ← Back to Welcome Page
            </button>
          </div>
        </motion.div>
      </AuthLayout>
    );
  }

  if (view === 'register') {
    return (
      <AuthLayout
        showMobileAuth={showMobileAuth}
        onContinueMobile={() => { setShowMobileAuth(true); localStorage.setItem('dlcf_slideshow_seen', 'true'); }}
      >
        <Toast />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full bg-white/95 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/40 p-8 border border-slate-100/50"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl mb-4 shadow-lg overflow-hidden border-2 border-emerald-500 bg-white flex items-center justify-center">
              <img src={dlcfLogo} alt="DLCF Logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Create Account</h1>
            <p className="text-slate-500 text-sm text-center">Join the DLCF LASU OJO community</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Full Name</label>
              <input
                name="name"
                type="text"
                required
                placeholder="John Doe"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
              <input
                name="email"
                type="email"
                required
                placeholder="john@example.com"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2 text-center">
            <button
              onClick={() => { setView('login'); setShowPassword(false); }}
              className="w-full text-sm text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
            >
              Already have an account? Sign In
            </button>
            <button
              onClick={() => setView('landing')}
              className="w-full text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              ← Back to Welcome Page
            </button>
          </div>
        </motion.div>
      </AuthLayout>
    );
  }

  if (view === 'forgot-password') {
    return (
      <AuthLayout
        showMobileAuth={showMobileAuth}
        onContinueMobile={() => { setShowMobileAuth(true); localStorage.setItem('dlcf_slideshow_seen', 'true'); }}
      >
        <Toast />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full bg-white/95 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/40 p-8 border border-slate-100/50"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl mb-4 shadow-lg overflow-hidden border-2 border-emerald-500 bg-white flex items-center justify-center">
              <img src={dlcfLogo} alt="DLCF Logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Recover Password</h1>
            <p className="text-slate-500 text-sm text-center">Enter your email to receive a secure password reset link</p>
          </div>

          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
              <input
                name="email"
                type="email"
                required
                placeholder="john@example.com"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Send Recovery Link'}
            </button>
          </form>

          <button
            onClick={() => setView('login')}
            className="w-full mt-4 text-sm text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
          >
            Back to Login
          </button>
        </motion.div>
      </AuthLayout>
    );
  }

  if (view === 'reset-password') {
    return (
      <AuthLayout
        showMobileAuth={showMobileAuth}
        onContinueMobile={() => { setShowMobileAuth(true); localStorage.setItem('dlcf_slideshow_seen', 'true'); }}
      >
        <Toast />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full bg-white/95 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/40 p-8 border border-slate-100/50"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="bg-emerald-600 p-3 rounded-2xl mb-4 shadow-lg shadow-emerald-200">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Set New Password</h1>
            <p className="text-slate-500 text-sm text-center">Enter and confirm your new password below</p>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">New Password</label>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Confirm New Password</label>
              <div className="relative">
                <input
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="Re-enter your new password"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Update Password'}
            </button>
          </form>

          <button
            onClick={() => { setView('login'); setShowPassword(false); }}
            className="w-full mt-4 text-sm text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
          >
            Back to Login
          </button>
        </motion.div>
      </AuthLayout>
    );
  }

  if (view === 'profile') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Toast />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 border border-slate-100"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="bg-emerald-600 p-3 rounded-2xl mb-4 shadow-lg shadow-emerald-200">
              <UserIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
            <p className="text-slate-500 text-sm text-center">Update your account information</p>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Full Name</label>
              <input 
                name="name"
                type="text" 
                defaultValue={user?.name}
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
              <input 
                name="email"
                type="email" 
                defaultValue={user?.email}
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">New Password (Optional)</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  name="password"
                  type={showPassword ? "text" : "password"} 
                  placeholder="Leave blank to keep current"
                  className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Update Profile'}
            </button>
          </form>
          
          <div className="mt-6 pt-6 border-t border-slate-100">
            <button 
              onClick={() => {
                setConfirmModal({
                  type: 'logout',
                  title: 'Sign Out',
                  message: 'Are you sure you want to sign out?',
                  action: handleLogout
                });
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-rose-50 text-rose-600 font-bold rounded-2xl hover:bg-rose-100 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>

          <button 
            onClick={() => setView(user?.isAdmin ? 'admin' : 'library')}
            className="w-full mt-4 text-sm text-slate-500 hover:text-emerald-600 transition-colors"
          >
            Cancel
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900 font-sans">
      <Toast />

      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
        {dbError && (
          <div className="bg-amber-50 border-b border-amber-100 px-4 py-2 text-center">
            <p className="text-xs font-medium text-amber-700 flex items-center justify-center gap-2">
              <Clock className="w-3 h-3" />
              {dbError}
            </p>
          </div>
        )}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsNavOpen(true)}
                className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <Menu className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-2">
                <div className="bg-emerald-600 p-2 rounded-lg">
                  <Library className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight text-emerald-900">DLCF <span className="text-emerald-600">E-Library</span></span>
              </div>
            </div>

            {view === 'library' && (
              <div className="hidden lg:flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
                <button 
                  onClick={() => setFilters({ ...filters, category: BookCategory.ACADEMIC })}
                  className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filters.category === BookCategory.ACADEMIC ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Academic Section
                </button>
                <button 
                  onClick={() => setFilters({ ...filters, category: BookCategory.CHRISTIAN_NOVEL })}
                  className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filters.category === BookCategory.CHRISTIAN_NOVEL ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Christian Novels
                </button>
              </div>
            )}
            
            {view === 'library' && (
              <div className="flex lg:hidden items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 ml-4 overflow-x-auto scrollbar-hide">
                <button 
                  onClick={() => setFilters({ ...filters, category: BookCategory.ACADEMIC })}
                  className={`whitespace-nowrap px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${filters.category === BookCategory.ACADEMIC ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
                >
                  Academic
                </button>
                <button 
                  onClick={() => setFilters({ ...filters, category: BookCategory.CHRISTIAN_NOVEL })}
                  className={`whitespace-nowrap px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${filters.category === BookCategory.CHRISTIAN_NOVEL ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
                >
                  Novels
                </button>
              </div>
            )}
            
            <div className="hidden md:flex items-center gap-4">
              {user?.isAdmin && (
                <button 
                  onClick={() => setView(view === 'admin' ? 'library' : 'admin')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${view === 'admin' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {view === 'admin' ? 'Exit Admin' : 'Admin Panel'}
                </button>
              )}

              <div className="h-6 w-px bg-slate-200 mx-2" />
              <div className="flex items-center gap-3 px-3 py-1.5 bg-slate-50 rounded-full border border-slate-100">
                <button 
                  onClick={() => setView('profile')}
                  className="flex items-center gap-2 hover:text-emerald-600 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
                    <UserIcon className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">{user?.name}</span>
                </button>
                <div className="w-px h-3 bg-slate-200" />
                <button 
                  onClick={() => {
                    setConfirmModal({
                      type: 'logout',
                      title: 'Sign Out',
                      message: 'Are you sure you want to sign out of your account? All session data will be cleared.',
                      action: handleLogout
                    });
                  }}
                  className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="md:hidden flex items-center gap-2">
              {view === 'library' && (
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-full"
                >
                  <Filter className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {view === 'admin' ? (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Admin Tabs */}
          <div className="flex gap-2 sm:gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
            <button 
              onClick={() => setAdminTab('users')}
              className={`whitespace-nowrap px-4 sm:px-6 py-3 rounded-2xl font-bold transition-all text-sm sm:text-base ${adminTab === 'users' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'}`}
            >
              Member Management
            </button>
            <button 
              onClick={() => setAdminTab('books')}
              className={`whitespace-nowrap px-4 sm:px-6 py-3 rounded-2xl font-bold transition-all text-sm sm:text-base ${adminTab === 'books' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'}`}
            >
              Library Management
            </button>
            <button 
              onClick={() => setAdminTab('mass-upload')}
              className={`whitespace-nowrap px-4 sm:px-6 py-3 rounded-2xl font-bold transition-all text-sm sm:text-base ${adminTab === 'mass-upload' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'}`}
            >
              Mass Upload (GDrive)
            </button>

          </div>

          {adminTab === 'users' ? (
            <div className="space-y-6">
              {/* Member Directory — full width */}
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-100 p-2 rounded-xl">
                          <UserIcon className="w-5 h-5 text-blue-600" />
                        </div>
                        <h2 className="text-lg font-bold text-slate-800">Member Directory</h2>
                      </div>
                      <div className="flex items-center gap-2">
                        {isMembersLoading && (
                          <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                        )}
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">
                          {isMembersLoading ? '…' : `${allUsers.length} Total`}
                        </span>
                        <button
                          onClick={() => fetchAdminData()}
                          title="Refresh member list"
                          disabled={isMembersLoading || authLoading}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="text"
                        placeholder="Search members by name or email..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    </div>
                  </div>
                  <div className="divide-y divide-slate-50 overflow-x-auto">
                    {(authLoading || isMembersLoading) ? (
                      /* Loading skeleton — shown while auth hydrates OR data is fetching. Prevents "0 Total" / "No members found" flash on page load. */
                      <div className="p-6 space-y-4">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="flex items-center gap-4 animate-pulse">
                            <div className="w-10 h-10 rounded-full bg-slate-200 flex-shrink-0" />
                            <div className="flex-1 space-y-2">
                              <div className="h-3 bg-slate-200 rounded w-1/3" />
                              <div className="h-3 bg-slate-100 rounded w-1/2" />
                            </div>
                            <div className="h-8 w-20 bg-slate-100 rounded-xl" />
                          </div>
                        ))}
                      </div>
                    ) : membersError ? (
                      <div className="p-12 text-center space-y-3">
                        <p className="text-rose-500 text-sm font-semibold">{membersError}</p>
                        <button
                          onClick={() => fetchAdminData()}
                          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                        >
                          <RefreshCw className="w-4 h-4" /> Retry
                        </button>
                      </div>
                    ) : filteredUsers.length > 0 ? filteredUsers.map(u => (
                      <div key={u.id} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-50/50 transition-colors gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold ${u.is_super_admin ? 'bg-amber-100 text-amber-600' : u.is_admin ? 'bg-blue-100 text-blue-600' : u.is_approved ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                            {u.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-bold text-slate-800 truncate">{u.name}</h4>
                              {u.is_super_admin && (
                                <span className="px-1.5 py-0.5 bg-amber-50 text-amber-600 text-[10px] font-bold rounded uppercase">Super Admin</span>
                              )}
                              {u.is_admin && !u.is_super_admin && (
                                <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded uppercase">Admin</span>
                              )}
                              {!u.is_approved && !u.is_admin && (
                                <span className="px-1.5 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-bold rounded uppercase">Revoked</span>
                              )}
                              {u.id === user?.id && (
                                <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 text-[10px] font-bold rounded uppercase">You</span>
                              )}
                              {u.role === 'quiz_admin' && (
                                <span className="px-1.5 py-0.5 bg-purple-50 text-purple-600 text-[10px] font-bold rounded uppercase">Quiz Admin</span>
                              )}
                            </div>
                            <p className="text-sm text-slate-400 truncate">{u.email}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                          {/* Role Dropdown — only super_admin can reassign */}
                          {(user?.isSuperAdmin || user?.role === 'super_admin') && u.id !== user?.id && (
                            <select
                              value={u.role || (u.is_super_admin ? 'super_admin' : u.is_admin ? 'general_admin' : 'member')}
                              onChange={e => updateUserRole(u.id, u.name, e.target.value)}
                              disabled={authLoading}
                              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <option value="member">Member</option>
                              <option value="general_admin">General Admin</option>
                              <option value="super_admin">Super Admin</option>
                            </select>
                          )}
                          {u.id === user?.id ? (
                            <button 
                              onClick={demoteSelf}
                              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all shadow-lg bg-amber-50 text-amber-600 hover:bg-amber-100 shadow-amber-600/5"
                            >
                              <ShieldAlert className="w-4 h-4" />
                              Demote Self
                            </button>
                          ) : !u.is_admin ? (
                            <>
                              {(user?.isSuperAdmin || user?.role === 'super_admin') && (
                                <button 
                                  onClick={() => promoteToAdmin(u.id, u.name)}
                                  disabled={authLoading}
                                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all shadow-lg bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/10 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <ShieldCheck className="w-4 h-4" />
                                  Invite Admin
                                </button>
                              )}
                              <button 
                                onClick={() => toggleUserAccess(u.id, u.is_approved)}
                                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all shadow-lg ${
                                  u.is_approved 
                                    ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 shadow-rose-600/5' 
                                    : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/10'
                                }`}
                              >
                                {u.is_approved ? (
                                  <>
                                    <EyeOff className="w-4 h-4" />
                                    Revoke
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="w-4 h-4" />
                                    Restore
                                  </>
                                )}
                              </button>
                            </>
                          ) : user?.isSuperAdmin && !u.is_super_admin ? (
                            <div className="flex flex-1 sm:flex-none items-center gap-2">
                              <button 
                                onClick={() => promoteToSuperAdmin(u.id, u.name)}
                                disabled={authLoading}
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all shadow-lg bg-amber-600 text-white hover:bg-amber-700 shadow-amber-600/10 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <ShieldCheck className="w-4 h-4" />
                                Promote Super
                              </button>
                              <button 
                                onClick={() => demoteAdmin(u.id, u.name)}
                                disabled={authLoading}
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all shadow-lg bg-rose-50 text-rose-600 hover:bg-rose-100 shadow-rose-600/5 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <ShieldAlert className="w-4 h-4" />
                                Revoke Admin
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 font-medium italic px-4 py-2">
                              {u.is_super_admin ? 'Super Admin Protected' : 'Admin Access Protected'}
                            </span>
                          )}
                        </div>
                      </div>
                    )) : (
                      <div className="p-12 text-center">
                        <p className="text-slate-400 text-sm">
                          {userSearch ? 'No members match your search.' : 'No members found.'}
                        </p>
                      </div>
                    )}
                  </div>
              </div>
            </div>
          ) : adminTab === 'mass-upload' ? (
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
                <div className="p-8 border-b border-slate-100">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="bg-emerald-100 p-3 rounded-2xl">
                      <FileUp className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">Google Drive Mass Upload</h2>
                      <p className="text-sm text-slate-500">Automatically import multiple PDFs from a Google Drive folder</p>
                    </div>
                  </div>
                </div>
                
                <form onSubmit={handleMassUpload} className="p-8 space-y-6">
                  <div className="grid grid-cols-1 gap-6">
                    <div className="md:col-span-1">
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Google Drive Folder ID</label>
                      <input 
                        name="folderId"
                        type="text" 
                        required
                        placeholder="e.g. 1aBcDeFgHiJkLmNoPqRsTuVwXyZ"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                      />
                      <p className="mt-1.5 text-[10px] text-slate-400 ml-1">The ID is the long string at the end of the folder URL.</p>
                    </div>

                    {massUploadCategory === BookCategory.ACADEMIC && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
                            Course Code
                          </label>
                          <input 
                            name="courseCode"
                            type="text" 
                            required
                            placeholder="e.g. CSC 101"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
                            Course Title (Directory Name)
                          </label>
                          <input 
                            name="courseTitle"
                            type="text" 
                            required
                            placeholder="e.g. Intro to Computer Science"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <p className="mt-1.5 text-[10px] text-slate-400 ml-1 italic">
                            Note: Please copy the link per course folder (e.g., CSC 101 folder) to ensure files are correctly categorized. Avoid pasting links to parent folders containing multiple subfolders.
                          </p>
                        </div>
                      </div>
                    )}

                    {massUploadCategory === BookCategory.ACADEMIC && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Department</label>
                          <select 
                            name="department"
                            required
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                          >
                            {renderDepartmentOptions(false)}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Level</label>
                          <select 
                            name="level"
                            required
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                          >
                            {LEVELS.map(level => <option key={level} value={level}>{level}</option>)}
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Category</label>
                        <select 
                          name="category"
                          required
                          value={massUploadCategory}
                          onChange={(e) => setMassUploadCategory(e.target.value as BookCategory)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                        >
                          <option value={BookCategory.ACADEMIC}>Academic Materials</option>
                          <option value={BookCategory.CHRISTIAN_NOVEL}>Christian Novels</option>
                        </select>
                      </div>

                      {massUploadCategory === BookCategory.ACADEMIC && (
                        <div className="flex items-center gap-2 px-4 py-3 bg-blue-50 text-blue-700 rounded-2xl text-xs font-medium">
                          <Info className="w-4 h-4" />
                          <span>Material types (Course Material vs Past Question) will be automatically detected from filenames.</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        {uploadProgress || 'Processing...'}
                      </>
                    ) : (
                      <>
                        <FileUp className="w-5 h-5" />
                        Start Mass Import
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Add Book Form + Add Department Form */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                    <div className="bg-emerald-100 p-2 rounded-xl">
                      <Plus className="w-5 h-5 text-emerald-600" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-800">Add New Material</h2>
                  </div>
                  <form onSubmit={handleAddBook} className="p-6 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Category</label>
                      <select 
                        name="category" 
                        required 
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value as BookCategory)}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                      >
                        <option value={BookCategory.ACADEMIC}>Academic</option>
                        <option value={BookCategory.CHRISTIAN_NOVEL}>Christian Novel</option>
                      </select>
                    </div>

                    {formCategory === BookCategory.CHRISTIAN_NOVEL && (
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Book Title</label>
                        <input name="title" required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="e.g. The Pilgrim's Progress" />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">PDF File</label>
                      <div className="relative">
                        <input 
                          type="file" 
                          name="pdf_file" 
                          accept=".pdf" 
                          required 
                          className="hidden" 
                          id="pdf-upload"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const label = document.getElementById('pdf-label');
                              if (label) label.innerText = file.name;
                            }
                          }}
                        />
                        <label 
                          htmlFor="pdf-upload" 
                          className="flex items-center gap-3 w-full px-4 py-3 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-sm cursor-pointer hover:bg-slate-100 transition-colors"
                        >
                          <FileUp className="w-5 h-5 text-slate-400" />
                          <span id="pdf-label" className="text-slate-500 truncate">Select PDF from local storage</span>
                        </label>
                      </div>
                    </div>
                    
                    {formCategory === BookCategory.ACADEMIC && (
                      <div className="pt-4 border-t border-slate-50 space-y-4">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Academic Details (Compulsory)</p>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Dept</label>
                            <select name="department" required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none">
                              <option value="">Select Dept</option>
                              {renderDepartmentOptions(false)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Level</label>
                            <select name="level" required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none">
                              <option value="">Select Level</option>
                              {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Course Code</label>
                            <input name="course_code" required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none" placeholder="CSC 101" />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Course Title</label>
                            <input name="course_title" required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none" placeholder="Intro to CS" />
                          </div>
                        </div>
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          {uploadProgress || 'Processing...'}
                        </>
                      ) : (
                        'Upload Material'
                      )}
                    </button>
                  </form>
                </div>

                {/* Add LASU Department Dynamically */}
                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-indigo-100 p-2 rounded-xl">
                        <GraduationCap className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-slate-800">Add Department</h2>
                        <p className="text-xs text-slate-400">Appears immediately in all selectors</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full">
                      {departments.length}
                    </span>
                  </div>
                  <form onSubmit={handleAddDepartment} className="p-6 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">
                        Faculty / School
                      </label>
                      <select
                        value={newDeptFaculty}
                        onChange={(e) => setNewDeptFaculty(e.target.value)}
                        required
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      >
                        {LASU_FACULTIES_AND_SCHOOLS.map((fac) => (
                          <option key={fac} value={fac}>
                            {fac}
                          </option>
                        ))}
                        <option value="__custom__">+ Other Faculty / School...</option>
                      </select>
                    </div>

                    {newDeptFaculty === '__custom__' && (
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">
                          Custom Faculty / School Name
                        </label>
                        <input
                          type="text"
                          value={customFaculty}
                          onChange={(e) => setCustomFaculty(e.target.value)}
                          required
                          placeholder="e.g., Faculty of Environmental Sciences"
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">
                        Department Name
                      </label>
                      <input
                        type="text"
                        value={newDeptName}
                        onChange={(e) => setNewDeptName(e.target.value)}
                        required
                        placeholder="e.g., Architecture"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={addingDept}
                      className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {addingDept ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Adding Department...
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          Add Department
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>

              {/* Books List */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 p-2 rounded-xl">
                        <Library className="w-5 h-5 text-blue-600" />
                      </div>
                      <h2 className="text-lg font-bold text-slate-800">Manage Materials</h2>
                    </div>
                    <div className="relative flex-1 max-w-xs">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="text"
                        placeholder="Search materials..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        value={adminBookSearch}
                        onChange={(e) => setAdminBookSearch(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-8 max-h-[800px] overflow-y-auto">
                    {(Object.entries(groupedAdminBooks) as [string, Book[]][]).length > 0 ? (Object.entries(groupedAdminBooks) as [string, Book[]][]).map(([group, groupBooks]) => (
                      <div key={group} className="space-y-4">
                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 bg-slate-900 text-white text-[10px] font-bold rounded-full uppercase tracking-widest">
                            {group}
                          </span>
                          <div className="h-px flex-1 bg-slate-100" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase">
                            {groupBooks.length} Items
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 gap-3">
                          {groupBooks.map(book => (
                            <div key={book.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-md transition-all">
                              <div className="flex items-center gap-4 min-w-0">
                                <img 
                                  src={book.coverUrl} 
                                  alt={book.title}
                                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = getFallbackCover(book.courseCode, book.title, book.category, book.department, book.id); }}
                                  className="w-10 h-14 object-cover rounded-lg shadow-sm flex-shrink-0" 
                                  referrerPolicy="no-referrer" 
                                />
                                <div className="min-w-0">
                                  <h4 className="font-bold text-slate-800 truncate text-sm">{book.title}</h4>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[10px] font-medium text-slate-400 truncate">
                                      {book.department || 'General'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => setEditingBook(book)}
                                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                  title="Edit Material"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => deleteBook(book.id)}
                                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                  title="Delete Material"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )) : (
                      <div className="py-20 text-center">
                        <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Search className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="text-slate-400 text-sm">No materials found matching your search.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      ) : (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Filters - Desktop */}
            <aside className="hidden md:block w-64 flex-shrink-0">
              <div className="sticky top-24 space-y-8">
                <section>
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Search</h3>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text"
                      placeholder="Title, author, code..."
                      className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Current Section</h3>
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <div className="flex items-center gap-3 text-emerald-700">
                      {filters.category === BookCategory.ACADEMIC ? <GraduationCap className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
                      <span className="font-bold text-sm">{filters.category}</span>
                    </div>
                  </div>
                </section>

                {filters.category !== BookCategory.CHRISTIAN_NOVEL && (
                  <>
                    <section>
                      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Departments</h3>
                      <select 
                        className="w-full p-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                        value={filters.department}
                        onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                      >
                        <option value="All">All Departments</option>
                        {renderDepartmentOptions(true)}
                      </select>
                    </section>

                    <section>
                      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Level</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {['All', ...LEVELS].map(level => (
                          <button
                            key={level}
                            onClick={() => setFilters({ ...filters, level })}
                            className={`px-2 py-1.5 rounded-lg text-xs border transition-all ${filters.level === level ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-500'}`}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </section>
                  </>
                )}
              </div>
            </aside>

            {/* Book Grid */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  {selectedCourse && (
                    <button 
                      onClick={() => {
                        setSelectedCourse(null);
                      }}
                      className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-500"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                  <h2 className="text-2xl font-bold text-slate-800">
                    {selectedCourse ? (
                      <div className="flex items-center gap-2">
                        <span 
                          className="text-emerald-600 cursor-pointer hover:underline"
                          onClick={() => {
                            setSelectedCourse(null);
                          }}
                        >
                          {selectedCourse}
                        </span>
                        <span className="text-slate-400 font-normal ml-2">Files</span>
                      </div>
                    ) : (
                      filters.category === 'All' ? 'All Resources' : filters.category
                    )}
                    <span className="ml-2 text-sm font-normal text-slate-400">
                      ({selectedCourse ? filteredBooks.filter(b => b.courseCode === selectedCourse).length : 
                        (filters.category === BookCategory.ACADEMIC ? groupedCourses.length : filteredBooks.length)} 
                      {filters.category !== BookCategory.ACADEMIC ? ' items' : (selectedCourse ? ' items' : ' courses')})
                    </span>
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                  {/* Level 1: Academic Category - Grouped Courses View */}
                  {filters.category === BookCategory.ACADEMIC && !selectedCourse && groupedCourses.map((course) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={course.code}
                      onClick={() => setSelectedCourse(course.code)}
                      className="group cursor-pointer bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:shadow-emerald-900/5 transition-all duration-300"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden bg-slate-100">
                        <img 
                          src={course.coverUrl} 
                          alt={course.title}
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = getFallbackCover(course.code, course.title, BookCategory.ACADEMIC, course.department); }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-emerald-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="bg-white text-emerald-700 px-4 py-2 rounded-xl font-bold flex items-center gap-2">
                            <Library className="w-4 h-4" />
                            Open Course
                          </div>
                        </div>
                        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                          <span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white">
                            {course.count} {course.count === 1 ? 'Material' : 'Materials'}
                          </span>
                        </div>
                      </div>
                      <div className="p-4">
                        <div className="mb-1">
                          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{course.code}</span>
                        </div>
                        <h3 className="font-bold text-slate-800 line-clamp-1 group-hover:text-emerald-600 transition-colors">{course.title}</h3>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400 border-t border-slate-100 pt-3 mt-3">
                          <GraduationCap className="w-3 h-3" />
                          <span className="truncate">{course.department} • {course.level}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {/* Level 3: Individual Items View (Novels or Selected Course) */}
                  {(filters.category !== BookCategory.ACADEMIC || selectedCourse) && 
                    filteredBooks
                      .filter(b => {
                        if (filters.category === BookCategory.CHRISTIAN_NOVEL) return true;
                        return b.courseCode === selectedCourse;
                      })
                      .map((book) => (
                    <motion.a
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={book.id}
                      href={book.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:shadow-emerald-900/5 transition-all duration-300"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden bg-slate-100">
                        <img 
                          src={book.coverUrl} 
                          alt={book.title}
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = getFallbackCover(book.courseCode, book.title, book.category, book.department, book.id); }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                          <div className="w-full bg-white text-emerald-700 py-2 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-emerald-50 transition-colors">
                            <Download className="w-4 h-4" />
                            Download PDF
                          </div>
                        </div>
                        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${book.category === BookCategory.ACADEMIC ? 'bg-blue-500 text-white' : 'bg-amber-500 text-white'}`}>
                            {book.category === BookCategory.ACADEMIC ? 'Academic' : 'Novel'}
                          </span>
                          {book.category === BookCategory.ACADEMIC && book.materialType && (
                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${book.materialType === 'Past Question' ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'}`}>
                              {book.materialType}
                            </span>
                          )}
                          {book.level && (
                            <span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-white/90 backdrop-blur text-slate-700">
                              {book.level}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-3 sm:p-4">
                        <div className="mb-0.5 sm:mb-1">
                          {book.courseCode && (
                            <span className="text-[8px] sm:text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{book.courseCode}</span>
                          )}
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-800 line-clamp-1 group-hover:text-emerald-600 transition-colors">{book.title}</h3>
                        <p className="text-[10px] sm:text-sm text-slate-500 mb-2 sm:mb-3">{book.author}</p>
                        
                        {book.category === BookCategory.ACADEMIC && (
                          <div className="flex items-center gap-2 text-[9px] sm:text-[11px] text-slate-400 border-t border-slate-100 pt-2 sm:pt-3">
                            <GraduationCap className="w-3 h-3" />
                            <span className="truncate">{book.department}</span>
                          </div>
                        )}
                        {book.category === BookCategory.CHRISTIAN_NOVEL && (
                          <div className="flex items-center gap-2 text-[9px] sm:text-[11px] text-slate-400 border-t border-slate-100 pt-2 sm:pt-3">
                            <BookOpen className="w-3 h-3" />
                            <span>Christian Literature</span>
                          </div>
                        )}
                      </div>
                    </motion.a>
                  ))}
                </AnimatePresence>
              </div>

              {((filters.category === BookCategory.ACADEMIC && !selectedCourse && groupedCourses.length === 0) || 
                (selectedCourse && filteredBooks.filter(b => b.courseCode === selectedCourse).length === 0) ||
                (filters.category === BookCategory.CHRISTIAN_NOVEL && filteredBooks.length === 0)) && (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
                  <div className="bg-slate-50 p-4 rounded-full mb-4">
                    <BookIcon className="w-8 h-8 text-slate-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800">No materials found</h3>
                  <p className="text-slate-500 text-sm">Try adjusting your filters or search terms.</p>
                  <button 
                    onClick={() => {
                      setFilters({ search: '', category: 'All', department: 'All', level: 'All' });
                      setSelectedCourse(null);
                    }}
                    className="mt-4 text-emerald-600 font-medium hover:underline text-sm"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {/* Left Navigation Sidebar */}
      <AnimatePresence>
        {isNavOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNavOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-white z-50 shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="bg-emerald-600 p-2 rounded-lg">
                    <Library className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-bold text-slate-800">DLCF Library</span>
                </div>
                <button onClick={() => setIsNavOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <button 
                  onClick={() => { setView('library'); setIsNavOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${view === 'library' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  <BookOpen className="w-5 h-5" />
                  Library
                </button>
                
                {user?.isAdmin && (
                  <button 
                    onClick={() => { setView('admin'); setIsNavOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${view === 'admin' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    <ShieldCheck className="w-5 h-5" />
                    Admin Panel
                  </button>
                )}



                <div className="pt-4 mt-4 border-t border-slate-100">
                  <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Sections</p>
                  <button 
                    onClick={() => { setFilters({ ...filters, category: BookCategory.ACADEMIC }); setView('library'); setIsNavOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${filters.category === BookCategory.ACADEMIC && view === 'library' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    <GraduationCap className="w-5 h-5" />
                    Academic
                  </button>
                  <button 
                    onClick={() => { setFilters({ ...filters, category: BookCategory.CHRISTIAN_NOVEL }); setView('library'); setIsNavOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${filters.category === BookCategory.CHRISTIAN_NOVEL && view === 'library' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    <BookIcon className="w-5 h-5" />
                    Christian Novels
                  </button>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100">
                <div className="flex items-center gap-3 px-4 py-3 mb-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                    <UserIcon className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{user?.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                  </div>
                </div>
                <button 
                  onClick={() => { setView('profile'); setIsNavOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
                >
                  <UserIcon className="w-5 h-5" />
                  My Profile
                </button>
                <button 
                  onClick={() => { 
                    setConfirmModal({
                      type: 'logout',
                      title: 'Sign Out',
                      message: 'Are you sure you want to sign out of your account? All session data will be cleared.',
                      action: handleLogout
                    });
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-500 hover:bg-red-50 transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 md:hidden"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-white z-50 p-6 shadow-2xl md:hidden overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-slate-800">Filters</h2>
                <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                  <X className="w-6 h-6 text-slate-500" />
                </button>
              </div>

              <div className="space-y-8">
                <section>
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Search</h3>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text"
                      placeholder="Title, author, code..."
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Switch Section</h3>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={() => setFilters({ ...filters, category: BookCategory.ACADEMIC })}
                      className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-colors ${filters.category === BookCategory.ACADEMIC ? 'bg-emerald-600 text-white font-medium' : 'bg-slate-50 text-slate-600'}`}
                    >
                      Academic Section
                    </button>
                    <button
                      onClick={() => setFilters({ ...filters, category: BookCategory.CHRISTIAN_NOVEL })}
                      className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-colors ${filters.category === BookCategory.CHRISTIAN_NOVEL ? 'bg-emerald-600 text-white font-medium' : 'bg-slate-50 text-slate-600'}`}
                    >
                      Christian Novels
                    </button>
                  </div>
                </section>

                {filters.category !== BookCategory.CHRISTIAN_NOVEL && (
                  <>
                    <section>
                      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Departments</h3>
                      <select 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                        value={filters.department}
                        onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                      >
                        <option value="All">All Departments</option>
                        {renderDepartmentOptions(true)}
                      </select>
                    </section>

                    <section>
                      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Level</h3>
                      <div className="grid grid-cols-3 gap-2">
                        {['All', ...LEVELS].map(level => (
                          <button
                            key={level}
                            onClick={() => setFilters({ ...filters, level })}
                            className={`px-2 py-2 rounded-xl text-xs border transition-all ${filters.level === level ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </section>
                  </>
                )}

                <button 
                  onClick={() => setIsSidebarOpen(false)}
                  className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 mt-8"
                >
                  Show {filteredBooks.length} Results
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Revoked Access Modal */}
      <AnimatePresence>
        {revokedModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRevokedModal(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8 border border-slate-100"
            >
              <div className="flex flex-col items-center text-center">
                <div className="bg-rose-100 p-4 rounded-2xl mb-6">
                  <ShieldAlert className="w-8 h-8 text-rose-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Access Revoked</h3>
                <p className="text-slate-500 text-sm mb-8">
                  {revokedModal.message}
                </p>
                <button
                  onClick={() => setRevokedModal(null)}
                  className="w-full px-4 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20"
                >
                  Understood
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Book Modal */}
      <AnimatePresence>
        {editingBook && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingBook(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-100 p-2 rounded-xl">
                    <Edit className="w-5 h-5 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Edit Material</h3>
                </div>
                <button onClick={() => setEditingBook(null)} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <form onSubmit={handleUpdateBook} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Title</label>
                    <input 
                      name="title"
                      defaultValue={editingBook.title}
                      required
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Category</label>
                    <select 
                      name="category"
                      defaultValue={editingBook.category}
                      required
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none"
                    >
                      <option value={BookCategory.ACADEMIC}>Academic</option>
                      <option value={BookCategory.CHRISTIAN_NOVEL}>Christian Novel</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Course Code</label>
                    <input 
                      name="course_code"
                      defaultValue={editingBook.courseCode}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Course Title</label>
                    <input 
                      name="course_title"
                      defaultValue={editingBook.courseTitle}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Department</label>
                    <select 
                      name="department"
                      defaultValue={editingBook.department}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none"
                    >
                      <option value="">None</option>
                      {renderDepartmentOptions(true)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Level</label>
                    <select 
                      name="level"
                      defaultValue={editingBook.level}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none"
                    >
                      <option value="">None</option>
                      {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditingBook(null)}
                    className="flex-1 px-6 py-3 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmModal(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8 border border-slate-100"
            >
              <div className="flex flex-col items-center text-center">
                <div className={`p-4 rounded-2xl mb-6 ${
                  confirmModal.type === 'logout' ? 'bg-amber-100' : 
                  confirmModal.type === 'restore' || confirmModal.type === 'promote' ? 'bg-emerald-100' : 
                  confirmModal.type === 'demote' ? 'bg-amber-100' : 'bg-rose-100'
                }`}>
                  {confirmModal.type === 'logout' || confirmModal.type === 'demote' ? <ShieldAlert className="w-8 h-8 text-amber-600" /> :
                   confirmModal.type === 'restore' || confirmModal.type === 'promote' ? <CheckCircle2 className="w-8 h-8 text-emerald-600" /> :
                   <X className="w-8 h-8 text-rose-600" />}
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{confirmModal.title}</h3>
                <p className="text-slate-500 text-sm mb-8">
                  {confirmModal.message}
                </p>
                <div className="flex gap-3 w-full">
                  <button
                    onClick={() => setConfirmModal(null)}
                    className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmModal.action}
                    className={`flex-1 px-4 py-3 text-white font-bold rounded-xl transition-all shadow-lg ${
                      confirmModal.type === 'restore' || confirmModal.type === 'promote' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20' :
                      confirmModal.type === 'logout' || confirmModal.type === 'demote' ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20' :
                      'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
                    }`}
                  >
                    {confirmModal.type === 'logout' ? 'Sign Out' : 
                     confirmModal.type === 'restore' ? 'Restore' : 
                     confirmModal.type === 'demote' ? 'Revoke' :
                     confirmModal.type === 'promote' ? 'Promote' : 'Confirm'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-20 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <Library className="w-5 h-5 text-emerald-600" />
              <span className="font-bold text-slate-800">DLCF E-Library</span>
            </div>
            <p className="text-sm text-slate-400">© {new Date().getFullYear()} Deeper Life Campus Fellowship. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="text-xs font-semibold text-slate-400 hover:text-emerald-600 uppercase tracking-widest">About</a>
              <a href="#" className="text-xs font-semibold text-slate-400 hover:text-emerald-600 uppercase tracking-widest">Contribute</a>
              <a href="#" className="text-xs font-semibold text-slate-400 hover:text-emerald-600 uppercase tracking-widest">Contact</a>
            </div>
          </div>
        </div>
      </footer>


    </div>
  );
}