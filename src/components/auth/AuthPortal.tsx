import React, { useEffect, useState } from 'react';
import { Camera, Check, Lock, QrCode, RefreshCw, Upload, Zap } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useLiveClock } from '../../services/publicApis';
import { BrandLogo } from '../shared/BrandLogo';
import { ThemeToggleButton } from '../shared/FloatingControls';
import { DrinkArt } from '../DrinkArt';

type RoleChoice = 'customer' | 'staff' | 'admin';
type StaffMethod = 'password' | 'scan-id';
type VerificationStage =
  | 'credentials'
  | 'scan-upload'
  | 'id-verified'
  | 'selfie-camera'
  | 'selfie-review'
  | 'logged-in';

export const AuthPortal: React.FC = () => {
  const { authDefaultRole, setPortal, recordStaffClockIn } = useStore();
  const clock = useLiveClock();

  const [role, setRole] = useState<RoleChoice>(authDefaultRole);
  const [staffMethod, setStaffMethod] = useState<StaffMethod>('password');
  const [stage, setStage] = useState<VerificationStage>('credentials');
  const [email, setEmail] = useState('customer@bigdhub.cafe');
  const [password, setPassword] = useState('••••••••');
  const [flashOn, setFlashOn] = useState(false);

  useEffect(() => {
    setRole(authDefaultRole);
    setStage('credentials');
    setStaffMethod('password');
    if (authDefaultRole === 'customer') setEmail('customer@bigdhub.cafe');
    if (authDefaultRole === 'staff') setEmail('staff@bigdhub.cafe');
    if (authDefaultRole === 'admin') setEmail('admin@bigdhub.cafe');
  }, [authDefaultRole]);

  const handleRoleSwitch = (nextRole: RoleChoice) => {
    setRole(nextRole);
    setStage('credentials');
    if (nextRole === 'customer') setEmail('customer@bigdhub.cafe');
    if (nextRole === 'staff') setEmail('staff@bigdhub.cafe');
    if (nextRole === 'admin') setEmail('admin@bigdhub.cafe');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'customer') {
      setPortal('customer');
    } else if (role === 'staff') {
      recordStaffClockIn('password');
      setPortal('staff');
    } else {
      setPortal('admin');
    }
  };

  const capturedTime = clock.formattedShortTime;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bd-canvas">
      {/* Left 50% Brand Showcase Hero (Top Banner on Mobile) */}
      <div className="relative md:w-1/2 bg-[#121216] text-white p-6 sm:p-10 md:p-14 flex flex-col justify-between overflow-hidden border-b md:border-b-0 md:border-r border-amber-400/20">
        {/* Signature Big D. Chalkboard Amber Spotlight */}
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #f5a623 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-24 -right-16 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #f59e0b 0%, transparent 70%)' }}
        />

        {/* Top Row: Official Logo + Mobile Circular Theme Toggle */}
        <div className="relative z-10 flex items-center justify-between">
          <BrandLogo forceDarkSurface />
          <div className="md:hidden">
            <ThemeToggleButton mobileCircleOnly />
          </div>
        </div>

        {/* Center Headline */}
        <div className="relative z-10 my-8 md:my-0 space-y-4 max-w-lg">
          <p className="text-amber-400 font-display font-bold italic text-sm sm:text-base">
            “Happiness starts here...”
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05]">
            Brewed fresh.
            <br />
            <span className="text-amber-400">Crafted your way.</span>
          </h1>
          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
            Cream cheese milk teas, espresso extractions, frappes, snacks &amp; rice meals across
            four official Big D. Coffee &amp; Tea Hub branches in Santa Rosa, Cabuyao &amp; Taguig.
          </p>
        </div>

        {/* Bottom Signature Drink & Snack Art */}
        <div className="relative z-10 flex items-center gap-4 pt-2">
          <DrinkArt
            visual={{
              primary: '#754621',
              secondary: '#c98e54',
              foam: '#f2e2c4',
              hasPearls: true,
              imageUrl: '/assets/uno-menu/ccmt-okinawa-graham.png',
              modelUrl: '/assets/models/ccmt-okinawa-graham.glb',
              kind: 'milktea',
            }}
            size="lg"
          />
          <DrinkArt
            visual={{
              primary: '#8c5223',
              secondary: '#efe2d1',
              foam: '#f5a623',
              imageUrl: '/assets/uno-menu/ce-caramel-macchiato.png',
              modelUrl: '/assets/models/ce-caramel-macchiato.glb',
              kind: 'coffee-iced',
            }}
            size="md"
          />
          <DrinkArt
            visual={{
              primary: '#d98a16',
              secondary: '#fbd157',
              imageUrl: '/assets/uno-menu/sn-french-fries.png',
              modelUrl: '/assets/models/sn-french-fries.glb',
              kind: 'fries',
            }}
            size="md"
          />
        </div>
      </div>

      {/* Right 50% Interactive Auth & Staff Attendance Verification Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 md:p-14">
        <div className="w-full max-w-[420px] space-y-6">
          {/* STAGE: CREDENTIALS OR SCAN ID (CAMERA / UPLOAD) */}
          {(stage === 'credentials' || stage === 'scan-upload') && (
            <>
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-extrabold tracking-tight">
                  {role === 'staff' && staffMethod === 'scan-id' ? 'Scan your ID' : 'Welcome back'}
                </h2>
                <p className="text-sm bd-text-muted leading-relaxed">
                  {role === 'staff' && staffMethod === 'scan-id'
                    ? stage === 'scan-upload'
                      ? 'Upload a photo or screenshot of your Big D. staff ID QR code.'
                      : 'Hold your staff ID QR code up to the camera and you are logged in automatically.'
                    : 'Order Juts or Daks drinks and snacks, track your delivery, and collect Big D. Points.'}
                </p>
              </div>

              {/* 3-Tab Role Switcher */}
              <div className="grid grid-cols-3 gap-2.5">
                {(['customer', 'staff', 'admin'] as const).map((r) => {
                  const active = role === r;
                  const label = r === 'customer' ? 'Customer' : r === 'staff' ? 'Staff' : 'Admin';
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRoleSwitch(r)}
                      className={`py-2.5 px-3 rounded-xl text-sm transition-all cursor-pointer ${
                        active ? 'bd-pill-active' : 'bd-pill'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Staff Mode Sub-Toggle: Password vs Scan ID */}
              {role === 'staff' && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bd-card">
                  <button
                    type="button"
                    onClick={() => {
                      setStaffMethod('password');
                      setStage('credentials');
                    }}
                    className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      staffMethod === 'password'
                        ? 'bg-[#23232b] text-white shadow-sm'
                        : 'bd-text-muted hover:text-amber-400'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Password</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStaffMethod('scan-id');
                      setStage('credentials');
                    }}
                    className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      staffMethod === 'scan-id'
                        ? 'bg-[#23232b] text-white shadow-sm'
                        : 'bd-text-muted hover:text-amber-400'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Scan ID</span>
                  </button>
                </div>
              )}

              {/* Standard Password Form */}
              {(role !== 'staff' || staffMethod === 'password') && (
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold bd-text-muted block">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bd-input rounded-xl px-4 py-3 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold bd-text-muted block">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bd-input rounded-xl px-4 py-3 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bd-btn-primary text-sm font-extrabold shadow-lg shadow-amber-400/15 cursor-pointer"
                  >
                    Log in as {role === 'customer' ? 'Customer' : role === 'staff' ? 'Staff' : 'Admin'}
                  </button>

                  <p className="text-xs bd-text-muted">
                    Sample sign-in. Any entry works in this design.
                  </p>
                </form>
              )}

              {/* Staff Scan ID — Camera View */}
              {role === 'staff' && staffMethod === 'scan-id' && stage === 'credentials' && (
                <div className="space-y-4">
                  <div
                    onClick={() => setStage('id-verified')}
                    title="Click to simulate QR scan"
                    className="relative h-60 rounded-2xl bg-[#141619] border border-white/15 overflow-hidden flex items-center justify-center cursor-pointer group"
                  >
                    {/* Top Pills */}
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-semibold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Camera on</span>
                    </div>
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFlashOn((f) => !f);
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                          flashOn ? 'bg-amber-400 text-zinc-950' : 'bg-black/65 text-white'
                        }`}
                      >
                        <Zap className="w-3 h-3 inline mr-0.5" />
                        Flash
                      </button>
                      <span className="px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-semibold">
                        Flip
                      </span>
                    </div>

                    {/* QR Viewfinder Frame */}
                    <div className="relative w-36 h-36 flex items-center justify-center">
                      <div className="absolute top-0 left-0 w-6 h-6 border-t-3 border-l-3 border-white rounded-tl-md" />
                      <div className="absolute top-0 right-0 w-6 h-6 border-t-3 border-r-3 border-white rounded-tr-md" />
                      <div className="absolute bottom-0 left-0 w-6 h-6 border-b-3 border-l-3 border-white rounded-bl-md" />
                      <div className="absolute bottom-0 right-0 w-6 h-6 border-b-3 border-r-3 border-white rounded-br-md" />
                      <div className="w-24 h-24 rounded-xl bg-white p-2 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                        <QrCode className="w-full h-full text-zinc-950" />
                      </div>
                      {/* Glowing Scan Line */}
                      <div className="absolute inset-x-0 top-1/2 h-0.5 bg-amber-400 shadow-[0_0_12px_#f5a623]" />
                    </div>

                    <div className="absolute bottom-3 px-3 py-1 rounded-full bg-black/70 text-white text-[11px] font-medium">
                      Align the QR code inside the frame
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStage('scan-upload')}
                    className="w-full py-3 rounded-full bd-btn-secondary text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload QR image</span>
                  </button>

                  <p className="text-xs bd-text-muted">
                    Sample scan. Tap the camera view to simulate a successful scan.
                  </p>
                </div>
              )}

              {/* Staff Scan ID — Upload QR Image Preview */}
              {role === 'staff' && staffMethod === 'scan-id' && stage === 'scan-upload' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border-2 border-dashed bd-divider p-6 flex flex-col items-center text-center space-y-2.5 bd-card">
                    <div className="w-28 h-28 rounded-xl bg-white p-3 shadow-md flex items-center justify-center">
                      <QrCode className="w-full h-full text-zinc-950" />
                    </div>
                    <p className="font-bold text-sm">staff-id-qr.png</p>
                    <p className="text-xs text-emerald-500 font-semibold">
                      ✓ QR code detected · 184 KB
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStage('id-verified')}
                    className="w-full py-3.5 rounded-full bd-btn-primary text-sm cursor-pointer"
                  >
                    Scan this image
                  </button>

                  <button
                    type="button"
                    onClick={() => setStage('scan-upload')}
                    className="w-full py-3 rounded-full bd-btn-secondary text-sm cursor-pointer"
                  >
                    Choose another image
                  </button>

                  <button
                    type="button"
                    onClick={() => setStage('credentials')}
                    className="w-full text-center text-xs font-bold text-amber-500 hover:underline cursor-pointer"
                  >
                    Use camera instead
                  </button>
                </div>
              )}
            </>
          )}

          {/* STAGE 2: ID VERIFIED (Step 1 of 2) */}
          {stage === 'id-verified' && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="font-display text-3xl font-extrabold">ID verified</h2>
                <p className="text-sm bd-text-muted">
                  Step 1 of 2 · ID checked. Next, take a quick selfie so we can confirm it is really
                  you.
                </p>
              </div>

              <div className="rounded-2xl bd-card p-6 flex flex-col items-center text-center space-y-2.5">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/35 flex items-center justify-center">
                  <Check className="w-7 h-7 stroke-[2.6]" />
                </div>
                <h3 className="font-display text-xl font-bold">Rico Santos</h3>
                <p className="text-xs bd-text-muted">Barista &amp; Kitchen · Santa Rosa Hub</p>
                <span className="px-3 py-1 rounded-full text-xs font-bold bd-badge-emerald">
                  Staff ID verified via QR
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="h-1.5 rounded-full bd-inset overflow-hidden">
                  <div className="w-1/2 h-full bg-amber-400 rounded-full" />
                </div>
                <p className="text-xs bd-text-muted">Step 1 of 2 · Selfie check is next</p>
              </div>

              <button
                type="button"
                onClick={() => setStage('selfie-camera')}
                className="w-full py-3.5 rounded-full bd-btn-primary text-sm cursor-pointer"
              >
                Continue to selfie check
              </button>
            </div>
          )}

          {/* STAGE 3A: SELFIE CHECK (CAMERA) */}
          {stage === 'selfie-camera' && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="font-display text-3xl font-extrabold">Take a selfie</h2>
                <p className="text-sm bd-text-muted">
                  Face the camera in good light. Your selfie is saved with today&apos;s attendance.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="h-1.5 rounded-full bd-inset overflow-hidden">
                  <div className="w-full h-full bg-amber-400 rounded-full" />
                </div>
                <p className="text-xs bd-text-muted">Step 2 of 2 · Selfie check</p>
              </div>

              <div
                onClick={() => setStage('selfie-review')}
                className="relative h-64 rounded-2xl bg-[#181c20] border border-white/15 flex flex-col items-center justify-center overflow-hidden cursor-pointer"
              >
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Front camera</span>
                </div>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-semibold">
                  Flip
                </span>

                {/* Dashed Face Alignment Oval + Silhouette */}
                <div className="w-36 h-44 rounded-full border-2 border-dashed border-amber-400/65 flex flex-col items-center justify-end overflow-hidden pb-1">
                  <div className="w-16 h-16 rounded-full bg-zinc-500/50 mb-2" />
                  <div className="w-28 h-14 rounded-t-full bg-zinc-500/40" />
                </div>

                <div className="absolute bottom-3 px-3 py-1 rounded-full bg-black/75 text-white text-[11px] font-medium">
                  Center your face in the oval
                </div>
              </div>

              {/* Shutter Button */}
              <div className="flex flex-col items-center space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => setStage('selfie-review')}
                  aria-label="Capture selfie"
                  className="w-16 h-16 rounded-full border-3 border-amber-400 p-1 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                >
                  <span className="w-full h-full rounded-full bg-amber-400 block" />
                </button>
                <span className="text-xs font-semibold">Tap to take selfie</span>
                <p className="text-[11px] bd-text-muted text-center max-w-xs">
                  Taken live with the front camera. Gallery uploads are not accepted here.
                </p>
              </div>
            </div>
          )}

          {/* STAGE 3B: SELFIE CHECK (REVIEW) */}
          {stage === 'selfie-review' && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="font-display text-3xl font-extrabold">Looks good?</h2>
                <p className="text-sm bd-text-muted">
                  Make sure your face is clear. We compare it with the photo on your staff ID.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="h-1.5 rounded-full bd-inset overflow-hidden">
                  <div className="w-full h-full bg-amber-400 rounded-full" />
                </div>
                <p className="text-xs bd-text-muted">Step 2 of 2 · Review selfie</p>
              </div>

              <div className="relative h-60 rounded-2xl bg-gradient-to-b from-zinc-700 to-zinc-800 border bd-divider flex flex-col items-center justify-end overflow-hidden">
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Captured {capturedTime}</span>
                </div>
                <div className="w-20 h-20 rounded-full bg-amber-200/85 mb-2" />
                <div className="w-36 h-20 rounded-t-full bg-amber-500/75" />
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setStage('logged-in')}
                  className="w-full py-3.5 rounded-full bd-btn-primary text-sm cursor-pointer"
                >
                  Submit for attendance
                </button>
                <button
                  type="button"
                  onClick={() => setStage('selfie-camera')}
                  className="w-full py-3 rounded-full bd-btn-secondary text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Retake selfie</span>
                </button>
              </div>
            </div>
          )}

          {/* STAGE 4: YOU ARE IN (ATTENDANCE RECORDED) */}
          {stage === 'logged-in' && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="font-display text-3xl font-extrabold">You are in</h2>
                <p className="text-sm bd-text-muted">
                  Attendance recorded. Have a great shift, Rico.
                </p>
              </div>

              <div className="rounded-2xl bd-card p-6 flex flex-col items-center text-center space-y-2">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/35 flex items-center justify-center">
                  <Check className="w-7 h-7 stroke-[2.6]" />
                </div>
                <h3 className="font-display text-xl font-bold">Rico Santos</h3>
                <p className="text-xs bd-text-muted">Barista &amp; Kitchen · Santa Rosa Hub</p>
                <span className="px-3 py-1 rounded-full text-xs font-bold bd-badge-emerald">
                  Staff ID verified via QR
                </span>
              </div>

              <div className="rounded-2xl bd-card divide-y bd-divider text-sm">
                <div className="px-4 py-3 flex items-center justify-between">
                  <span className="bd-text-muted flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" /> ID check
                  </span>
                  <span className="font-bold">QR verified</span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <span className="bd-text-muted flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" /> Selfie
                  </span>
                  <span className="font-bold">Submitted for review</span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <span className="bd-text-muted flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" /> Attendance
                  </span>
                  <span className="font-bold">Clocked in {capturedTime}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  recordStaffClockIn('qr');
                  setPortal('staff');
                }}
                className="w-full py-3.5 rounded-full bd-btn-primary text-sm cursor-pointer"
              >
                Continue to Orders
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
