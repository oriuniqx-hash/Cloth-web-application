import { useState, useEffect, FormEvent } from "react";
import { X, Search, Calendar, Clock, Sparkles, User, Tag, ShieldCheck, Mail, Phone, FileText, ChevronDown, RefreshCw, Trash2, Edit, AlertCircle, Plus } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth, db } from "../lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { collection, doc, getDocs, setDoc, deleteDoc, updateDoc, query, orderBy } from "firebase/firestore";
import { Booking, Order } from "../types";

interface AdminPortalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshOrders?: () => void;
}

export default function AdminPortal({ isOpen, onClose, onRefreshOrders }: AdminPortalProps) {
  // --- Authentication States ---
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState("oriuniqx@gmail.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // --- Active Tab ---
  const [activeTab, setActiveTab] = useState<'bookings' | 'orders' | 'metrics'>('bookings');

  // --- Data States ---
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // --- Search & Filters ---
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingFilterStatus, setBookingFilterStatus] = useState<string>("All");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilterStatus, setOrderFilterStatus] = useState<string>("All");

  // --- Modals / Form States for Creating Booking ---
  const [isAddBookingOpen, setIsAddBookingOpen] = useState(false);
  const [newBookingClientName, setNewBookingClientName] = useState("");
  const [newBookingClientEmail, setNewBookingClientEmail] = useState("");
  const [newBookingClientPhone, setNewBookingClientPhone] = useState("");
  const [newBookingDate, setNewBookingDate] = useState("");
  const [newBookingTime, setNewBookingTime] = useState("10:00");
  const [newBookingType, setNewBookingType] = useState<Booking['type']>("Fitting");
  const [newBookingNotes, setNewBookingNotes] = useState("");
  const [addBookingError, setAddBookingError] = useState<string | null>(null);

  // --- Modals / Form States for Editing Booking ---
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editType, setEditType] = useState<Booking['type']>("Fitting");
  const [editStatus, setEditStatus] = useState<Booking['status']>("Pending");
  const [editNotes, setEditNotes] = useState("");

  // Check auth state on mount and when it changes
  useEffect(() => {
    const checkAdmin = () => {
      const user = auth.currentUser;
      if (user && user.email === "oriuniqx@gmail.com") {
        setIsAdminLoggedIn(true);
      } else {
        setIsAdminLoggedIn(false);
      }
    };
    checkAdmin();
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user && user.email === "oriuniqx@gmail.com") {
        setIsAdminLoggedIn(true);
      } else {
        setIsAdminLoggedIn(false);
      }
    });
    return () => unsubscribe();
  }, [isOpen]);

  // Fetch all data when logged in
  useEffect(() => {
    if (isAdminLoggedIn && isOpen) {
      fetchAdminData();
    }
  }, [isAdminLoggedIn, isOpen]);

  const fetchAdminData = async () => {
    setIsLoadingData(true);
    try {
      // 1. Fetch Bookings
      const bookingsRef = collection(db, "bookings");
      const bookingsSnapshot = await getDocs(bookingsRef);
      const fetchedBookings: Booking[] = [];
      bookingsSnapshot.forEach((docSnap) => {
        fetchedBookings.push({ id: docSnap.id, ...docSnap.data() } as Booking);
      });
      // Sort bookings chronologically
      fetchedBookings.sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());
      setBookings(fetchedBookings);

      // 2. Fetch Orders
      const ordersRef = collection(db, "orders");
      const ordersSnapshot = await getDocs(ordersRef);
      const fetchedOrders: Order[] = [];
      ordersSnapshot.forEach((docSnap) => {
        fetchedOrders.push({ id: docSnap.id, ...docSnap.data() } as Order);
      });
      // Sort orders by date descending
      fetchedOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setOrders(fetchedOrders);
    } catch (err) {
      console.error("Error fetching admin dashboard data:", err);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setLoginError("Please enter your admin credentials.");
      return;
    }
    setLoginError(null);
    setLoginLoading(true);
    try {
      // Log in with Firebase
      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      if (userCredential.user.email === "oriuniqx@gmail.com") {
        setIsAdminLoggedIn(true);
      } else {
        setLoginError("Access denied. The provided credentials do not have admin permissions.");
        auth.signOut();
      }
    } catch (err: any) {
      console.error("Admin login error:", err);
      let errMsg = "Invalid email or password.";
      if (err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        errMsg = "Incorrect password or administrator account not registered.";
      } else if (err.code === "auth/invalid-credential") {
        errMsg = "Incorrect password or administrator account invalid.";
      }
      setLoginError(errMsg);
    } finally {
      setLoginLoading(false);
    }
  };

  // --- Actions ---

  // 1. Create a booking from admin
  const handleCreateBooking = async (e: FormEvent) => {
    e.preventDefault();
    if (!newBookingClientName || !newBookingClientEmail || !newBookingDate || !newBookingTime) {
      setAddBookingError("Please fill out all required fields.");
      return;
    }
    setAddBookingError(null);
    const bookingId = "BKG-" + Math.floor(100000 + Math.random() * 900000);
    const newBooking: Booking = {
      id: bookingId,
      userId: "ADMIN-CREATED",
      userEmail: newBookingClientEmail.trim().toLowerCase(),
      userName: newBookingClientName.trim(),
      userPhone: newBookingClientPhone.trim() || "N/A",
      date: newBookingDate,
      time: newBookingTime,
      type: newBookingType,
      notes: newBookingNotes.trim(),
      status: "Confirmed", // Default is Confirmed when done via admin
      createdAt: new Date().toISOString()
    };

    try {
      setActionLoading("create-booking");
      await setDoc(doc(db, "bookings", bookingId), newBooking);
      // Update local state
      setBookings((prev) => {
        const updated = [...prev, newBooking];
        updated.sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());
        return updated;
      });
      // Reset form
      setIsAddBookingOpen(false);
      setNewBookingClientName("");
      setNewBookingClientEmail("");
      setNewBookingClientPhone("");
      setNewBookingDate("");
      setNewBookingTime("10:00");
      setNewBookingType("Fitting");
      setNewBookingNotes("");
    } catch (err) {
      console.error("Error creating booking:", err);
      setAddBookingError("Unable to write appointment to Firestore.");
    } finally {
      setActionLoading(null);
    }
  };

  // 2. Open Edit Dialog
  const handleOpenEdit = (booking: Booking) => {
    setEditingBooking(booking);
    setEditDate(booking.date);
    setEditTime(booking.time);
    setEditType(booking.type);
    setEditStatus(booking.status);
    setEditNotes(booking.notes || "");
  };

  // 3. Save Edited Booking
  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;

    const updatedBooking: Booking = {
      ...editingBooking,
      date: editDate,
      time: editTime,
      type: editType,
      status: editStatus,
      notes: editNotes.trim()
    };

    try {
      setActionLoading(`edit-${editingBooking.id}`);
      await updateDoc(doc(db, "bookings", editingBooking.id), {
        date: editDate,
        time: editTime,
        type: editType,
        status: editStatus,
        notes: editNotes.trim()
      });

      // Update state
      setBookings((prev) => {
        const filtered = prev.filter((b) => b.id !== editingBooking.id);
        const updated = [...filtered, updatedBooking];
        updated.sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());
        return updated;
      });

      setEditingBooking(null);
    } catch (err) {
      console.error("Error saving booking edit:", err);
    } finally {
      setActionLoading(null);
    }
  };

  // 4. Delete Booking
  const handleDeleteBooking = async (bookingId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this atelier booking?")) return;
    try {
      setActionLoading(`delete-${bookingId}`);
      await deleteDoc(doc(db, "bookings", bookingId));
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    } catch (err) {
      console.error("Error deleting booking:", err);
    } finally {
      setActionLoading(null);
    }
  };

  // 5. Update Order Status
  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      setActionLoading(`order-status-${orderId}`);
      await updateDoc(doc(db, "orders", orderId), {
        status: newStatus
      });

      // Update local state
      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.id === orderId) {
            return { ...ord, status: newStatus };
          }
          return ord;
        })
      );

      // Trigger e-commerce refresh if provided
      if (onRefreshOrders) {
        onRefreshOrders();
      }
    } catch (err) {
      console.error("Error updating order status:", err);
    } finally {
      setActionLoading(null);
    }
  };

  if (!isOpen) return null;

  // --- Filtering computations ---
  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.userName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.userEmail.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.id.toLowerCase().includes(bookingSearch.toLowerCase());
    const matchesStatus = bookingFilterStatus === "All" || b.status === bookingFilterStatus;
    return matchesSearch && matchesStatus;
  });

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.shippingAddress.city.toLowerCase().includes(orderSearch.toLowerCase()) ||
      (o.shippingAddress.street && o.shippingAddress.street.toLowerCase().includes(orderSearch.toLowerCase()));
    const matchesStatus = orderFilterStatus === "All" || o.status === orderFilterStatus;
    return matchesSearch && matchesStatus;
  });

  // --- Metrics computations ---
  const totalRevenue = orders
    .filter((o) => o.status !== "Returned")
    .reduce((sum, o) => sum + o.total, 0);
  const activeBookingsCount = bookings.filter((b) => b.status === "Confirmed" || b.status === "Pending").length;
  const pendingBookingsCount = bookings.filter((b) => b.status === "Pending").length;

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

        {/* Modal panel container */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ type: "spring", damping: 24, stiffness: 210 }}
          id="admin-portal-modal"
          className="relative bg-[#fdfbf7] w-full max-w-6xl rounded-sm border border-[#ece7de] shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col"
        >
          {/* Close button */}
          <button
            id="btn-close-admin-portal"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/85 hover:bg-white text-neutral-800 hover:text-black shadow-sm transition-all focus:outline-none"
          >
            <X size={18} />
          </button>

          {/* Header Panel */}
          <div className="bg-[#fbf9f4] border-b border-[#ece7de] px-6 py-5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ShieldCheck className="text-neutral-900 h-5 w-5" />
              <div>
                <h1 className="text-base font-serif font-semibold tracking-wide text-neutral-900 uppercase">
                  Atelier Control Center
                </h1>
                <p className="text-[10px] text-neutral-400 font-mono uppercase tracking-widest mt-0.5">
                  Secure Admin Administration Portal
                </p>
              </div>
            </div>
            {isAdminLoggedIn && (
              <button
                id="btn-refresh-admin-data"
                onClick={fetchAdminData}
                className="p-1.5 rounded-sm border border-neutral-200 text-neutral-600 hover:text-neutral-900 hover:bg-white transition-all flex items-center space-x-1 focus:outline-none"
                title="Refresh dashboard data"
              >
                <RefreshCw size={13} className={isLoadingData ? "animate-spin" : ""} />
                <span className="text-[9px] font-mono font-bold tracking-wider uppercase px-0.5">Sync</span>
              </button>
            )}
          </div>

          {!isAdminLoggedIn ? (
            /* --- ADMIN LOGIN SCREEN --- */
            <div className="flex-1 overflow-y-auto px-6 py-12 flex flex-col items-center justify-center max-w-md mx-auto w-full">
              <div className="text-center space-y-2 mb-8">
                <div className="h-12 w-12 rounded-full bg-neutral-900 text-white flex items-center justify-center mx-auto shadow-sm">
                  <ShieldCheck size={24} />
                </div>
                <h2 className="text-xl font-serif text-neutral-900">Administrator Sign In</h2>
                <p className="text-xs text-neutral-500 font-sans max-w-xs leading-relaxed">
                  Enter credentials to manage custom salon bookings, measurement schedules, and customer shipments.
                </p>
              </div>

              {loginError && (
                <div className="w-full mb-6 p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-sm font-mono flex items-start space-x-2.5">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="w-full space-y-4">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1.5">
                    Admin Email Address
                  </label>
                  <input
                    id="admin-login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full h-11 px-4 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 placeholder-neutral-300 focus:outline-none focus:border-neutral-900 font-sans transition-colors"
                    placeholder="admin@kallan.se"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1.5">
                    Master Password
                  </label>
                  <input
                    id="admin-login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full h-11 px-4 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 placeholder-neutral-300 focus:outline-none focus:border-neutral-900 font-sans transition-colors"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  id="btn-admin-submit-login"
                  type="submit"
                  disabled={loginLoading}
                  className="w-full h-11 bg-neutral-900 hover:bg-black text-[#fdfbf7] text-xs font-bold tracking-widest uppercase rounded-sm transition-colors flex items-center justify-center space-x-2 disabled:opacity-80 mt-2 shadow-sm"
                >
                  {loginLoading ? (
                    <RefreshCw className="animate-spin h-3.5 w-3.5" />
                  ) : (
                    <span>AUTHORIZE SESSION</span>
                  )}
                </button>
              </form>

              <div className="mt-8 text-center text-[9px] font-mono text-neutral-400 uppercase tracking-widest leading-relaxed">
                KÄLLAN Sartorial Systems • Stockholm Atelier
              </div>
            </div>
          ) : (
            /* --- ADMIN DASHBOARD --- */
            <div className="flex-1 flex flex-col overflow-hidden min-h-[450px]">
              
              {/* Stats Overview banner */}
              <div className="grid grid-cols-2 md:grid-cols-4 border-b border-[#ece7de] bg-[#fbf9f4]">
                <div className="p-4 border-r border-[#ece7de] text-center md:text-left">
                  <p className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase">Bespoke Bookings</p>
                  <p className="text-xl font-serif font-medium text-neutral-900 mt-1">{bookings.length}</p>
                </div>
                <div className="p-4 border-r border-[#ece7de] text-center md:text-left">
                  <p className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase">Confirmed / Active</p>
                  <p className="text-xl font-serif font-medium text-neutral-900 mt-1">{activeBookingsCount}</p>
                </div>
                <div className="p-4 border-r border-[#ece7de] text-center md:text-left">
                  <p className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase">Pending Review</p>
                  <p className="text-xl font-serif font-medium text-amber-800 mt-1">{pendingBookingsCount}</p>
                </div>
                <div className="p-4 text-center md:text-left">
                  <p className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase">Gross Sales</p>
                  <p className="text-xl font-serif font-medium text-neutral-900 mt-1">${totalRevenue.toFixed(2)}</p>
                </div>
              </div>

              {/* Navigation Tabs bar */}
              <div className="border-b border-[#ece7de] px-6 bg-white flex flex-col sm:flex-row items-center justify-between shrink-0">
                <div className="flex space-x-6 w-full sm:w-auto">
                  <button
                    id="admin-tab-bookings"
                    onClick={() => setActiveTab('bookings')}
                    className={`py-4 text-xs font-bold tracking-widest uppercase relative transition-colors ${
                      activeTab === 'bookings' ? 'text-neutral-900 font-semibold' : 'text-neutral-400 hover:text-neutral-950'
                    }`}
                  >
                    Atelier Bookings
                    {activeTab === 'bookings' && (
                      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-neutral-900" />
                    )}
                  </button>
                  <button
                    id="admin-tab-orders"
                    onClick={() => setActiveTab('orders')}
                    className={`py-4 text-xs font-bold tracking-widest uppercase relative transition-colors ${
                      activeTab === 'orders' ? 'text-neutral-900 font-semibold' : 'text-neutral-400 hover:text-neutral-950'
                    }`}
                  >
                    Product Orders
                    {activeTab === 'orders' && (
                      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-neutral-900" />
                    )}
                  </button>
                </div>

                <div className="py-2.5 sm:py-0 w-full sm:w-auto flex justify-end">
                  {activeTab === 'bookings' && (
                    <button
                      id="btn-admin-add-booking"
                      onClick={() => setIsAddBookingOpen(true)}
                      className="px-3 py-1.5 bg-neutral-900 hover:bg-black text-white text-[10px] tracking-widest font-bold uppercase rounded-sm transition-colors flex items-center space-x-1.5 focus:outline-none"
                    >
                      <Plus size={13} />
                      <span>Book Fitting</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Main Tab Content */}
              <div className="flex-1 overflow-y-auto p-6 bg-white">
                
                {/* 1. BOOKINGS MANAGEMENT TAB */}
                {activeTab === 'bookings' && (
                  <div className="space-y-6">
                    {/* Filter / Search header */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
                        <input
                          id="input-search-bookings"
                          type="text"
                          value={bookingSearch}
                          onChange={(e) => setBookingSearch(e.target.value)}
                          className="w-full h-10 pl-10 pr-4 border border-[#ece7de] rounded-sm text-xs focus:outline-none focus:border-neutral-900 bg-white"
                          placeholder="Search bookings by client name, email, booking reference..."
                        />
                      </div>
                      <div className="flex items-center space-x-2 font-mono">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Status:</span>
                        <div className="flex border border-[#ece7de] rounded-sm overflow-hidden bg-white">
                          {["All", "Pending", "Confirmed", "Completed", "Cancelled"].map((status) => (
                            <button
                              key={status}
                              id={`btn-filter-booking-${status}`}
                              onClick={() => setBookingFilterStatus(status)}
                              className={`px-3 py-2 text-[9px] font-bold tracking-wider uppercase transition-colors ${
                                bookingFilterStatus === status
                                  ? 'bg-neutral-900 text-white'
                                  : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900'
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bookings Table / Cards */}
                    {isLoadingData ? (
                      <div className="text-center py-16">
                        <RefreshCw className="animate-spin text-neutral-300 mx-auto mb-3" size={24} />
                        <p className="text-[10px] text-neutral-400 font-mono uppercase tracking-widest">Hydrating Atelier Agenda...</p>
                      </div>
                    ) : filteredBookings.length === 0 ? (
                      <div className="text-center py-16 border border-dashed border-neutral-200 rounded-sm">
                        <Calendar className="text-neutral-200 mx-auto mb-3" size={32} />
                        <p className="text-xs text-neutral-500 font-mono">NO SALON APPOINTMENTS FOUND</p>
                      </div>
                    ) : (
                      <div className="border border-[#ece7de] rounded-sm overflow-hidden bg-[#fdfbf7]/50">
                        <div className="hidden md:grid grid-cols-12 gap-2 px-4 py-3 bg-[#fbf9f4] border-b border-[#ece7de] text-[9px] font-mono uppercase tracking-widest text-neutral-400 font-bold">
                          <div className="col-span-2">REF ID</div>
                          <div className="col-span-3">CLIENT INFO</div>
                          <div className="col-span-2">DATE & TIME</div>
                          <div className="col-span-2">APPOINTMENT TYPE</div>
                          <div className="col-span-1.5 text-center">STATUS</div>
                          <div className="col-span-1.5 text-right">ACTIONS</div>
                        </div>

                        <div className="divide-y divide-[#ece7de]">
                          {filteredBookings.map((b) => (
                            <div key={b.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-4 bg-white hover:bg-neutral-50/50 transition-colors">
                              {/* Reference */}
                              <div className="col-span-2 flex items-center md:block justify-between border-b md:border-b-0 pb-1.5 md:pb-0 mb-1.5 md:mb-0 border-[#ece7de]">
                                <span className="md:hidden text-[9px] font-mono tracking-widest text-neutral-400 uppercase">REF:</span>
                                <span className="font-mono text-[10px] text-neutral-500 font-bold">{b.id}</span>
                              </div>

                              {/* Client Info */}
                              <div className="col-span-3 space-y-1">
                                <div className="text-xs font-bold text-neutral-900">{b.userName}</div>
                                <div className="flex items-center space-x-1.5 text-[10px] text-neutral-500 font-mono">
                                  <Mail size={10} className="shrink-0" />
                                  <span className="truncate max-w-[180px]">{b.userEmail}</span>
                                </div>
                                {b.userPhone && b.userPhone !== "N/A" && (
                                  <div className="flex items-center space-x-1.5 text-[10px] text-neutral-500 font-mono">
                                    <Phone size={10} className="shrink-0" />
                                    <span>{b.userPhone}</span>
                                  </div>
                                )}
                              </div>

                              {/* Date / Time */}
                              <div className="col-span-2 space-y-1">
                                <div className="flex items-center space-x-1.5 text-xs text-neutral-800">
                                  <Calendar size={12} className="text-neutral-400 shrink-0" />
                                  <span className="font-semibold">{b.date}</span>
                                </div>
                                <div className="flex items-center space-x-1.5 text-[11px] text-neutral-500 font-mono">
                                  <Clock size={11} className="text-neutral-400 shrink-0" />
                                  <span>{b.time}</span>
                                </div>
                              </div>

                              {/* Appointment Type */}
                              <div className="col-span-2">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-sm bg-neutral-100 text-neutral-800 text-[9px] font-mono uppercase tracking-widest border border-neutral-200">
                                  {b.type}
                                </span>
                                {b.notes && (
                                  <p className="text-[10px] text-neutral-400 italic mt-1 max-w-[150px] truncate" title={b.notes}>
                                    "{b.notes}"
                                  </p>
                                )}
                              </div>

                              {/* Status Badge */}
                              <div className="col-span-1.5 flex justify-between md:justify-center items-center">
                                <span className="md:hidden text-[9px] font-mono tracking-widest text-neutral-400 uppercase">STATUS:</span>
                                <span className={`px-2 py-0.5 rounded-sm text-[9px] font-mono uppercase tracking-wider font-bold ${
                                  b.status === 'Confirmed' ? 'bg-green-50 text-green-700 border border-green-100' :
                                  b.status === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                                  b.status === 'Completed' ? 'bg-neutral-900 text-white' :
                                  b.status === 'Rescheduled' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                  'bg-red-50 text-red-700 border border-red-100'
                                }`}>
                                  {b.status}
                                </span>
                              </div>

                              {/* Action buttons */}
                              <div className="col-span-1.5 text-right flex justify-end items-center space-x-2 mt-3 md:mt-0 pt-2.5 md:pt-0 border-t md:border-t-0 border-[#ece7de]">
                                <button
                                  id={`btn-edit-booking-${b.id}`}
                                  onClick={() => handleOpenEdit(b)}
                                  className="p-1 text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 rounded-sm transition-colors"
                                  title="Edit Booking"
                                >
                                  <Edit size={14} />
                                </button>
                                <button
                                  id={`btn-delete-booking-${b.id}`}
                                  onClick={() => handleDeleteBooking(b.id)}
                                  disabled={actionLoading === `delete-${b.id}`}
                                  className="p-1 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-sm transition-colors disabled:opacity-50"
                                  title="Delete Booking"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. ORDERS MANAGEMENT TAB */}
                {activeTab === 'orders' && (
                  <div className="space-y-6">
                    {/* Search / Filter bar */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
                        <input
                          id="input-search-orders"
                          type="text"
                          value={orderSearch}
                          onChange={(e) => setOrderSearch(e.target.value)}
                          className="w-full h-10 pl-10 pr-4 border border-[#ece7de] rounded-sm text-xs focus:outline-none focus:border-neutral-900 bg-white"
                          placeholder="Search orders by order reference, city, shipping address..."
                        />
                      </div>
                      <div className="flex items-center space-x-2 font-mono">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Status:</span>
                        <div className="flex border border-[#ece7de] rounded-sm overflow-hidden bg-white">
                          {["All", "Processing", "Shipped", "Delivered", "Returned"].map((status) => (
                            <button
                              key={status}
                              id={`btn-filter-order-${status}`}
                              onClick={() => setOrderFilterStatus(status)}
                              className={`px-3 py-2 text-[9px] font-bold tracking-wider uppercase transition-colors ${
                                orderFilterStatus === status
                                  ? 'bg-neutral-900 text-white'
                                  : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900'
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Orders listing */}
                    {isLoadingData ? (
                      <div className="text-center py-16">
                        <RefreshCw className="animate-spin text-neutral-300 mx-auto mb-3" size={24} />
                        <p className="text-[10px] text-neutral-400 font-mono uppercase tracking-widest">Fetching Orders Register...</p>
                      </div>
                    ) : filteredOrders.length === 0 ? (
                      <div className="text-center py-16 border border-dashed border-neutral-200 rounded-sm">
                        <FileText className="text-neutral-200 mx-auto mb-3" size={32} />
                        <p className="text-xs text-neutral-500 font-mono">NO SHOPPING ORDERS PLACED</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredOrders.map((o) => (
                          <div key={o.id} className="border border-[#ece7de] rounded-sm bg-white p-5 space-y-4 shadow-sm hover:border-neutral-300 transition-colors">
                            {/* Order Header info */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#ece7de] pb-3 text-neutral-800">
                              <div className="space-y-1">
                                <div className="flex items-center space-x-2">
                                  <span className="font-mono text-xs font-bold uppercase text-neutral-900">{o.id}</span>
                                  <span className="text-[10px] text-neutral-400 font-mono">({o.date})</span>
                                </div>
                                <div className="text-[11px] text-neutral-500 flex items-center space-x-1 font-mono">
                                  <span>Client ID:</span>
                                  <span className="text-neutral-700 font-semibold truncate max-w-[200px]" title={(o as any).userId}>{(o as any).userId || "Anonymous"}</span>
                                </div>
                              </div>

                              <div className="flex items-center space-x-3 mt-3 md:mt-0">
                                <div className="text-right">
                                  <span className="text-[10px] font-mono uppercase text-neutral-400">Total Charged:</span>
                                  <div className="text-xs font-bold text-neutral-900">${o.total.toFixed(2)}</div>
                                </div>
                                <div className="relative">
                                  <span className={`px-2.5 py-1 rounded-sm text-[9px] font-mono uppercase tracking-wider font-bold inline-flex items-center space-x-1 bg-neutral-100 ${
                                    o.status === 'Delivered' ? 'bg-green-50 text-green-700 border border-green-100' :
                                    o.status === 'Shipped' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                    o.status === 'Processing' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                                    'bg-red-50 text-red-700 border border-red-100'
                                  }`}>
                                    <span>{o.status}</span>
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Order Details & Address */}
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 text-neutral-800">
                              
                              {/* Left: Items list */}
                              <div className="col-span-1 md:col-span-6 space-y-2">
                                <span className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase font-bold">Ordered Outlines</span>
                                <div className="space-y-2 bg-[#fdfbf7]/60 p-2.5 border border-[#ece7de] rounded-sm divide-y divide-[#ece7de]">
                                  {o.items.map((it, idx) => (
                                    <div key={idx} className="flex items-center justify-between text-xs py-1.5 first:pt-0 last:pb-0">
                                      <div className="flex items-center space-x-2.5">
                                        <div className="h-8 w-8 bg-neutral-100 rounded-sm overflow-hidden flex-shrink-0 border border-neutral-200">
                                          <img src={it.product.image} alt={it.product.name} className="h-full w-full object-cover" />
                                        </div>
                                        <div>
                                          <span className="font-semibold text-neutral-900">{it.product.name}</span>
                                          <span className="text-[10px] text-neutral-400 block font-mono">Size {it.selectedSize} • Qty {it.quantity}</span>
                                        </div>
                                      </div>
                                      <span className="font-mono text-[11px] text-neutral-600">${(it.product.price * it.quantity).toFixed(2)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Center: Shipping Info */}
                              <div className="col-span-1 md:col-span-3 space-y-1">
                                <span className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase font-bold block mb-1">Shipping Destination</span>
                                <div className="text-[11px] leading-relaxed font-sans text-neutral-600">
                                  <p className="font-bold text-neutral-800">{o.shippingAddress.street}</p>
                                  <p>{o.shippingAddress.city}, {o.shippingAddress.postalCode}</p>
                                  <p>{o.shippingAddress.country}</p>
                                </div>
                              </div>

                              {/* Right: Set Dispatch Status actions */}
                              <div className="col-span-1 md:col-span-3 space-y-1 bg-[#fbf9f4] p-3 border border-[#ece7de] rounded-sm">
                                <span className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase font-bold block mb-1.5">Dispatch Logistics</span>
                                <label className="block text-[9px] font-mono text-neutral-400 uppercase tracking-widest mb-1 font-semibold">Change Dispatch Status</label>
                                <select
                                  id={`select-status-order-${o.id}`}
                                  value={o.status}
                                  onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as Order['status'])}
                                  disabled={actionLoading === `order-status-${o.id}`}
                                  className="w-full text-xs h-8 px-2 border border-[#ece7de] bg-white rounded-sm focus:outline-none focus:border-neutral-900 uppercase font-mono tracking-widest"
                                >
                                  <option value="Processing">Processing</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Returned">Returned</option>
                                </select>
                                {actionLoading === `order-status-${o.id}` && (
                                  <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest animate-pulse mt-1 block">Updating courier...</span>
                                )}
                              </div>

                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* --- SUB-MODAL 1: ADD BOOKING FORM --- */}
      <AnimatePresence>
        {isAddBookingOpen && (
          <div className="fixed inset-0 z-[60] overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddBookingOpen(false)}
              className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-[#fdfbf7] w-full max-w-lg rounded-sm border border-[#ece7de] shadow-2xl overflow-hidden z-10 p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#ece7de] pb-3">
                <h3 className="text-base font-serif font-semibold tracking-wide text-neutral-900 uppercase flex items-center space-x-2">
                  <Calendar size={16} />
                  <span>Schedule Bespoke Fitting</span>
                </h3>
                <button
                  id="btn-close-add-booking-modal"
                  onClick={() => setIsAddBookingOpen(false)}
                  className="p-1 rounded-full text-neutral-500 hover:text-black"
                >
                  <X size={16} />
                </button>
              </div>

              {addBookingError && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-sm font-mono text-center">
                  {addBookingError}
                </div>
              )}

              <form onSubmit={handleCreateBooking} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                      Client Name *
                    </label>
                    <input
                      id="booking-add-name"
                      type="text"
                      required
                      value={newBookingClientName}
                      onChange={(e) => setNewBookingClientName(e.target.value)}
                      className="w-full h-10 px-3 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 focus:outline-none focus:border-neutral-900"
                      placeholder="e.g. Ori Uniqx"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                      Client Email Address *
                    </label>
                    <input
                      id="booking-add-email"
                      type="email"
                      required
                      value={newBookingClientEmail}
                      onChange={(e) => setNewBookingClientEmail(e.target.value)}
                      className="w-full h-10 px-3 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 focus:outline-none focus:border-neutral-900"
                      placeholder="oriuniqx@gmail.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                      Phone Number (Optional)
                    </label>
                    <input
                      id="booking-add-phone"
                      type="tel"
                      value={newBookingClientPhone}
                      onChange={(e) => setNewBookingClientPhone(e.target.value)}
                      className="w-full h-10 px-3 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 focus:outline-none focus:border-neutral-900"
                      placeholder="+46 8 123 456"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                      Atelier Request Type
                    </label>
                    <select
                      id="booking-add-type"
                      value={newBookingType}
                      onChange={(e) => setNewBookingType(e.target.value as Booking['type'])}
                      className="w-full h-10 px-2 border border-[#ece7de] bg-white rounded-sm text-xs focus:outline-none focus:border-neutral-900 uppercase font-mono tracking-wider"
                    >
                      <option value="Fitting">Bespoke Fit Appointment</option>
                      <option value="Measurement">Sartorial Measurements</option>
                      <option value="Sartorial Consultation">Private Consultation</option>
                      <option value="Fabric Selection">Fabric Selection Selection</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                      Desired Date *
                    </label>
                    <input
                      id="booking-add-date"
                      type="date"
                      required
                      value={newBookingDate}
                      onChange={(e) => setNewBookingDate(e.target.value)}
                      className="w-full h-10 px-3 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                      Appointment Hour *
                    </label>
                    <select
                      id="booking-add-time"
                      value={newBookingTime}
                      onChange={(e) => setNewBookingTime(e.target.value)}
                      className="w-full h-10 px-2 border border-[#ece7de] bg-white rounded-sm text-xs focus:outline-none focus:border-neutral-900 font-mono"
                    >
                      {["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                    Special Tailoring Notes (Optional)
                  </label>
                  <textarea
                    id="booking-add-notes"
                    rows={3}
                    value={newBookingNotes}
                    onChange={(e) => setNewBookingNotes(e.target.value)}
                    className="w-full p-3 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 focus:outline-none focus:border-neutral-900 resize-none"
                    placeholder="Provide bespoke suit requirements, material preferences, size specifications..."
                  />
                </div>

                <div className="pt-3 flex space-x-3 justify-end">
                  <button
                    id="btn-cancel-add-booking"
                    type="button"
                    onClick={() => setIsAddBookingOpen(false)}
                    className="h-10 px-5 border border-[#ece7de] text-neutral-600 text-[10px] tracking-widest font-bold uppercase rounded-sm hover:bg-neutral-50"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-submit-add-booking"
                    type="submit"
                    disabled={actionLoading === "create-booking"}
                    className="h-10 px-6 bg-neutral-900 hover:bg-black text-[#fdfbf7] text-[10px] tracking-widest font-bold uppercase rounded-sm transition-colors flex items-center space-x-1.5 disabled:opacity-80"
                  >
                    {actionLoading === "create-booking" ? (
                      <RefreshCw className="animate-spin h-3.5 w-3.5" />
                    ) : (
                      <span>Schedule Meeting</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- SUB-MODAL 2: EDIT BOOKING FORM --- */}
      <AnimatePresence>
        {editingBooking && (
          <div className="fixed inset-0 z-[60] overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingBooking(null)}
              className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-[#fdfbf7] w-full max-w-lg rounded-sm border border-[#ece7de] shadow-2xl overflow-hidden z-10 p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#ece7de] pb-3">
                <h3 className="text-base font-serif font-semibold tracking-wide text-neutral-900 uppercase flex items-center space-x-2">
                  <Edit size={16} />
                  <span>Modify Atelier Booking</span>
                </h3>
                <button
                  id="btn-close-edit-booking-modal"
                  onClick={() => setEditingBooking(null)}
                  className="p-1 rounded-full text-neutral-500 hover:text-black"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="bg-[#fbf9f4] p-3 border border-[#ece7de] rounded-sm space-y-1 text-neutral-700">
                <div className="text-xs font-bold">{editingBooking.userName}</div>
                <div className="text-[10px] font-mono text-neutral-500 flex items-center space-x-1">
                  <span>Reference:</span>
                  <span className="font-semibold text-neutral-800">{editingBooking.id}</span>
                </div>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                      Appointment Date
                    </label>
                    <input
                      id="booking-edit-date"
                      type="date"
                      required
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="w-full h-10 px-3 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                      Appointment Hour
                    </label>
                    <select
                      id="booking-edit-time"
                      value={editTime}
                      onChange={(e) => setEditTime(e.target.value)}
                      className="w-full h-10 px-2 border border-[#ece7de] bg-white rounded-sm text-xs focus:outline-none focus:border-neutral-900 font-mono"
                    >
                      {["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                      Atelier Request Type
                    </label>
                    <select
                      id="booking-edit-type"
                      value={editType}
                      onChange={(e) => setEditType(e.target.value as Booking['type'])}
                      className="w-full h-10 px-2 border border-[#ece7de] bg-white rounded-sm text-xs focus:outline-none focus:border-neutral-900 uppercase font-mono tracking-wider"
                    >
                      <option value="Fitting">Bespoke Fit Appointment</option>
                      <option value="Measurement">Sartorial Measurements</option>
                      <option value="Sartorial Consultation">Private Consultation</option>
                      <option value="Fabric Selection">Fabric Selection Selection</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                      Bespoke Status
                    </label>
                    <select
                      id="booking-edit-status"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as Booking['status'])}
                      className="w-full h-10 px-2 border border-[#ece7de] bg-white rounded-sm text-xs focus:outline-none focus:border-neutral-900 uppercase font-mono tracking-wider font-bold"
                    >
                      <option value="Pending">Pending Review</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Rescheduled">Rescheduled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-mono tracking-widest uppercase text-neutral-400 font-bold mb-1">
                    Special Tailoring Notes (Optional)
                  </label>
                  <textarea
                    id="booking-edit-notes"
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full p-3 border border-[#ece7de] rounded-sm bg-white text-xs text-neutral-800 focus:outline-none focus:border-neutral-900 resize-none"
                    placeholder="Provide bespoke suit requirements, size changes..."
                  />
                </div>

                <div className="pt-3 flex space-x-3 justify-end">
                  <button
                    id="btn-cancel-edit-booking"
                    type="button"
                    onClick={() => setEditingBooking(null)}
                    className="h-10 px-5 border border-[#ece7de] text-neutral-600 text-[10px] tracking-widest font-bold uppercase rounded-sm hover:bg-neutral-50"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-submit-edit-booking"
                    type="submit"
                    disabled={actionLoading === `edit-${editingBooking.id}`}
                    className="h-10 px-6 bg-neutral-900 hover:bg-black text-[#fdfbf7] text-[10px] tracking-widest font-bold uppercase rounded-sm transition-colors flex items-center space-x-1.5 disabled:opacity-80"
                  >
                    {actionLoading === `edit-${editingBooking.id}` ? (
                      <RefreshCw className="animate-spin h-3.5 w-3.5" />
                    ) : (
                      <span>Save Changes</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AnimatePresence>
  );
}
