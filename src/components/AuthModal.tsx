import { useState, FormEvent } from "react";
import { X, Mail, Lock, User, ArrowRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth, db, handleFirestoreError, OperationType } from "../lib/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: () => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        if (!firstName || !lastName) {
          throw new Error("First name and last name are required.");
        }
        // Sign Up with Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update profile in Auth
        const fullName = `${firstName} ${lastName}`;
        await updateProfile(user, { displayName: fullName });

        // Save User Profile to Firestore
        try {
          await setDoc(doc(db, "users", user.uid), {
            firstName,
            lastName,
            email,
            phone: "",
            shippingAddress: {
              street: "",
              city: "",
              state: "",
              postalCode: "",
              country: "Sweden"
            },
            billingAddress: {
              street: "",
              city: "",
              state: "",
              postalCode: "",
              country: "Sweden"
            },
            preferences: ["Tailored Minimalist"]
          });
        } catch (firestoreErr) {
          handleFirestoreError(firestoreErr, OperationType.WRITE, `users/${user.uid}`);
        }
      } else {
        // Sign In with Firebase Auth
        await signInWithEmailAndPassword(auth, email, password);
      }

      onAuthSuccess();
      onClose();
    } catch (err: any) {
      console.error("Firebase auth error:", err);
      let errMsg = err.message || "An error occurred during authentication.";
      if (err.code === "auth/email-already-in-use") {
        errMsg = "This email is already in use.";
      } else if (err.code === "auth/invalid-credential") {
        errMsg = "Incorrect email or password.";
      } else if (err.code === "auth/weak-password") {
        errMsg = "Password should be at least 6 characters.";
      } else if (err.code === "auth/invalid-email") {
        errMsg = "Please enter a valid email address.";
      } else if (err.code === "auth/operation-not-allowed") {
        errMsg = "Email/Password sign-in is not enabled for this project. Please register or sign in using Google Login below, or contact the workspace administrator.";
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onAuthSuccess();
      onClose();
    } catch (err: any) {
      console.error("Google auth error:", err);
      setError(err.message || "An error occurred during Google authentication.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm pointer-events-auto"
        />

        {/* Modal content */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 220 }}
          id="firebase-auth-modal"
          className="relative bg-[#fdfbf7] w-full max-w-md rounded-sm border border-[#ece7de] shadow-2xl p-6 sm:p-8 overflow-hidden z-10"
        >
          {/* Close button */}
          <button
            id="btn-close-auth-modal"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-neutral-100 text-neutral-800 transition-colors"
          >
            <X size={18} />
          </button>

          <div className="text-center mb-8 mt-2">
            <span className="text-2xl font-semibold tracking-[0.2em] text-neutral-900 font-sans">
              KÄLLAN
            </span>
            <div className="text-[8px] tracking-[0.4em] text-neutral-500 uppercase font-mono mt-0.5">
              MENSWEAR ATELIER
            </div>
            <h2 className="text-sm font-serif font-medium text-neutral-800 mt-4 italic">
              {isSignUp ? "Create your atelier membership" : "Access your bespoke account"}
            </h2>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-sm font-mono text-center">
              {error}
            </div>
          )}

          {/* Email/Password login/registration form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                    First Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Ori"
                      className="w-full h-11 border border-[#ece7de] pl-10 pr-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                    />
                    <User size={15} className="absolute left-3.5 top-3.5 text-neutral-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-[9px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                    Last Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Uniqx"
                      className="w-full h-11 border border-[#ece7de] pl-10 pr-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                    />
                    <User size={15} className="absolute left-3.5 top-3.5 text-neutral-400" />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[9px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 border border-[#ece7de] pl-10 pr-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                />
                <Mail size={15} className="absolute left-3.5 top-3.5 text-neutral-400" />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 border border-[#ece7de] pl-10 pr-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                />
                <Lock size={15} className="absolute left-3.5 top-3.5 text-neutral-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold tracking-widest uppercase rounded-sm transition-colors flex items-center justify-center space-x-2 mt-6 disabled:opacity-80"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>AUTHORIZING...</span>
                </div>
              ) : (
                <>
                  <span>{isSignUp ? "CREATE MEMBERSHIP" : "SIGN IN"}</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-[#ece7de]"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#fdfbf7] px-2 text-[9px] font-mono tracking-widest text-neutral-400">
                OR CONTINUE WITH
              </span>
            </div>
          </div>

          {/* Google Sign-In Button - Secondary Option */}
          <button
            id="btn-google-signin"
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full h-11 border border-[#ece7de] hover:bg-neutral-50 text-neutral-800 text-xs font-bold tracking-widest uppercase rounded-sm transition-colors flex items-center justify-center space-x-2.5 disabled:opacity-80"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
            <span>GOOGLE ACCOUNT</span>
          </button>

          <div className="mt-8 pt-4 border-t border-[#ece7de] text-center">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs text-neutral-500 hover:text-neutral-950 transition-colors font-sans focus:outline-none"
            >
              {isSignUp ? (
                <>
                  Already a member? <strong className="text-neutral-900 underline">Sign In</strong>
                </>
              ) : (
                <>
                  Don't have an account? <strong className="text-neutral-900 underline">Create Membership</strong>
                </>
              )}
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center space-x-1 text-[9px] font-mono text-neutral-400 uppercase tracking-wider">
            <Sparkles size={10} className="text-amber-500" />
            <span>Källan Secure Auth System</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
