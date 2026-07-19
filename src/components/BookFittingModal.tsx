import { useState, useEffect, FormEvent } from "react";
import { X, Calendar, Clock, Check, Sparkles, AlertCircle, Phone, ArrowRight, ClipboardList } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth, db } from "../lib/firebase";
import { setDoc, doc } from "firebase/firestore";
import { Booking, UserProfile } from "../types";

interface BookFittingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onOpenAuth: () => void;
  onBookingCreated?: () => void;
}

export default function BookFittingModal({ isOpen, onClose, userProfile, onOpenAuth, onBookingCreated }: BookFittingModalProps) {
  const [phone, setPhone] = useState(userProfile.phone || "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [type, setType] = useState<Booking['type']>("Fitting");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLoggedIn = !!auth.currentUser;

  // Sync phone from profile if it updates
  useEffect(() => {
    if (userProfile.phone) {
      setPhone(userProfile.phone);
    }
  }, [userProfile]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setError("Please sign in to schedule an appointment.");
      return;
    }
    if (!date || !time) {
      setError("Please select a date and time slot.");
      return;
    }

    setLoading(true);
    setError(null);

    const bookingId = "BKG-" + Math.floor(100000 + Math.random() * 900000);
    const currentUser = auth.currentUser;

    const newBooking: Booking = {
      id: bookingId,
      userId: currentUser?.uid || "anonymous",
      userEmail: currentUser?.email || "N/A",
      userName: `${userProfile.firstName} ${userProfile.lastName}`.trim() || "Valued Client",
      userPhone: phone.trim() || "N/A",
      date,
      time,
      type,
      notes: notes.trim(),
      status: "Pending",
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "bookings", bookingId), newBooking);
      setSuccess(true);
      if (onBookingCreated) {
        onBookingCreated();
      }
      // Reset form states
      setDate("");
      setNotes("");
    } catch (err: any) {
      console.error("Error creating fitting booking:", err);
      setError("Unable to schedule appointment. Please try again.");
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

        {/* Modal Container */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ type: "spring", damping: 24, stiffness: 210 }}
          id="book-fitting-modal"
          className="relative bg-[#fdfbf7] w-full max-w-xl rounded-sm border border-[#ece7de] shadow-2xl overflow-hidden z-10 p-6 sm:p-8"
        >
          {/* Close Button */}
          <button
            id="btn-close-book-fitting"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 hover:bg-white text-neutral-800 hover:text-black shadow-sm transition-all focus:outline-none"
          >
            <X size={18} />
          </button>

          {!success ? (
            <div className="space-y-6">
              {/* Header */}
              <div className="text-center space-y-1">
                <span className="text-[9px] font-mono tracking-[0.25em] text-neutral-400 uppercase font-bold">
                  Sartorial Experience
                </span>
                <h2 className="text-xl sm:text-2xl font-serif text-neutral-900 font-medium">
                  Schedule Atelier Appointment
                </h2>
                <p className="text-xs text-neutral-500 font-sans max-w-md mx-auto leading-relaxed">
                  Book a private session at our Stockholm studio for personal fittings, detailed measurements, or fabric selection.
                </p>
              </div>

              {!isLoggedIn ? (
                /* --- UNAUTHENTICATED STATE --- */
                <div className="p-8 border border-dashed border-neutral-200 rounded-sm bg-neutral-50/50 text-center space-y-4">
                  <ClipboardList className="text-neutral-300 mx-auto" size={32} />
                  <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                    You must have an active e-commerce membership to schedule custom tailoring sessions. Registered accounts can track booking statuses online.
                  </p>
                  <button
                    id="btn-booking-trigger-signin"
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="h-10 px-6 bg-neutral-900 hover:bg-black text-[#fdfbf7] text-[10px] font-bold tracking-widest uppercase rounded-sm transition-colors shadow-sm inline-flex items-center space-x-1.5"
                  >
                    <span>Sign In or Register</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              ) : (
                /* --- FORM --- */
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-sm font-mono flex items-start space-x-2">
                      <AlertCircle size={15} className="mt-0.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Client Info Banner */}
                  <div className="p-3 bg-[#fbf9f4] border border-[#ece7de] rounded-sm text-xs flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-semibold block">Client name</span>
                      <span className="font-bold text-neutral-800">
                        {userProfile.firstName} {userProfile.lastName || "Registered Client"}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-semibold block">Account</span>
                      <span className="text-neutral-500 font-mono truncate max-w-[150px] inline-block">{auth.currentUser?.email}</span>
                    </div>
                  </div>

                  {/* Phone & Service Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        id="booking-client-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full h-11 px-4 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 focus:outline-none focus:border-neutral-900 transition-colors"
                        placeholder="+46 8 123 4567"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1.5">
                        Session Type *
                      </label>
                      <select
                        id="booking-client-type"
                        value={type}
                        onChange={(e) => setType(e.target.value as Booking['type'])}
                        className="w-full h-11 px-3 border border-[#ece7de] bg-white rounded-sm text-xs focus:outline-none focus:border-neutral-900 font-mono uppercase tracking-wider"
                      >
                        <option value="Fitting">Suit / Outerwear Fitting</option>
                        <option value="Measurement">Sartorial Measurements</option>
                        <option value="Sartorial Consultation">Style Consultation</option>
                        <option value="Fabric Selection">Fabric Selection Selection</option>
                      </select>
                    </div>
                  </div>

                  {/* Date & Time Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1.5">
                        Preferred Date *
                      </label>
                      <input
                        id="booking-client-date"
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full h-11 px-4 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 focus:outline-none focus:border-neutral-900 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1.5">
                        Preferred Time Slot *
                      </label>
                      <select
                        id="booking-client-time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="w-full h-11 px-3 border border-[#ece7de] bg-white rounded-sm text-xs focus:outline-none focus:border-neutral-900 font-mono"
                      >
                        {["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"].map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Special Tailoring Notes */}
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1.5">
                      Special Tailoring / Fabric Notes (Optional)
                    </label>
                    <textarea
                      id="booking-client-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full p-4 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 placeholder-neutral-300 focus:outline-none focus:border-neutral-900 resize-none font-sans transition-colors"
                      placeholder="e.g. Bespoke wool suit requirements, height, preferred collar styles..."
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    id="btn-booking-client-submit"
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 bg-neutral-900 hover:bg-black text-[#fdfbf7] text-xs font-bold tracking-widest uppercase rounded-sm transition-colors flex items-center justify-center space-x-2.5 disabled:opacity-80 shadow-sm pt-0.5"
                  >
                    {loading ? (
                      <span className="h-4 w-4 border-2 border-[#fdfbf7] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>REQUEST ATELIER BOOKING</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          ) : (
            /* --- SUCCESS CONFIRMATION STATE --- */
            <div className="py-12 px-4 text-center space-y-6">
              <div className="h-16 w-16 rounded-full bg-neutral-900 text-white flex items-center justify-center mx-auto shadow-md">
                <Check size={32} />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl font-serif text-neutral-900">Appointment Requested</h3>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto leading-relaxed">
                  Your private atelier booking request has been submitted to KÄLLAN. Our tailoring staff will review the agenda and email you confirmation shortly.
                </p>
              </div>

              <div className="h-[1px] w-12 bg-[#ece7de] mx-auto" />

              <div className="flex flex-col items-center space-y-3">
                <button
                  id="btn-booking-success-close"
                  onClick={() => {
                    setSuccess(false);
                    onClose();
                  }}
                  className="px-6 py-2 border border-neutral-900 text-neutral-900 text-[10px] tracking-widest font-bold uppercase rounded-sm hover:bg-neutral-900 hover:text-[#fdfbf7] transition-all focus:outline-none"
                >
                  Return to Atelier
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
