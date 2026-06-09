'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  Shield, 
  Check, 
  Calendar, 
  Clock, 
  ArrowRight, 
  Phone, 
  Mail, 
  MapPin, 
  Menu, 
  X, 
  Star, 
  FileText, 
  Wrench, 
  ChevronRight, 
  Calculator, 
  MessageSquare, 
  ExternalLink,
  ThumbsUp,
  Award,
  HardHat,
  Info,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Interfaces
interface Booking {
  id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  area: string;
  sqft: number;
  date: string;
  slot: string;
  status: 'Pending Assignment' | 'Specialist Assigned' | 'Completed';
  createdAt: string;
}

interface Review {
  id: string;
  name: string;
  role: string;
  stars: number;
  text: string;
  initials: string;
  isCustom?: boolean;
}

const BANGALORE_AREAS = [
  'Indiranagar',
  'Whitefield',
  'Koramangala',
  'Jayanagar',
  'Peenya',
  'HSR Layout',
  'MG Road',
  'Malleshwaram',
  'Sarjapur Road',
  'Yelahanka',
  'Bannerghatta Road',
  'Outer Ring Road'
];

export default function OneStopSolutionPage() {
  // Navigation states
  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Modals
  const [inspectionModalOpen, setInspectionModalOpen] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedServiceDetail, setSelectedServiceDetail] = useState<string | null>(null);

  // Quote Calculator States
  const [calcService, setCalcService] = useState('Terrace Coating');
  const [calcSqft, setCalcSqft] = useState(1200);
  const [calcSeverity, setCalcSeverity] = useState('Dampness/Moisture'); // 'Minor Cracks', 'Dampness/Moisture', 'Severe Leakage'
  
  // WhatsApp Chat Bubble State
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'bot' | 'user'; text: string; time: string }>>([
    { 
      sender: 'bot', 
      text: "Namaskara! Welcome to One Stop Solution Bangalore. How can we help protect your property today?", 
      time: 'Just now' 
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Leads & Bookings
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    service: 'Terrace Coating',
    area: 'Indiranagar',
    sqft: 1000,
    date: '',
    slot: 'Morning (9 AM - 12 PM)',
    message: ''
  });
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [activeQueryID, setActiveQueryID] = useState('');

  // Review states
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: 'rev-1',
      name: 'Rajesh Kumar',
      role: 'Indiranagar Resident',
      stars: 5,
      text: '"Extremely professional team. They fixed a persistent leakage in our apartment that three other companies couldn\'t solve. Their thermal imaging detection was impressive."',
      initials: 'RK'
    },
    {
      id: 'rev-2',
      name: 'Sunita Menon',
      role: 'Facility Manager, Peenya',
      stars: 5,
      text: '"One Stop Solution handled our factory waterproofing project with great efficiency. Minimal downtime and top-tier materials. Highly recommended for commercial work."',
      initials: 'SM'
    },
    {
      id: 'rev-3',
      name: 'Anil Bhardwaj',
      role: 'Whitefield Homeowner',
      stars: 5,
      text: '"Transparent pricing and punctual staff. The finish on our terrace waterproofing is so smooth that it actually looks like part of the original design."',
      initials: 'AB'
    }
  ]);

  const [newReview, setNewReview] = useState({
    name: '',
    role: '',
    stars: 5,
    text: ''
  });
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Monitor scrolling to style header and highlight navigation
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);

      const sections = ['home', 'about', 'services', 'reviews'];
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120 && rect.bottom >= 120) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Load custom bookings on mount
  useEffect(() => {
    const saved = localStorage.getItem('onestop_bookings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTimeout(() => {
          setBookings(parsed);
        }, 0);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Sync form booking changes to state and persist
  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const generatedId = `OSS-${Math.floor(1000 + Math.random() * 9000)}`;
    setActiveQueryID(generatedId);
    
    const newBooking: Booking = {
      id: `book-${Date.now()}`,
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      service: formData.service,
      area: formData.area,
      sqft: Number(formData.sqft),
      date: formData.date || new Date(Date.now() + 86400000).toISOString().split('T')[0],
      slot: formData.slot,
      status: 'Specialist Assigned',
      createdAt: new Date().toLocaleDateString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    const updated = [newBooking, ...bookings];
    setBookings(updated);
    localStorage.setItem('onestop_bookings', JSON.stringify(updated));
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setInspectionModalOpen(false);
      setQuoteModalOpen(false);
      // Reset form save contact
      setFormData(prev => ({
        ...prev,
        date: '',
        message: ''
      }));
    }, 3500);
  };

  // Sync custom reviews to state and persist
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.name || !newReview.text) return;
    const initials = newReview.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const submission: Review = {
      id: `rev-${Date.now()}`,
      name: newReview.name,
      role: newReview.role || 'Verified Customer',
      stars: newReview.stars,
      text: `"${newReview.text}"`,
      initials: initials || 'VC',
      isCustom: true
    };

    const updated = [submission, ...reviews];
    setReviews(updated);
    setReviewSuccess(true);
    setNewReview({ name: '', role: '', stars: 5, text: '' });
    setTimeout(() => setReviewSuccess(false), 3000);
  };

  // Calculated estimates based on Bangalore market averages
  const calculateEstimate = () => {
    let ratePerSqft = 35; // default
    if (calcService === 'Terrace Coating') ratePerSqft = 45;
    if (calcService === 'Bathroom Sealing') ratePerSqft = 65;
    if (calcService === 'Water Tank Lining') ratePerSqft = 55;
    if (calcService === 'Structural Repair') ratePerSqft = 80;

    let multiplier = 1.0;
    if (calcSeverity === 'Minor Cracks') multiplier = 0.85;
    if (calcSeverity === 'Severe Leakage') multiplier = 1.35;

    const baseCost = calcSqft * ratePerSqft * multiplier;
    const materialPercent = 0.55;
    const laborPercent = 0.45;

    return {
      total: Math.round(baseCost),
      material: Math.round(baseCost * materialPercent),
      labor: Math.round(baseCost * laborPercent),
      warrantyYears: calcService === 'Terrace Coating' ? 10 : calcService === 'Bathroom Sealing' ? 5 : 7,
      timelineDays: Math.ceil(calcSqft / 300) + (calcSeverity === 'Severe Leakage' ? 2 : 1)
    };
  };

  const estimate = calculateEstimate();

  // Handle Bot quick-replies
  const triggerBotReply = (userText: string, botResponse: string) => {
    // Add user message
    const now = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    setChatMessages(prev => [...prev, { sender: 'user', text: userText, time: now }]);
    
    // Simulate typing
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setChatMessages(prev => [...prev, { sender: 'bot', text: botResponse, time: now }]);
    }, 1200);
  };

  // Waterproofing system profiles for interactive service exploration
  const serviceDetailData: { [key: string]: { title: string; subtitle: string; system: string; process: string[]; tags: string[]; description: string; warranty: string } } = {
    'Terrace Coating': {
      title: 'Premium Terrace Waterproofing',
      subtitle: 'Nerolac Polyurethane Elastomeric Coating Systems',
      system: 'Nerolac Perma Damp Lock + Roof Guard PU Multi-layer Matrix',
      description: 'A robust, fiber-reinforced, 100% waterproof barrier with elastomeric elongation of over 300%. Formulated to bridge cracks of up to 2mm, providing optimal heat reflectivity and ultimate water repellency.',
      process: [
        'High-pressure rotary jet washing, structural grinding to eliminate moss & loose debris.',
        'V-groove cut & fill of active structural cracks with Nerolac high-elastomeric polyurethane joint sealant.',
        'Penetrative priming coat of Nerolac Perma Damp Lock to fortify deep pore adhesion.',
        'First vertical coat of high-durability acrylic/polyurethane membrane with integrated micro-mesh.',
        'Second horizontal structural coat to lock absolute seamlessness and reflect overhead thermal rays.'
      ],
      tags: ['Heat Reflective', 'UV Resistant', '300% Elongation', 'Nerolac Authorized'],
      warranty: '10 Years Written Performance Assured'
    },
    'Bathroom Sealing': {
      title: 'Advanced Bathroom Damp Proofing',
      subtitle: 'Precision Internal Plumbing & Corner Matrix Grouting',
      system: 'Nerolac Perma Tile Grout Sealer & Two-Component Epoxy Elastomer',
      description: 'Zero-breach moisture barriers targeted specifically at wet areas, sunken slabs, shower quadrants, under-tile joints, and critical plumbing injection points. Engineered to stop capillary humidity flat.',
      process: [
        'Strategic removal of failing tiles or targeted tile groove deep carving.',
        'Installation of cementitious backer seals and chemical polyurethane foam around plumbing sleeves.',
        'Two-layer brush treatment of waterproofing acrylic polymer slurry on structural slabs.',
        'Porous tile mesh integration at 90-degree corner joints.',
        'Anti-fungal, zero-absorption Epoxy grouting to replace standard porous cement grout.'
      ],
      tags: ['Sunken Slab Specialists', 'Anti-Fungal Barrier', 'Eco-safe Non-toxic', 'Minimal Devastation'],
      warranty: '5 Years Leak-Free Certified'
    },
    'Water Tank Lining': {
      title: 'Food-Grade Water Tank Sealing',
      subtitle: 'Non-Toxic Pure Epoxy Internal Shell Treatment',
      system: 'Aura-Safe Food Grade Epoxy Reinforcement Matrix',
      description: 'Specially chemically refined, solvent-free epoxy coating designed exclusively for potable water reservoirs. Completely safe, preventing algae attachment, micro-porosity humidity leaks, and steel rod rust.',
      process: [
        'Complete mechanical drainage, micro-bacterial shock cleaning, and deep air drying.',
        'Pinhole search with ultrasonic moisture maps and surface leveling with food-grade epoxy grout.',
        'First layer structural brush application of non-phthalate food-grade epoxy shield.',
        'Curing check with high-intensity infrared lights to prevent residual chemical vapor.',
        'Second protective wear coat to seal full seamlessness and resist high hydro-pressure.'
      ],
      tags: ['100% Non-Toxic', 'Algae-Resistant Surface', 'Withstands Hydro-Pressure', 'Certified Food Safe'],
      warranty: '7 Years Clean-Water Assured'
    },
    'Structural Repair': {
      title: 'High-Pressure Polyurethane Grouting',
      subtitle: 'Structural Core Integrity Restoration & Epoxy Injection',
      system: 'High-pressure Polyurethane Hydro-phobic Foam Injection Systems',
      description: 'The ultimate commercial-grade civil repair service. Uses dedicated automated injection pumps to inject hydrophobic PU resins directly into concrete veins, immediately turning solid on contact with water to cure concrete leaks.',
      process: [
        'Comprehensive core moisture mapping and structural analysis using thermal cameras.',
        'Drilling specialized mechanical packers along the fissure cracks at 45° angles.',
        'Coupling high-pressure injection pumps to the packers.',
        'Injected hydrophobic PU foam swells up to 20 times of its volume to completely clog structural water lines.',
        'Securing packers and applying polymer repair mortar for smooth surface integration.'
      ],
      tags: ['Micro-Crack Injection', 'Moisture Sealing', 'Structural Re-strengthening', 'Airless Pump Injection'],
      warranty: '8 Years Certified Structural Bond'
    }
  };

  return (
    <div id="home" className="blueprint-grid min-h-screen text-slate-900 font-sans leading-relaxed selection:bg-primary selection:text-white transition-all">
      
      {/* Floating Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-350 ${
        scrolled ? 'bg-[#0b1c30]/95 shadow-xl border-b border-white/10 py-3 backdrop-blur-md' : 'bg-transparent py-4'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 relative bg-primary flex items-center justify-center p-1 border border-white/15 shadow-md">
              <Image 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuASbbCoBfzbSlkweNaER_-hOxfSvNdLH02oOySUjTATGJi_R1DuTkwOO93jlbZ6d0dQiWtVy6ocPH_mxBYSzosOf6-s-pqkRNkBs3SDER9Gmv4IjUsi4Y6h3A13B3VgaApakub9V2GT303PwAms537OTYQzrk_5icwAeQ606NWFo7qUQSGMawolaTHaHefL8FPhz0-2pSsX-cmxXRYVvm3WMSC_OBDGPVsQFgX5qkGFI18rbDb9u4wszmd25Y241wOmaJRBkusIFIck"
                alt="One Stop Solution Bengaluru"
                width={40}
                height={40}
                className="object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className="font-display font-bold text-lg sm:text-xl md:text-2xl tracking-tight text-white flex items-center gap-1.5 [text-shadow:_0_1.5px_4px_rgba(0,0,0,0.6)]">
                One Stop Solution
              </span>
              <p className="text-[10px] uppercase tracking-widest text-[#f97316] font-bold font-display leading-tight opacity-100 -mt-0.5 [text-shadow:_0_1px_2px_rgba(0,0,0,0.4)]">
                Nerolac Authorized Partner
              </p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 font-semibold">
            <a 
              href="#home" 
              className={`transition-all duration-300 text-[15px] tracking-wide font-bold uppercase hover:text-[#f97316] [text-shadow:_0_1px_3px_rgba(0,0,0,0.6)] active:scale-95 ${
                activeSection === 'home' 
                  ? 'text-[#f97316] border-b-2 border-[#f97316] pb-1' 
                  : 'text-white hover:scale-105'
              }`}
            >
              Home
            </a>
            <a 
              href="#about" 
              className={`transition-all duration-300 text-[15px] tracking-wide font-bold uppercase hover:text-[#f97316] [text-shadow:_0_1px_3px_rgba(0,0,0,0.6)] active:scale-95 ${
                activeSection === 'about' 
                  ? 'text-[#f97316] border-b-2 border-[#f97316] pb-1' 
                  : 'text-white hover:scale-105'
              }`}
            >
              About
            </a>
            <a 
              href="#services" 
              className={`transition-all duration-300 text-[15px] tracking-wide font-bold uppercase hover:text-[#f97316] [text-shadow:_0_1px_3px_rgba(0,0,0,0.6)] active:scale-95 ${
                activeSection === 'services' 
                  ? 'text-[#f97316] border-b-2 border-[#f97316] pb-1' 
                  : 'text-white hover:scale-105'
              }`}
            >
              Services
            </a>
            <a 
              href="#reviews" 
              className={`transition-all duration-300 text-[15px] tracking-wide font-bold uppercase hover:text-[#f97316] [text-shadow:_0_1px_3px_rgba(0,0,0,0.6)] active:scale-95 ${
                activeSection === 'reviews' 
                  ? 'text-[#f97316] border-b-2 border-[#f97316] pb-1' 
                  : 'text-white hover:scale-105'
              }`}
            >
              Reviews
            </a>
            <button 
              onClick={() => {
                setCalcService('Terrace Coating');
                setQuoteModalOpen(true);
              }}
              className="text-white hover:text-[#f97316] transition-all duration-300 text-[15px] tracking-wide font-bold uppercase hover:scale-105 flex items-center gap-1.5 [text-shadow:_0_1px_3px_rgba(0,0,0,0.6)] active:scale-95"
            >
              <Calculator className="w-4 h-4 text-orange-400" /> Cost Estimator
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={() => setInspectionModalOpen(true)}
              className="bg-[#f97316] hover:bg-[#ea580c] text-white px-5 py-2.5 rounded-lg text-sm font-bold tracking-wide uppercase transition-all duration-350 transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/20 active:scale-95 flex items-center gap-1.5"
            >
              Get Free Inspection
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-2 text-white hover:text-[#f97316] active:scale-90 transition-all focus:outline-none" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu panel */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#0b1c30]/98 backdrop-blur-md border-b border-white/10"
            >
              <div className="px-5 pt-3 pb-8 space-y-4 flex flex-col font-bold">
                <a 
                  href="#home" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className={`py-3 text-[16px] tracking-wide font-bold uppercase transition-colors border-b border-white/5 ${
                    activeSection === 'home' ? 'text-[#f97316]' : 'text-slate-100'
                  }`}
                >
                  Home
                </a>
                <a 
                  href="#about" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className={`py-3 text-[16px] tracking-wide font-bold uppercase transition-colors border-b border-white/5 ${
                    activeSection === 'about' ? 'text-[#f97316]' : 'text-slate-100'
                  }`}
                >
                  About
                </a>
                <a 
                  href="#services" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className={`py-3 text-[16px] tracking-wide font-bold uppercase transition-colors border-b border-white/5 ${
                    activeSection === 'services' ? 'text-[#f97316]' : 'text-slate-100'
                  }`}
                >
                  Services
                </a>
                <a 
                  href="#reviews" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className={`py-3 text-[16px] tracking-wide font-bold uppercase transition-colors border-b border-white/5 ${
                    activeSection === 'reviews' ? 'text-[#f97316]' : 'text-slate-100'
                  }`}
                >
                  Reviews
                </a>
                <button 
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setQuoteModalOpen(true);
                  }}
                  className="py-3 text-left text-slate-100 hover:text-[#f97316] transition-colors text-[16px] tracking-wide font-bold uppercase flex items-center gap-2 border-b border-white/5"
                >
                  <Calculator className="w-5 h-5 text-orange-400" /> Cost Estimator
                </button>
                <div className="pt-3">
                  <button 
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setInspectionModalOpen(true);
                    }}
                    className="w-full bg-[#f97316] hover:bg-[#ea580c] text-white px-5 py-3.5 rounded-xl text-base font-bold tracking-wide uppercase transition-all text-center shadow-lg hover:shadow-orange-500/20"
                  >
                    Get Free Inspection
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[95vh] flex items-center pt-24 pb-12 overflow-hidden">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-[#002347]/95 via-[#003870]/90 to-[#004481]/50 z-10"></div>
          <Image 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuB7tjXav0dvHTvVjMx0fhkrs2qFIZrrnrFN65CyiMQ-oQuvU8VzFJPEnn1KyfbiLkMeJF4m6aFI5wMNR9RdR472KVbRqwgXKGIOV2V1q1BIaTaA5KE32JZW9gvyzc3jb-0nlEMEpXCv8JkQTjwl6gQsTnx3Aw_tL4WB0az6fNNmczekYa5Iy2tfnobv6P6VJZl3EGmTmIyxnXYIQxWgWB_5fjAcWppr13JD0JSXijyVkmN81tFM2RJPYD5YG022uSb1lwPvyOQlFW7j"
            alt="One Stop Solution Waterproofing Bangalore Commercial"
            fill
            className="object-cover object-center"
            priority
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Box (Hero content) */}
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#f97316]/25 border border-[#f97316]/45 text-white rounded-full font-semibold text-xs tracking-wider uppercase font-display select-none">
                <Shield className="w-3.5 h-3.5 text-[#f97316] fill-[#f97316]" /> Professional Civil Solutions
              </span>
              <h1 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white leading-[1.1] tracking-tight">
                Expert Waterproofing Solutions That Last
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-slate-200 max-w-xl font-normal leading-relaxed">
                Authorized Nerolac Waterproofing Partner Serving Residential, Commercial & Industrial Properties Across Bangalore. Up to 10 Years Performance Warranty.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button 
                  onClick={() => setInspectionModalOpen(true)}
                  className="bg-[#f97316] hover:bg-[#ea580c] text-white px-8 py-4 rounded-xl font-semibold text-base transition-all duration-300 shadow-lg hover:shadow-orange-500/20 transform hover:-translate-y-0.5 flex items-center justify-center gap-2 group"
                >
                  Book Free Inspection
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                </button>
                <button 
                  onClick={() => setQuoteModalOpen(true)}
                  className="bg-white/10 hover:bg-white/18 border border-white/30 backdrop-blur-md text-white px-8 py-4 rounded-xl font-semibold text-base transition-all duration-300 hover:shadow-lg flex items-center justify-center gap-1.5"
                >
                  Calculate Cost <Calculator className="w-5 h-5 ml-0.5" />
                </button>
              </div>

              {/* Verified Badge Row */}
              <div className="flex flex-wrap gap-x-6 gap-y-3 pt-6 border-t border-white/10 text-[#d5e3ff] text-xs sm:text-sm">
                <span className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#f97316] shrink-0" /> Authorized Nerolac Partner
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#f97316] shrink-0" /> Free Damage Inspection
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#f97316] shrink-0" /> Infrared Leakage Scans
                </span>
              </div>
            </div>

            {/* Right Box (Interactive Booking Summary Widget / Instant estimate preview) */}
            <div className="lg:col-span-5 bg-white rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 relative border border-slate-100">
              <div className="absolute top-0 right-0 bg-[#f97316] text-white font-display text-[10px] uppercase tracking-widest px-3 py-1 rounded-bl-xl rounded-tr-xl font-semibold">
                Instant Pricing Tool
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-semibold text-lg text-slate-800 flex items-center gap-2">
                  <Calculator className="text-primary w-5 h-5" /> Cost Calculator
                </h3>
                <p className="text-xs text-slate-500">Calculate average material + application estimates instantly.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Select Service</label>
                  <select 
                    value={calcService}
                    onChange={(e) => setCalcService(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-slate-800"
                  >
                    <option value="Terrace Coating">Terrace Anti-leakage Coating</option>
                    <option value="Bathroom Sealing">Bathroom Under-tile Grouting</option>
                    <option value="Water Tank Lining">Food-Grade Water Tank Lining</option>
                    <option value="Structural Repair">Fissure & Crack PU Grouting</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Area Size (Sq Ft)</label>
                    <input 
                      type="number" 
                      value={calcSqft}
                      onChange={(e) => setCalcSqft(Math.max(10, Number(e.target.value)))}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-slate-800 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Leak Severity</label>
                    <select 
                      value={calcSeverity}
                      onChange={(e) => setCalcSeverity(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-slate-800"
                    >
                      <option value="Minor Cracks">Minor Dampness</option>
                      <option value="Dampness/Moisture">Water Stain Marks</option>
                      <option value="Severe Leakage">Heavy Water Dripping</option>
                    </select>
                  </div>
                </div>

                {/* Estimate Result Container */}
                <div className="bg-[#f8f9ff] border border-primary/10 rounded-xl p-4 space-y-3.5">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs font-medium text-slate-500">Estimated Project Cost:</span>
                    <span className="text-xl sm:text-2xl font-bold font-display text-primary">₹{estimate.total.toLocaleString('en-IN')}*</span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 border-t border-slate-200/60 pt-3 text-center text-[11px] text-slate-500">
                    <div>
                      <span className="block font-semibold text-slate-800">₹{estimate.material.toLocaleString('en-IN')}</span>
                      Premium Material
                    </div>
                    <div>
                      <span className="block font-semibold text-slate-800">{estimate.timelineDays} Days</span>
                      Curing Period
                    </div>
                    <div>
                      <span className="block font-semibold text-slate-800">{estimate.warrantyYears} Years</span>
                      Surety Warranty
                    </div>
                  </div>
                </div>
                
                {/* CTA */}
                <button 
                  onClick={() => {
                    setFormData(prev => ({
                      ...prev,
                      service: calcService,
                      sqft: calcSqft,
                      message: `Self-calculated estimate: ₹${estimate.total.toLocaleString('en-IN')} (${calcSqft} sqft with ${calcSeverity}).`
                    }));
                    setInspectionModalOpen(true);
                  }}
                  className="w-full bg-[#004481] hover:bg-[#002f5c] text-white py-3 rounded-xl font-semibold text-sm transition-colors text-center flex items-center justify-center gap-1.5 shadow-sm"
                >
                  Secure Free Site Visit & Lock Price
                </button>
                <p className="text-[10px] text-slate-400 text-center">*Disclaimer: Final pricing based on physical moisture mapping metrics.</p>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="relative z-30 -mt-10 sm:-mt-16 mx-4 md:mx-auto max-w-7xl">
        <div className="bg-[#0b1c30] text-white rounded-2xl shadow-xl py-8 sm:py-12 px-6 sm:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center space-y-1.5 border-r border-white/10 last:border-none">
              <span className="block font-display font-bold text-3xl sm:text-4xl text-[#a6c8ff]">10+</span>
              <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Years Experience</p>
            </div>
            <div className="text-center space-y-1.5 border-r border-white/10 last:border-none">
              <span className="block font-display font-bold text-3xl sm:text-4xl text-[#a6c8ff]">5000+</span>
              <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Projects Completed</p>
            </div>
            <div className="text-center space-y-1.5 border-r border-white/10 last:border-none">
              <span className="block font-display font-bold text-3xl sm:text-4xl text-[#a6c8ff]">100%</span>
              <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Satisfaction Rate</p>
            </div>
            <div className="text-center space-y-1.5">
              <span className="block font-display font-bold text-3xl sm:text-4xl text-[#a6c8ff]">Wide</span>
              <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Bangalore Coverage</p>
            </div>
          </div>
        </div>
      </section>

      {/* Leads / My Requested Bookings Dashboard Row (Highly functional addition to represent actual working system) */}
      {bookings.length > 0 && (
        <section className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="bg-amber-50/70 border border-amber-200/70 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#f97316]"></span>
                </span>
                <span className="text-xs font-bold uppercase tracking-wide text-orange-800">Active Damage Inspections Registered</span>
              </div>
              <p className="text-xs text-slate-600">You have scheduled inspection bookings on this device in Bangalore. Our technical team is routing experts.</p>
            </div>
            <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
              {bookings.slice(0, 2).map((b) => (
                <div key={b.id} className="bg-white border border-slate-200 p-2.5 rounded-lg text-xs flex flex-col gap-1 min-w-[200px] shadow-sm">
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>{b.service}</span>
                    <span className="text-[#004481]">{b.area}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Appointment: {b.date} ({b.slot.split(' ')[0]})</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-medium self-start inline-flex items-center gap-1">
                    <Check className="w-3 h-3" /> Specialist Dispatched
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      <section id="about" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Side: Stunning Inspection Image with Badge overlays */}
          <div className="lg:col-span-6 relative">
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-primary/10 rounded-full -z-10 animate-pulse"></div>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl group border border-slate-150">
              <Image 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1JiRsNDUZFHY6pAGq1VvwKcGWE2uX6hPVq5UZ7QkHnR3vQt12qhjLQoYfA6wY2DSg8wIp1b_NOlyn7Cl1P8l7KVQfHAdI9ZKUfelFdwRi3cQL-52yLuS4z0OKV2zJcJNT5RtxrysvzjE_Bf6L0HETuVuX02xQkbQxgIIJFBUutGrS1Ciaio85VHjvYDfhc0wT_1Po_J904QRP7sgx-A2fNTNPuRap-dUW8hMnuljAW0aYZFudcbkoBkbsZaAli7vnf-XnKxj5xJUH"
                alt="One Stop Solution Bangalore Waterproofing Specialist using Thermal moisture scanning"
                width={600}
                height={600}
                className="w-full aspect-square object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              
              {/* Image Banner Overlay */}
              <div className="absolute bottom-6 left-6 right-6 glass-card p-5 rounded-xl border-l-[5px] border-[#004481] max-w-sm shadow-xl flex gap-3.5">
                <Shield className="w-8 h-8 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-display font-semibold text-sm text-primary uppercase tracking-wide">Authorized Application</h4>
                  <p className="text-xs text-slate-600 mt-1">We are proud <strong>Authorized Nerolac Partners</strong>, meaning top-tier chemical supplies for your slab.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Copy & Benefits list */}
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#f97316] font-display">Corporate Competence & Trust</span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-primary leading-tight">
              Built on Foundation of Trust & Technical Excellence
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              One Stop Solution is Bangalore&apos;s leading expert in civil construction and advanced waterproofing. We bring architectural precision to every project, ensuring your home or commercial space remains resilient against the elements.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex gap-3">
                <div className="p-1 rounded-full bg-primary/10 text-primary shrink-0 mt-1">
                  <Check className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm sm:text-base">Official Nerolac Authorized Applicator Status</h4>
                  <p className="text-xs sm:text-sm text-slate-500">Every drops of chemical applied complies with Nerolac strict laboratory standards.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="p-1 rounded-full bg-primary/10 text-primary shrink-0 mt-1">
                  <Check className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm sm:text-base">Advanced Infrared Moisture Scanners</h4>
                  <p className="text-xs sm:text-sm text-slate-500">We pinpoint moisture source mapping with thermal cameras, saving unnecessary surface drill costs.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="p-1 rounded-full bg-primary/10 text-primary shrink-0 mt-1">
                  <Check className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm sm:text-base">Up to 10 Years Performance Warranty</h4>
                  <p className="text-xs sm:text-sm text-slate-500">Get written warranty security that actually covers repairs should dampness persist.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex gap-4">
              <button 
                onClick={() => setInspectionModalOpen(true)}
                className="bg-[#004481] hover:bg-[#00315c] text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all"
              >
                Schedule Free Site Inspection
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Bento Grid section: "Why Property Owners Choose Us" */}
      <section className="py-20 bg-slate-50 border-t border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#f97316] font-display">Engineered Performance</span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-primary leading-tight">
              Why Property Owners Choose Us
            </h2>
            <p className="text-slate-500 text-sm sm:text-base">Superior quality is not an accident. It is the result of focused design, high intention, and sincere scientific effort.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Interactive Bento Card 1 - Main Feature (Large grid span) */}
            <div className="md:col-span-2 md:row-span-2 bg-white rounded-2xl border border-slate-100 p-8 flex flex-col justify-between hover:border-primary/30 hover:shadow-xl transition-all duration-300">
              <div className="space-y-6">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Shield className="w-8 h-8 text-primary" />
                </div>
                <div className="space-y-3">
                  <h3 className="font-display font-semibold text-xl sm:text-2xl text-primary">Unmatched Structural Reliability</h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    We don&apos;t just paint over stains. We perform micro-fissure analysis to treat concrete core faults. Our waterproofing shields are engineered specifically to withstand heavy Bangalore monsoons, and survive thermal crack expansions under burning summer sun.
                  </p>
                </div>
              </div>
              <div className="pt-8 border-t border-slate-100 mt-6 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Authorized High-Spec Systems</span>
                <button 
                  onClick={() => {
                    setFormData(prev => ({ ...prev, message: "Interested in learning more about matching our Bangalore leakage cases." }));
                    setInspectionModalOpen(true);
                  }}
                  className="text-primary hover:text-[#f97316] text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  Schedule Consultation <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bento Card 2 - Warranty (Regular grid span) */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col justify-between hover:shadow-lg transition-all">
              <div className="space-y-4">
                <Award className="w-8 h-8 text-[#f97316]" />
                <h4 className="font-display font-semibold text-base sm:text-lg text-primary">Long-term Warranty</h4>
                <p className="text-xs sm:text-sm text-slate-500">Comprehensive, stamp-signed service warranties ranging from 5 to 10 years for complete mental peace.</p>
              </div>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold pt-4">Nerolac Safeguard</span>
            </div>

            {/* Bento Card 3 - Civil Engineers expert team */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col justify-between hover:shadow-lg transition-all">
              <div className="space-y-4">
                <HardHat className="w-8 h-8 text-[#004481]" />
                <h4 className="font-display font-semibold text-base sm:text-lg text-primary">Expert Civil Team</h4>
                <p className="text-xs sm:text-sm text-slate-500">Qualified engineers with decade field experience monitoring active laboratory application rates.</p>
              </div>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold pt-4">Certified Applicators</span>
            </div>

            {/* Bento Card 4 - Wide Grid span 2 columns bottom row */}
            <div className="md:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 flex items-start gap-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0 mt-1">
                <Wrench className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-2">
                <h4 className="font-display font-semibold text-base sm:text-lg text-primary">Modern Pressure & Scanning Equipments</h4>
                <p className="text-xs sm:text-sm text-slate-500">
                  We use computerized thermal imaging scanner tools, high-thrust industrial airless coating sprayers, and concrete core pressure injection pumps for maximum sealant penetrations.
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Services Overview section */}
      <section id="services" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#f97316] font-display">Targeted Diagnostics</span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-primary leading-tight">
              Precision Waterproofing Services
            </h2>
            <p className="text-slate-500 max-w-xl text-sm sm:text-base">Specialized civil solutions for every structural vulnerability point. We seal everything from deep foundations to highest terrace parapets.</p>
          </div>
          <button 
            onClick={() => setInspectionModalOpen(true)}
            className="text-primary hover:text-[#f97316] font-semibold text-sm flex items-center gap-1.5 transition-colors border-b-2 border-primary hover:border-[#f97316] pb-1 self-start"
          >
            Request Instant Diagnostic Audit <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Cards Grid - Fully interactive click to explore details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Service 1: Terrace Coating */}
          <div 
            onClick={() => setSelectedServiceDetail('Terrace Coating')}
            className="group cursor-pointer flex flex-col justify-between space-y-4"
          >
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-lg border border-slate-100">
              <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/45 to-transparent z-10 opacity-70 group-hover:opacity-85 transition-opacity"></div>
              <Image 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuABjRuJtfeTOZPfBImRvalnfY_4_56gwyH-fy3fi5tJPGcbmEPozUUXifhwTM7VEVxbzjRlGB3_ruNFZr0bZPVo_2WnxCEWPOJdOmoSmxSNSCgjsyssDf9EFlHiAUYF-91GjWF0RvNYnDX2gZN7K36h1WJkizgpmiO1UC2byA2hfAvG6ttFaZQnBJVhKxttCmqAi0zRtm8bId8OIVHtunmMVnU6B_eYNhhx9VDMhpqLAsjlTivseJnXJ8NjYUtNP_wx6YiwoDiYiKd4"
                alt="Terrace Coating Bangalore Waterproof"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-6 left-6 right-6 z-20 text-white space-y-1">
                <span className="text-[10px] bg-[#f97316] text-white px-2 py-0.5 rounded font-display tracking-widest font-bold uppercase">Protection</span>
                <h3 className="font-display font-semibold text-lg sm:text-xl">Terrace Coating Systems</h3>
              </div>
            </div>
            <div className="space-y-1 px-1">
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed line-clamp-2">
                Multi-layered Polyurethane and highly elastic acrylic polymers layer for absolute roofing protection.
              </p>
              <span className="text-xs text-primary font-bold inline-flex items-center gap-1 group-hover:underline">Explore Diagnostic Plan →</span>
            </div>
          </div>

          {/* Service 2: Bathroom Sealing */}
          <div 
            onClick={() => setSelectedServiceDetail('Bathroom Sealing')}
            className="group cursor-pointer flex flex-col justify-between space-y-4"
          >
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-lg border border-slate-100">
              <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/45 to-transparent z-10 opacity-70 group-hover:opacity-85 transition-opacity"></div>
              <Image 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBHpSCZTBIzf393VjFfusHXM2uQ38t61sqhScsqliimE8Ba0rB15nWYKAjWX3gAsxarYC7dXchchkET_Rn9rzDdknQU1u7d9GqlvyvgzL3cdPjQBmkyTbgNpZbQ5_wR_CKuebzG25wYYBJsIiGeFwBv3esjal_9lZuvYGmzMV8O-Z1EJN1ckHaN4NxSe-Yn_wCKO2abODu7yEJfCrch4Z-h67LZjBxuGB9Xzh5jiToy0JsfoVCpzdg_QcfLYAJqZYn5e9Eymd0iM6VK"
                alt="Bathroom Sealing Bangalore Liquid applied membrane"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-6 left-6 right-6 z-20 text-white space-y-1">
                <span className="text-[10px] bg-[#f97316] text-white px-2 py-0.5 rounded font-display tracking-widest font-bold uppercase">Wet Areas</span>
                <h3 className="font-display font-semibold text-lg sm:text-xl">Bathroom Under-tile Seal</h3>
              </div>
            </div>
            <div className="space-y-1 px-1">
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed line-clamp-2">
                Internal capillary plumbing sleeves and sub-slab epoxy treatment to address damp bedroom walls.
              </p>
              <span className="text-xs text-primary font-bold inline-flex items-center gap-1 group-hover:underline">Explore Diagnostic Plan →</span>
            </div>
          </div>

          {/* Service 3: Water Tank lining */}
          <div 
            onClick={() => setSelectedServiceDetail('Water Tank Lining')}
            className="group cursor-pointer flex flex-col justify-between space-y-4"
          >
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-lg border border-slate-100">
              <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/45 to-transparent z-10 opacity-70 group-hover:opacity-85 transition-opacity"></div>
              <Image 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB-vH8CRd8HZApLvgj79zRnLCPWNDBSGBb8IZrbiPJIVX0-lrnEpurXmf2zHrHWIo2rCTzs9SKJ6cW6BcpJCpUFzC_JQrKiMGZTfjL7MGACmszhl47wxTP2Cuy-HYVZ4tev-RgsymJJWYf9bWAla-yyNkqyGY5LEq5eacGhgYoQbZwOwLjz0Dnlm9gPc9psNauPwhOV7NjYHW3BbwhNp0wck4mxN3Gz2YKWCE7v7U3rAp8C_Hz8qsUn0SPeb38AUOaM3mOPVb155p8q"
                alt="Water Tank Sealing Epoxy food grade lining"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-6 left-6 right-6 z-20 text-white space-y-1">
                <span className="text-[10px] bg-[#f97316] text-white px-2 py-0.5 rounded font-display tracking-widest font-bold uppercase">Storage</span>
                <h3 className="font-display font-semibold text-lg sm:text-xl">Water Tank Epoxy Sealing</h3>
              </div>
            </div>
            <div className="space-y-1 px-1">
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed line-clamp-2">
                Food-grade, non-phthalate epoxy linings preventing micro-porosity contamination in reservoirs.
              </p>
              <span className="text-xs text-primary font-bold inline-flex items-center gap-1 group-hover:underline">Explore Diagnostic Plan →</span>
            </div>
          </div>

          {/* Service 4: Structural Repair */}
          <div 
            onClick={() => setSelectedServiceDetail('Structural Repair')}
            className="group cursor-pointer flex flex-col justify-between space-y-4"
          >
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-lg border border-slate-100">
              <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/45 to-transparent z-10 opacity-70 group-hover:opacity-85 transition-opacity"></div>
              <Image 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDsT1nyInMWzjn5hmuX_WMpi7hDQp_s50OrUCLQ5BOpw_scvfWgDJLdkzUxp0NuhtLXKu6dVVG1MGcf0FpBrngDUD92dgWVfTpueMxpg9XvVm3wzoWtqY4gaLerEweGq4mJCb0GEtDsAPfaHzxv8Ksmw6tecMaQ6kLthgY3L-6NEvgX2XZ6bgQg1liPn2mx7ZATrdVBIXfZmhbZyx9NqFVlOMpbw3uJA25wvPUS0SCMM7KKx3O0ZHwtXkjNwMdvrjLKE29hP71WxvOh"
                alt="Structural repair concrete cracks high pressure grouting"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-6 left-6 right-6 z-20 text-white space-y-1">
                <span className="text-[10px] bg-[#f97316] text-white px-2 py-0.5 rounded font-display tracking-widest font-bold uppercase">Integrity</span>
                <h3 className="font-display font-semibold text-lg sm:text-xl">Structural Grout Repair</h3>
              </div>
            </div>
            <div className="space-y-1 px-1">
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed line-clamp-2">
                High-pressure polyurethane injection to immediately seal active leaking capillaries in pillars.
              </p>
              <span className="text-xs text-primary font-bold inline-flex items-center gap-1 group-hover:underline">Explore Diagnostic Plan →</span>
            </div>
          </div>

        </div>

      </section>

      {/* Process Timeline Section: "Our Scientific Approach" */}
      <section className="py-20 bg-[#004481] text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-white/5 skew-x-12 transform origin-top translate-x-20"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center max-w-xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#ffb68d] font-display">Systematic Execution</span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white">Our Scientific Approach</h2>
            <p className="text-slate-300 text-sm">Every waterproofing matrix deployment follows a rigid 4-step engineering workflow.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 relative">
            
            {/* Desktop step connector lines */}
            <div className="hidden md:block absolute top-12 left-[12%] right-[12%] h-[2px] bg-white/10"></div>

            {/* Step 1 */}
            <div className="text-center space-y-4 group">
              <div className="relative w-24 h-24 rounded-full bg-white text-primary flex items-center justify-center mx-auto shadow-xl group-hover:scale-105 transition-transform">
                <span className="absolute -top-1 -right-1 bg-[#ffb68d] text-[#321200] font-bold w-7 h-7 rounded-full flex items-center justify-center text-xs">01</span>
                <Wrench className="w-8 h-8 text-primary" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-white">Scientific Inspection</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-[220px] mx-auto">Physical moisture-mapping, crack width measurement & source diagnostic audit.</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="text-center space-y-4 group">
              <div className="relative w-24 h-24 rounded-full bg-white text-primary flex items-center justify-center mx-auto shadow-xl group-hover:scale-105 transition-transform">
                <span className="absolute -top-1 -right-1 bg-[#ffb68d] text-[#321200] font-bold w-7 h-7 rounded-full flex items-center justify-center text-xs">02</span>
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-white">Technical Proposal</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-[220px] mx-auto">Detailed chemical specification blueprints, timeline estimates & custom costs with no hidden items.</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="text-center space-y-4 group">
              <div className="relative w-24 h-24 rounded-full bg-white text-primary flex items-center justify-center mx-auto shadow-xl group-hover:scale-105 transition-transform">
                <span className="absolute -top-1 -right-1 bg-[#ffb68d] text-[#321200] font-bold w-7 h-7 rounded-full flex items-center justify-center text-xs">03</span>
                <HardHat className="w-8 h-8 text-primary" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-white">Precision Execution</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-[220px] mx-auto">High-pressure mechanical pumping, structural seal grinding & dual Nerolac coating application.</p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="text-center space-y-4 group">
              <div className="relative w-24 h-24 rounded-full bg-white text-primary flex items-center justify-center mx-auto shadow-xl group-hover:scale-105 transition-transform">
                <span className="absolute -top-1 -right-1 bg-[#ffb68d] text-[#321200] font-bold w-7 h-7 rounded-full flex items-center justify-center text-xs">04</span>
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-white">Signed Warranty</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-[220px] mx-auto">Water absorption checks, final inspection compliance approval & stamp-signed warranty certificate.</p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Customer Reviews & Feedback Submission block */}
      <section id="reviews" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-[#f97316] font-display">Customer Validation</span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-primary leading-tight">
            Trusted by Bangalore&apos;s Residents
          </h2>
          <p className="text-slate-500 text-sm sm:text-base">Read true project reports from your fellow residents across electronic hub hubs.</p>
        </div>

        {/* Reviews Cards List */}
        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((rev) => (
            <div 
              key={rev.id} 
              className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between border transition-all ${
                rev.id === 'rev-2' 
                  ? 'bg-primary/5 border-primary/30 shadow-md' 
                  : 'bg-white border-slate-100 shadow-sm'
              }`}
            >
              <div className="space-y-4">
                <div className="flex gap-1 text-[#f97316]">
                  {Array.from({ length: rev.stars }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current text-amber-500" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic">
                  {rev.text}
                </p>
              </div>

              <div className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-100">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center font-bold text-xs text-primary">
                  {rev.initials}
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-xs sm:text-sm">{rev.name}</h4>
                  <p className="text-[10px] text-slate-400">{rev.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Submit Review Component */}
        <div className="mt-16 bg-white border border-slate-150 rounded-2xl p-6 sm:p-10 max-w-3xl mx-auto">
          <h3 className="font-display font-bold text-lg sm:text-xl text-primary mb-2 text-center">
            Share Your Experience with Us
          </h3>
          <p className="text-xs text-slate-400 text-center mb-6">Had leakages treated recently? Submit your review to reflect live in Bangalore registry.</p>
          
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Your Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Ramesh Chandra"
                  value={newReview.name}
                  onChange={(e) => setNewReview(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Locality/Role</label>
                <select 
                  required
                  value={newReview.role}
                  onChange={(e) => setNewReview(prev => ({ ...prev, role: `${e.target.value} Homeowner` }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-slate-800"
                >
                  <option value="">Select Locality</option>
                  {BANGALORE_AREAS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Rating (Stars)</label>
              <div className="flex gap-2">
                {[5, 4, 3, 2, 1].map((num) => (
                  <button 
                    key={num}
                    type="button"
                    onClick={() => setNewReview(prev => ({ ...prev, stars: num }))}
                    className={`p-1.5 rounded border text-xs transition-colors font-semibold flex items-center gap-1 ${
                      newReview.stars === num 
                        ? 'bg-amber-500 border-amber-600 text-white' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" /> {num} Stars
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Detailed Review</label>
              <textarea 
                required
                rows={3}
                placeholder="Describe promptness, damp sealing quality, Nerolac raw materials verification..."
                value={newReview.text}
                onChange={(e) => setNewReview(prev => ({ ...prev, text: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-slate-800"
              />
            </div>

            <div className="text-center">
              <button 
                type="submit"
                className="bg-[#004481] hover:bg-[#002f5c] text-white px-6 py-2.5 rounded-lg text-xs font-semibold transition-colors"
              >
                Publish Review to Bangalore Board
              </button>
            </div>
          </form>

          {reviewSuccess && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-4 p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs text-center font-semibold"
            >
              ✔ Review submitted! It has been successfully added to Bangalore residents review matrix.
            </motion.div>
          )}

        </div>

      </section>

      {/* Final CTA Banner */}
      <section className="mx-4 md:mx-auto max-w-7xl py-12">
        <div className="bg-[#0b1c30] rounded-3xl p-8 sm:p-16 lg:p-20 text-center relative overflow-hidden group border border-slate-800 shadow-2xl">
          <div className="absolute inset-0 blueprint-grid opacity-10"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-primary rounded-full blur-3xl opacity-20"></div>
          
          <div className="relative z-10 space-y-6 max-w-3xl mx-auto">
            <h2 className="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-white leading-tight">
              Ready to Protect Your Property?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
              Don&apos;t wait for the next monsoon clouds over Electronic City. Get a certified professional thermal damage inspection scheduled today.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
              <button 
                onClick={() => setInspectionModalOpen(true)}
                className="w-full sm:w-auto bg-[#f97316] hover:bg-[#ea580c] text-white px-8 py-4 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg hover:shadow-orange-500/20 transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" /> Book Free Damage Audit
              </button>
              <button 
                onClick={() => {
                  setCalcService('Terrace Coating');
                  setQuoteModalOpen(true);
                }}
                className="w-full sm:w-auto bg-white/10 hover:bg-white/15 text-white border border-white/20 backdrop-blur-md px-8 py-4 rounded-xl text-sm font-semibold transition-all"
              >
                Cost Calculator Widget
              </button>
            </div>
            
            <p className="text-[10px] text-slate-400">Authorized applicator standard certified. Phone confirmation within 120 minutes.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0b1c30] text-slate-400 pt-16 pb-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-slate-800">
            
            {/* Logo area */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <Image 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuASbbCoBfzbSlkweNaER_-hOxfSvNdLH02oOySUjTATGJi_R1DuTkwOO93jlbZ6d0dQiWtVy6ocPH_mxBYSzosOf6-s-pqkRNkBs3SDER9Gmv4IjUsi4Y6h3A13B3VgaApakub9V2GT303PwAms537OTYQzrk_5icwAeQ606NWFo7qUQSGMawolaTHaHefL8FPhz0-2pSsX-cmxXRYVvm3WMSC_OBDGPVsQFgX5qkGFI18rbDb9u4wszmd25Y241wOmaJRBkusIFIck"
                  alt="One Stop Solution Logo Blank text-white"
                  width={32}
                  height={32}
                  className="rounded object-contain brightness-0 invert"
                  referrerPolicy="no-referrer"
                />
                <span className="font-display font-bold text-lg text-white">One Stop Solution</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Bangalore&apos;s most trusted partner for high-precision civil repair, advanced thermal mapping inspections, and certified Nerolac waterproofing system applications. 
              </p>
              <div className="flex gap-3 text-xs pt-1">
                <span className="bg-slate-800 text-[#a6c8ff] px-2.5 py-1 rounded font-semibold">Authorized Nerolac Partner ID: #BGL-4091A</span>
              </div>
            </div>

            {/* Services links */}
            <div className="space-y-4">
              <h4 className="font-display font-bold text-sm text-white uppercase tracking-wider">Services Matrix</h4>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => setSelectedServiceDetail('Terrace Coating')} className="hover:text-white transition-colors">Terrace Membrane Coating</button></li>
                <li><button onClick={() => setSelectedServiceDetail('Bathroom Sealing')} className="hover:text-white transition-colors">Sunken Bathroom Damp Sealing</button></li>
                <li><button onClick={() => setSelectedServiceDetail('Water Tank Lining')} className="hover:text-white transition-colors">Food-Grade Water Sump Lining</button></li>
                <li><button onClick={() => setSelectedServiceDetail('Structural Repair')} className="hover:text-white transition-colors">Column Fissure PU pressure Grout</button></li>
              </ul>
            </div>

            {/* Quick Links */}
            <div className="space-y-4">
              <h4 className="font-display font-bold text-sm text-white uppercase tracking-wider">Quick Information</h4>
              <ul className="space-y-2 text-xs">
                <li><a href="#about" className="hover:text-white transition-colors">Corporate Verification Profile</a></li>
                <li><button onClick={() => { setCalcService('Bathroom Sealing'); setQuoteModalOpen(true); }} className="hover:text-white transition-colors">Pricing Formula Sheet</button></li>
                <li><a href="#reviews" className="hover:text-white transition-colors">Bangalore Service Map</a></li>
                <li><button onClick={() => setInspectionModalOpen(true)} className="hover:text-white transition-colors">Free Site Diagnostics Request</button></li>
              </ul>
            </div>

            {/* Contact details */}
            <div className="space-y-4 text-xs">
              <h4 className="font-display font-bold text-sm text-white uppercase tracking-wider">Bengaluru HQ Office</h4>
              <p className="flex items-start gap-2 text-slate-400">
                <MapPin className="w-4 h-4 shrink-0 text-[#f97316]" />
                <span>123, Civil Hub, Brigade Road, Bangalore - 560001</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0 text-[#f97316]" />
                <a href="tel:+919876543210" className="hover:text-white transition-colors">+91 98765 43210</a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-[#f97316]" />
                <a href="mailto:info@onestopsolution.com" className="hover:text-white transition-colors">info@onestopsolution.com</a>
              </p>
            </div>

          </div>

          <div className="pt-8 text-center text-xs text-slate-500 uppercase tracking-widest flex flex-col sm:flex-row justify-between gap-4">
            <p>© 2026 One Stop Solution. All Rights Reserved. Authorized Nerolac Applicator.</p>
            <p className="text-[10px] text-slate-600">Created for Google AI Studio Web Application preview</p>
          </div>

        </div>
      </footer>


      {/* --- ALL DYNAMIC INTERACTIVE MODALS OR DRAWER DIALOGS --- */}

      {/* Dialog 1: Inspect details & plan of chosen Service */}
      <AnimatePresence>
        {selectedServiceDetail && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0b1c30]/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100"
            >
              <button 
                onClick={() => setSelectedServiceDetail(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full bg-slate-50"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Service details */}
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold text-[#f97316] uppercase font-display tracking-widest block">Service blueprints</span>
                  <h3 className="font-display font-bold text-2xl text-primary mt-1">{serviceDetailData[selectedServiceDetail].title}</h3>
                  <p className="text-xs text-slate-400 font-medium font-display uppercase tracking-wider mt-0.5">{serviceDetailData[selectedServiceDetail].subtitle}</p>
                </div>

                <div className="p-4 bg-[#f8f9ff] border-l-4 border-primary rounded-r-xl space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wide text-slate-400">Chemical Specification Applied:</span>
                  <p className="text-xs sm:text-sm font-semibold text-primary">{serviceDetailData[selectedServiceDetail].system}</p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-sm sm:text-base text-slate-800">What does it treat?</h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {serviceDetailData[selectedServiceDetail].description}
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-sm sm:text-base text-slate-800">Technical Workflow (Step-by-Step):</h4>
                  <ol className="space-y-2 text-xs sm:text-sm text-slate-600">
                    {serviceDetailData[selectedServiceDetail].process.map((step, idx) => (
                      <li key={idx} className="flex gap-2 items-start">
                        <span className="bg-primary/10 text-primary w-5 h-5 rounded-full flex items-center justify-center shrink-0 font-bold text-slate-800 text-[10px] mt-0.5">{idx + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {serviceDetailData[selectedServiceDetail].tags.map((tag, idx) => (
                    <span key={idx} className="bg-slate-100 text-slate-600 text-[10px] font-semibold px-2.5 py-1 rounded">
                      {tag}
                    </span>
                  ))}
                  <span className="bg-emerald-50 text-emerald-800 text-[10px] font-semibold px-2.5 py-1 rounded border border-emerald-200">
                    🛡 Warranty: {serviceDetailData[selectedServiceDetail].warranty}
                  </span>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        service: selectedServiceDetail,
                        message: `Submitting request specifically for '${serviceDetailData[selectedServiceDetail].title}' technical workflow setup.`
                      }));
                      setSelectedServiceDetail(null);
                      setInspectionModalOpen(true);
                    }}
                    className="flex-1 bg-[#f97316] hover:bg-[#ea580c] text-white py-3 rounded-xl font-semibold text-sm transition-colors text-center"
                  >
                    Schedule Treatment For This Slab
                  </button>
                  <button 
                    onClick={() => {
                      setCalcService(selectedServiceDetail);
                      setSelectedServiceDetail(null);
                      setQuoteModalOpen(true);
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm py-3 px-6 rounded-xl transition-colors"
                  >
                    Calculate Cost
                  </button>
                </div>

              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialog 2: "Get Free Inspection" lead capture form modal */}
      <AnimatePresence>
        {inspectionModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0b1c30]/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 relative max-h-[95vh] overflow-y-auto shadow-2xl border border-slate-100"
            >
              <button 
                onClick={() => setInspectionModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full bg-slate-50"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-4">
                <div className="text-center">
                  <span className="inline-block px-3 py-1 bg-amber-50 text-[#f97316] border border-amber-200 rounded-full font-semibold text-[10px] tracking-wider uppercase font-display select-none">
                    No-Cost Site Visit Assessment
                  </span>
                  <h3 className="font-display font-bold text-2xl text-primary mt-2">Book Free Diagnostic Inspection</h3>
                  <p className="text-xs text-slate-500 mt-1">Our certified engineers carry thermal imaging mapping devices to solve leakage roots.</p>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-4 pt-2 text-xs sm:text-sm">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Full Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Anand Murthy"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-slate-800 font-medium"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Bangalore Phone Number</label>
                      <input 
                        type="tel" 
                        required
                        placeholder="10-digit primary contact number"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-slate-800 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Email Address</label>
                      <input 
                        type="email" 
                        required
                        placeholder="e.g. space@gmail.com"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Service Required</label>
                      <select 
                        value={formData.service}
                        onChange={(e) => setFormData(prev => ({ ...prev, service: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 focus:border-primary text-slate-800 font-medium"
                      >
                        <option value="Terrace Coating">Terrace Coating Systems</option>
                        <option value="Bathroom Sealing">Bathroom Damp Proofing</option>
                        <option value="Water Tank Lining">Water Tank Epoxy Sealing</option>
                        <option value="Structural Repair">Structural Crack Grouting</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Bangalore Locality</label>
                      <select 
                        value={formData.area}
                        onChange={(e) => setFormData(prev => ({ ...prev, area: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 focus:border-primary text-slate-800 font-medium"
                      >
                        {BANGALORE_AREAS.map((area) => (
                          <option key={area} value={area}>{area}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Preferred Date</label>
                      <input 
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 focus:border-primary text-slate-800 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Preferred Time Slot</label>
                      <select 
                        value={formData.slot}
                        onChange={(e) => setFormData(prev => ({ ...prev, slot: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 focus:border-primary text-slate-800 font-medium"
                      >
                        <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                        <option value="Afternoon (1 PM - 4 PM)">Afternoon (1 PM - 4 PM)</option>
                        <option value="Evening (4 PM - 7 PM)">Evening (4 PM - 7 PM)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Describe Damages / Damp Spots (Optional)</label>
                    <textarea 
                      rows={2}
                      placeholder="e.g. Ceiling paint peeling off or damp marks since last rains..."
                      value={formData.message}
                      onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800"
                    />
                  </div>

                  <div className="pt-2">
                    <button 
                      type="submit"
                      disabled={bookingSuccess}
                      className="w-full bg-[#f97316] hover:bg-[#ea580c] text-white py-3.5 rounded-xl font-semibold text-sm transition-colors text-center shadow-lg flex items-center justify-center gap-1.5"
                    >
                      {bookingSuccess ? 'Scheduling site routing...' : 'Confirm My Free Inspection Request'}
                    </button>
                    <p className="text-[10px] text-slate-400 text-center mt-1.5">No debit card or payment token required. Completely free pre-work diagnostics assurance.</p>
                  </div>
                </form>

                {bookingSuccess && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl space-y-2 text-center"
                  >
                    <div className="flex justify-center text-emerald-600">
                      <CheckCircle className="w-8 h-8 fill-emerald-100" />
                    </div>
                    <h4 className="font-semibold text-sm">Damage Inspection Booked Successfully!</h4>
                    <p className="text-xs text-slate-600">
                      Your query ID <strong>#{activeQueryID || 'OSS-4091'}</strong> is registered in our Bangalore central office on Brigade Road. One of our engineers will ring you within 2 hours.
                    </p>
                  </motion.div>
                )}
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialog 3: Comprehensive pricing calculator estimator widget modal */}
      <AnimatePresence>
        {quoteModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0b1c30]/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-100"
            >
              <button 
                onClick={() => setQuoteModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full bg-slate-50"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold text-[#f97316] uppercase font-display tracking-widest block">Technical Pricing Widget</span>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-primary mt-1">Waterproofing Project Quote Estimator</h3>
                  <p className="text-xs text-slate-500">Formulated on standard Bangalore rates with genuine Nerolac polymer volumes.</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Select Treatment Target</label>
                    <select 
                      value={calcService}
                      onChange={(e) => setCalcService(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 font-medium"
                    >
                      <option value="Terrace Coating">Terrace Multi-Coat Schutz</option>
                      <option value="Bathroom Sealing">Sunken Bathroom Seal Grout</option>
                      <option value="Water Tank Lining">Potable Water Tank Lining</option>
                      <option value="Structural Repair">Chemical Injection Grout Repair</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Damage Leak Severity</label>
                    <select 
                      value={calcSeverity}
                      onChange={(e) => setCalcSeverity(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 font-medium"
                    >
                      <option value="Minor Cracks">Minor: Paint peeling, wet circles</option>
                      <option value="Dampness/Moisture">Moderate: Constant mold smell, wet concrete</option>
                      <option value="Severe Leakage">Severe: Ongoing water stream drips</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-semibold uppercase text-slate-600">Total Slab Area Size</label>
                    <span className="text-sm font-bold text-slate-800">{calcSqft} Sq Ft</span>
                  </div>
                  <input 
                    type="range" 
                    min={100}
                    max={6000}
                    step={50}
                    value={calcSqft}
                    onChange={(e) => setCalcSqft(Number(e.target.value))}
                    className="w-full accent-[#004481] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>100 Sq Ft (sunken area)</span>
                    <span>1,500 Sq Ft (std terrace)</span>
                    <span>6,000 Sq Ft (commercial layout)</span>
                  </div>
                </div>

                {/* Calculation breakdown report */}
                <div className="bg-[#f8f9ff] border border-primary/10 rounded-xl p-5 space-y-4">
                  <h4 className="font-semibold text-xs text-primary uppercase tracking-wider font-display">Calculated Pricing Formula:</h4>
                  
                  <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 border-b border-slate-200/60 pb-3.5 text-xs sm:text-sm text-slate-600">
                    <div className="flex justify-between">
                      <span>Rate Base Per Sqft:</span>
                      <strong className="text-slate-800">
                        ₹{calcService === 'Terrace Coating' ? 45 : calcService === 'Bathroom Sealing' ? 65 : calcService === 'Water Tank Lining' ? 55 : 80}/sqft
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Severity Weight Multiplier:</span>
                      <strong className="text-slate-800">
                        x{calcSeverity === 'Minor Cracks' ? 0.85 : calcSeverity === 'Severe Leakage' ? 1.35 : 1.0}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Nerolac Pure Materials:</span>
                      <strong className="text-slate-800">₹{estimate.material.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Safety Labor Overhead:</span>
                      <strong className="text-slate-800">₹{estimate.labor.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-1.5">
                    <div>
                      <span className="block text-[#f97316] font-bold text-xs uppercase tracking-wide">Rough Total Sum Estimated:</span>
                      <span className="text-[10px] text-slate-400">Inclusively of all initial polymer formulations.</span>
                    </div>
                    <span className="text-2xl sm:text-3xl font-display font-bold text-primary">₹{estimate.total.toLocaleString('en-IN')}*</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-xs sm:text-sm text-slate-800">Included Nerolac System Benefits:</h4>
                  <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-600 shrink-0" /> Free moisture mapping scan worth ₹1,500</span>
                    <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-600 shrink-0" /> Stamp-signed {estimate.warrantyYears}-Year assured warranty certificate</span>
                    <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-600 shrink-0" /> No hidden execution or transport overheads</span>
                    <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-600 shrink-0" /> {estimate.timelineDays} Days certified curing timeline</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex gap-3">
                  <button 
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        service: calcService,
                        sqft: calcSqft,
                        message: `Submitting request for cost calculation quote: ₹${estimate.total.toLocaleString('en-IN')} average quote calculated.`
                      }));
                      setQuoteModalOpen(false);
                      setInspectionModalOpen(true);
                    }}
                    className="flex-grow bg-[#004481] hover:bg-[#002f5c] text-white py-3.5 rounded-xl font-semibold text-sm transition-transform"
                  >
                    Lock This Est Quote & Schedule Damage Check
                  </button>
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* --- SIMULATED CLIENT-SIDE WHATSAPP CHAT IN-APP WIDGET OVERLAY --- */}
      
      {/* WhatsApp Button Indicator */}
      <button 
        onClick={() => setChatOpen(prev => !prev)}
        className="fixed bottom-6 right-6 z-[100] w-14 h-14 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-105 transition-transform duration-300 floating cursor-pointer ring-4 ring-[#25D366]/40"
      >
        <svg fill="white" height="28" viewBox="0 0 24 24" width="28" xmlns="http://www.w3.org/2000/svg">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.246 2.248 3.484 5.232 3.484 8.412 0 6.556-5.338 11.892-11.893 11.892-1.997-.001-3.951-.5-5.688-1.448l-6.309 1.656zm6.29-4.139c1.52.907 3.016 1.385 4.767 1.386 5.449 0 9.882-4.433 9.882-9.886 0-2.641-1.03-5.123-2.903-6.996-1.871-1.873-4.353-2.903-6.985-2.903-5.452 0-9.886 4.434-9.886 9.888 0 1.774.479 3.29 1.401 4.793l-.998 3.645 3.722-.977zm11.308-6.611c-.31-.156-1.835-.905-2.112-1.006-.277-.101-.479-.151-.68.151-.201.302-.777 1.006-.952 1.208-.175.202-.35.227-.66.071-.31-.156-1.31-.482-2.496-1.54-.919-.821-1.539-1.834-1.72-2.138-.182-.303-.02-.467.135-.621.14-.14.31-.363.466-.546.156-.182.208-.312.312-.52.103-.207.051-.389-.026-.541-.077-.152-.68-1.637-.932-2.247-.244-.595-.494-.515-.68-.525l-.579-.009c-.201 0-.528.076-.804.377-.277.302-1.056 1.031-1.056 2.516 0 1.485 1.082 2.92 1.232 3.122.152.201 2.13 3.251 5.16 4.56.72.311 1.281.496 1.719.635.723.23 1.38.197 1.899.12.579-.087 1.835-.75 2.094-1.472.26-.722.26-1.341.181-1.472-.078-.131-.284-.21-.594-.366z"></path>
        </svg>
      </button>

      {/* WhatsApp Chat Box Popup */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-[100] w-[340px] sm:w-[380px] bg-[#e5ddd5] rounded-2xl shadow-2xl overflow-hidden border border-[#25D366]/20 flex flex-col h-[500px]"
          >
            {/* Header */}
            <div className="bg-[#075e54] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-white/15 relative shrink-0">
                  <Image 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuASbbCoBfzbSlkweNaER_-hOxfSvNdLH02oOySUjTATGJi_R1DuTkwOO93jlbZ6d0dQiWtVy6ocPH_mxBYSzosOf6-s-pqkRNkBs3SDER9Gmv4IjUsi4Y6h3A13B3VgaApakub9V2GT303PwAms537OTYQzrk_5icwAeQ606NWFo7qUQSGMawolaTHaHefL8FPhz0-2pSsX-cmxXRYVvm3WMSC_OBDGPVsQFgX5qkGFI18rbDb9u4wszmd25Y241wOmaJRBkusIFIck"
                    alt="One Stop Solution Chat Support Logo"
                    width={40}
                    height={40}
                    className="object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h4 className="font-semibold text-xs sm:text-sm font-display leading-tight">One Stop Solution Support</h4>
                  <p className="text-[10px] text-emerald-200">● Online (Replies instantly)</p>
                </div>
              </div>
              <button 
                onClick={() => setChatOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Body messages area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {chatMessages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`max-w-[80%] rounded-xl px-3.5 py-2 text-xs leading-relaxed shadow-sm flex flex-col gap-1 ${
                    msg.sender === 'bot' 
                      ? 'bg-white text-slate-800 self-start rounded-tl-none' 
                      : 'bg-[#dcf8c6] text-slate-800 self-end rounded-tr-none'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span className="text-[9px] text-slate-400 self-end">{msg.time}</span>
                </div>
              ))}

              {isTyping && (
                <div className="bg-white text-slate-800 self-start rounded-xl rounded-tl-none px-3 py-1.5 text-xs shadow-sm">
                  <span className="animate-pulse">Typing specialist advice...</span>
                </div>
              )}
            </div>

            {/* Sticky suggested help pre-defined prompts */}
            <div className="bg-slate-50 border-t border-slate-200 p-2.5 space-y-1.5 shrink-0">
              <span className="text-[10px] font-bold text-slate-400 block px-1">Common Questions in Bangalore:</span>
              <div className="flex flex-wrap gap-1.5">
                <button 
                  onClick={() => triggerBotReply(
                    "I want a quick price quote estimation.", 
                    "Slabs generally range from ₹35 to ₹80 per sq ft depending on moisture density. Open our handy 'Pricing Calculator' using the button on the screen to calculate your total surface fee instantly!"
                  )}
                  className="bg-white border border-slate-200 hover:border-primary px-2.5 py-1 rounded-full text-[10px] text-slate-600 font-semibold"
                >
                  Estimations Calculator?
                </button>
                <button 
                  onClick={() => triggerBotReply(
                    "What warranty is provided?", 
                    "We stamp-sign a Nerolac authorized written warranty on paper! Up to 10 years for terrace PU coating sheets & 5 years for sunken shower slabs."
                  )}
                  className="bg-white border border-slate-200 hover:border-primary px-2.5 py-1 rounded-full text-[10px] text-slate-600 font-semibold"
                >
                  Service Warranty?
                </button>
                <button 
                  onClick={() => triggerBotReply(
                    "How to secure a free damage inspection?", 
                    "We route structural engineers with thermal scanning cameras inside Bangalore completely for free. Click 'Book Inspection' in the box on the website to schedule your slots immediately."
                  )}
                  className="bg-white border border-slate-200 hover:border-primary px-2.5 py-1 rounded-full text-[10px] text-slate-600 font-semibold"
                >
                  Free Inspection?
                </button>
              </div>
            </div>

            {/* Message input */}
            <div className="bg-[#f0f0f0] p-2 flex items-center gap-2 border-t border-slate-200 shrink-0">
              <input 
                type="text" 
                placeholder="Type your leakage concern..." 
                disabled
                className="flex-grow bg-white rounded-full border border-slate-300 px-3 py-1.5 text-xs focus:outline-none"
              />
              <button 
                onClick={() => {
                  setChatOpen(false);
                  setInspectionModalOpen(true);
                }}
                className="bg-[#075e54] text-white p-2 rounded-full hover:bg-[#064e45] text-xs font-semibold shrink-0"
              >
                Book
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
