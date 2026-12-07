import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronRight,
  ClipboardList,
  MapPin,
  Network,
  Plus,
  ShieldAlert,
  Sparkles,
  Star,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { AdminScreen, AttendanceRecord, StaffMember } from '../../types/menu';
import { useStore } from '../../context/StoreContext';
import { useLiveClock } from '../../services/publicApis';

// ============================================================================
// A5 / Am5: STAFF & ROLES
// ============================================================================
export const AdminStaffRolesView: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  const {
    staffMembers,
    inviteStaffMember,
    approvePendingStaff,
    setAdminScreen,
    pushToast,
  } = useStore();

  const [roleFilter, setRoleFilter] = useState<'all' | StaffMember['roleGroup']>('all');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invName, setInvName] = useState('');
  const [invEmail, setInvEmail] = useState('');
  const [invBranch, setInvBranch] = useState('Santa Rosa Hub');
  const [invRole, setInvRole] = useState<StaffMember['roleGroup']>('Cashier');

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return staffMembers.filter((s) => {
      if (roleFilter !== 'all' && s.roleGroup !== roleFilter) return false;
      if (q && !`${s.name} ${s.email} ${s.branch} ${s.role}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [staffMembers, roleFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">Staff &amp; roles</h1>
          <p className="text-sm bd-text-muted mt-1">
            27 staff across 4 branches · 5 roles · schedules, approvals and permissions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAdminScreen('attendance')}
            className="px-4 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
          >
            Attendance &amp; Selfies
          </button>
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Invite staff</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            ACTIVE STAFF
          </p>
          <p className="font-display text-3xl font-black">27</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +2 this month
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            ON SHIFT NOW
          </p>
          <p className="font-display text-3xl font-black">11</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            5 · 4 · 2 by branch
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            PENDING APPROVALS
          </p>
          <p className="font-display text-3xl font-black">3</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-amber">
            Needs your review
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            OVERTIME THIS WEEK
          </p>
          <p className="font-display text-3xl font-black">14h 20m</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-rose">
            +2h 10m vs last wk
          </span>
        </div>
      </div>

      {/* Role Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: 'All 27' },
            { id: 'Admin', label: 'Admin 1' },
            { id: 'Manager', label: 'Manager 3' },
            { id: 'Cashier', label: 'Cashier 8' },
            { id: 'Kitchen', label: 'Barista & Kitchen 12' },
            { id: 'Rider', label: 'Rider 3' },
          ] as const
        ).map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setRoleFilter(r.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
              roleFilter === r.id ? 'bd-pill-active' : 'bd-pill'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Staff Directory */}
      <div className="rounded-[20px] bd-card overflow-hidden">
        <div className="px-5 py-4 border-b bd-divider">
          <h2 className="font-display text-lg font-extrabold">Staff directory</h2>
          <p className="text-xs bd-text-muted">
            Showing {filteredStaff.length} of 27 · sorted by branch
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="hidden md:table-header-group text-[11px] uppercase bd-text-muted border-b bd-divider">
              <tr>
                <th className="py-3 pl-5">Staff</th>
                <th className="py-3">Role</th>
                <th className="py-3">Branch</th>
                <th className="py-3">Type</th>
                <th className="py-3">Shift Today</th>
                <th className="py-3">Hours / Week</th>
                <th className="py-3 pr-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y bd-divider">
              {filteredStaff.map((st) => (
                <tr key={st.id} className="block md:table-row px-4 py-3 md:p-0">
                  <td className="block md:table-cell md:py-3.5 md:pl-5">
                    <div className="flex items-center justify-between md:justify-start gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-9 h-9 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                          style={{ backgroundColor: st.avatarColor }}
                        >
                          {st.initials}
                        </span>
                        <div>
                          <p className="font-bold">{st.name}</p>
                          <p className="text-xs bd-text-muted">
                            <span className="md:hidden">
                              {st.role} · {st.branch}
                            </span>
                            <span className="hidden md:inline">{st.email}</span>
                          </p>
                        </div>
                      </div>

                      <span
                        className={`md:hidden px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          st.status === 'On shift'
                            ? 'bd-badge-emerald'
                            : st.status === 'Pending' || st.status === 'Emergency leave'
                            ? 'bd-badge-amber'
                            : 'bd-inset'
                        }`}
                      >
                        {st.status}
                      </span>
                    </div>
                  </td>
                  <td className="hidden md:table-cell py-3.5">{st.role}</td>
                  <td className="hidden md:table-cell py-3.5">{st.branch}</td>
                  <td className="hidden md:table-cell py-3.5">{st.employmentType}</td>
                  <td className="hidden md:table-cell py-3.5 text-xs">{st.shiftToday}</td>
                  <td className="hidden md:table-cell py-3.5 font-mono-num">
                    {st.hoursWeek > 0 ? `${st.hoursWeek}h` : '—'}
                  </td>
                  <td className="hidden md:table-cell py-3.5 pr-5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        st.status === 'On shift'
                          ? 'bd-badge-emerald'
                          : st.status === 'Pending' || st.status === 'Emergency leave'
                          ? 'bd-badge-amber'
                          : 'bd-inset'
                      }`}
                    >
                      {st.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom 3-Column Grid: Pending Approvals + Role Permissions + Overtime Watch */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Pending Approvals */}
        <div className="rounded-[20px] bd-card p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-base">Pending approvals</h3>
            <span className="w-6 h-6 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center">
              3
            </span>
          </div>

          {staffMembers
            .filter((s) => s.status === 'Pending')
            .map((p) => (
              <div key={p.id} className="rounded-2xl bd-inset p-3.5 space-y-2">
                <p className="font-bold text-sm">{p.name} · New staff account</p>
                <p className="text-xs bd-text-muted">{p.branch} · requested Cashier role</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => approvePendingStaff(p.id)}
                    className="px-3.5 py-1.5 rounded-full bd-btn-primary text-xs cursor-pointer"
                  >
                    Assign role
                  </button>
                  <button
                    type="button"
                    onClick={() => pushToast({ title: 'Declined request', tone: 'amber' })}
                    className="px-3.5 py-1.5 rounded-full bd-btn-secondary text-xs cursor-pointer"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}

          <div className="rounded-2xl bd-inset p-3.5 space-y-2">
            <p className="font-bold text-sm">Rico S. · Emergency leave</p>
            <p className="text-xs bd-text-muted">Santa Rosa Hub · family emergency</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => pushToast({ title: 'Emergency leave approved', tone: 'emerald' })}
                className="px-3.5 py-1.5 rounded-full bd-btn-primary text-xs cursor-pointer"
              >
                Approve
              </button>
              <button
                type="button"
                className="px-3.5 py-1.5 rounded-full bd-btn-secondary text-xs cursor-pointer"
              >
                Decline
              </button>
            </div>
          </div>
        </div>

        {/* Role Permissions Matrix */}
        <div className="rounded-[20px] bd-card p-5 space-y-3.5 overflow-x-auto">
          <div>
            <h3 className="font-display font-extrabold text-base">Role permissions</h3>
            <p className="text-xs bd-text-muted">Who can do what</p>
          </div>

          <table className="w-full text-xs">
            <thead className="bd-text-muted border-b bd-divider">
              <tr>
                <th className="py-2 text-left">PERMISSION</th>
                <th className="py-2">ADM</th>
                <th className="py-2">MGR</th>
                <th className="py-2">CSH</th>
                <th className="py-2">KIT</th>
                <th className="py-2">RDR</th>
              </tr>
            </thead>
            <tbody className="divide-y bd-divider text-center">
              {[
                { label: 'View orders', m: [1, 1, 1, 1, 1] },
                { label: 'Update orders', m: [1, 1, 1, 1, 1] },
                { label: 'Menu & prices', m: [1, 1, 0, 0, 0] },
                { label: 'Approve refunds', m: [1, 1, 0, 0, 0] },
                { label: 'Staff & roles', m: [1, 0, 0, 0, 0] },
                { label: 'View reports', m: [1, 1, 0, 0, 0] },
                { label: 'Adjust points', m: [1, 0, 0, 0, 0] },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="py-2.5 text-left font-medium">{row.label}</td>
                  {row.m.map((v, i) => (
                    <td key={i} className="py-2.5">
                      {v ? (
                        <span className="text-emerald-500 font-extrabold">✓</span>
                      ) : (
                        <span className="bd-text-muted">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Overtime Watch */}
        <div className="rounded-[20px] bd-card p-5 space-y-4">
          <div>
            <h3 className="font-display font-extrabold text-base">Overtime watch</h3>
            <p className="text-xs bd-text-muted">This week · limit 40h full-time</p>
          </div>

          <div className="space-y-3.5 text-xs">
            {[
              { name: 'Dan Perez', sub: '41h of 40h · Katapatan Hub', tag: '+1h 00m', cls: 'bd-badge-rose', bar: 'bg-rose-500', pct: 100 },
              { name: 'Jun Dizon', sub: '40h of 40h · Santa Rosa Hub', tag: 'At limit', cls: 'bd-badge-amber', bar: 'bg-amber-400', pct: 100 },
              { name: 'Rica Santos', sub: '38h of 40h · Santa Rosa Hub', tag: '2h left', cls: 'bd-badge-emerald', bar: 'bg-emerald-500', pct: 95 },
              { name: 'Lea Villanueva', sub: '36h of 40h · Taguig Hub', tag: '4h left', cls: 'bd-badge-emerald', bar: 'bg-emerald-500', pct: 90 },
            ].map((ot) => (
              <div key={ot.name} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold">{ot.name}</p>
                    <p className="bd-text-muted">{ot.sub}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-bold ${ot.cls}`}>{ot.tag}</span>
                </div>
                <div className="h-1.5 rounded-full bd-inset overflow-hidden">
                  <div style={{ width: `${ot.pct}%` }} className={`h-full rounded-full ${ot.bar}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Invite Staff Modal */}
      {inviteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setInviteOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              inviteStaffMember(invName, invEmail, invBranch, invRole);
              setInvName('');
              setInvEmail('');
              setInviteOpen(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bd-card p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Invite staff member</h3>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="p-1.5 rounded-full bd-inset cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              value={invName}
              onChange={(e) => setInvName(e.target.value)}
              placeholder="Full name"
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
            <input
              type="email"
              required
              value={invEmail}
              onChange={(e) => setInvEmail(e.target.value)}
              placeholder="Email (e.g. alex@bigdhub.cafe)"
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
            <select
              value={invBranch}
              onChange={(e) => setInvBranch(e.target.value)}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            >
              <option>Santa Rosa Hub</option>
              <option>Uno Cabuyao Hub</option>
              <option>Katapatan Hub</option>
              <option>Taguig Hub</option>
            </select>
            <select
              value={invRole}
              onChange={(e) => setInvRole(e.target.value as StaffMember['roleGroup'])}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            >
              <option value="Cashier">Cashier</option>
              <option value="Kitchen">Barista &amp; Kitchen</option>
              <option value="Manager">Manager</option>
              <option value="Rider">Rider</option>
            </select>

            <button
              type="submit"
              className="w-full py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
            >
              Send invite
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// A10: ADMIN ATTENDANCE & CLOCK-IN VERIFICATION
// ============================================================================
export const AdminAttendanceView: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  const {
    attendanceRecords,
    setSelectedSelfieId,
    setAdminScreen,
    pushToast,
  } = useStore();
  const clock = useLiveClock();

  const [filter, setFilter] = useState<'all' | AttendanceRecord['result']>('all');
  const [requireSelfie, setRequireSelfie] = useState(true);
  const [blockAfter3, setBlockAfter3] = useState(true);

  const flaggedRecords = attendanceRecords.filter((r) => r.result !== 'Verified');

  const visibleRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attendanceRecords.filter((r) => {
      if (filter !== 'all' && r.result !== filter) return false;
      if (q && !`${r.staffName} ${r.branch} ${r.result}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [attendanceRecords, filter, searchQuery]);

  const openReview = (id: string) => {
    setSelectedSelfieId(id);
    setAdminScreen('selfie-review');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">Attendance</h1>
          <p className="text-sm bd-text-muted mt-1">
            {clock.formattedDate} · {clock.formattedTime} PHT · {attendanceRecords.length} clock-ins
            · every selfie is checked against the staff ID photo
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (flaggedRecords[0]) openReview(flaggedRecords[0].id);
            }}
            className="px-5 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
          >
            Review flagged ({flaggedRecords.length})
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            CLOCK-INS TODAY
          </p>
          <p className="font-display text-3xl font-black">{attendanceRecords.length}</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            All 4 branches
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">VERIFIED</p>
          <p className="font-display text-3xl font-black">
            {attendanceRecords.filter((r) => r.result === 'Verified').length}
          </p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            Auto-approved
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            NEEDS REVIEW
          </p>
          <p className="font-display text-3xl font-black">
            {attendanceRecords.filter((r) => r.result === 'Needs review' || r.result === 'Selfie pending').length}
          </p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-amber">
            Low light · no selfie
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">MISMATCH</p>
          <p className="font-display text-3xl font-black">
            {attendanceRecords.filter((r) => r.result === 'Mismatch').length}
          </p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-rose">
            Face differs from ID
          </span>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `All ${attendanceRecords.length}` },
            { id: 'Verified', label: 'Verified' },
            { id: 'Needs review', label: 'Needs review' },
            { id: 'Mismatch', label: 'Mismatch' },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
              filter === f.id ? 'bd-pill-active' : 'bd-pill'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Today's Clock-Ins Table (`A10`) */}
      <div className="rounded-[20px] bd-card overflow-hidden">
        <div className="px-5 py-4 border-b bd-divider">
          <h2 className="font-display text-lg font-extrabold">Today&apos;s clock-ins</h2>
          <p className="text-xs bd-text-muted">Flagged first, then by clock-in time</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase bd-text-muted border-b bd-divider">
              <tr>
                <th className="py-3 pl-5">Staff</th>
                <th className="py-3">Branch</th>
                <th className="py-3">Clock-in</th>
                <th className="py-3">ID Photo</th>
                <th className="py-3">Selfie</th>
                <th className="py-3">Match</th>
                <th className="py-3">Result</th>
                <th className="py-3 pr-5" />
              </tr>
            </thead>
            <tbody className="divide-y bd-divider">
              {visibleRecords.map((rec) => {
                const isMismatch = rec.result === 'Mismatch';
                const isPending = rec.result === 'Selfie pending';
                return (
                  <tr
                    key={rec.id}
                    className={isMismatch ? 'bg-rose-500/8' : undefined}
                  >
                    <td className="py-3.5 pl-5">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-9 h-9 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                          style={{ backgroundColor: rec.avatarColor }}
                        >
                          {rec.initials}
                        </span>
                        <div>
                          <p className="font-bold">{rec.staffName}</p>
                          <p className="text-xs bd-text-muted">{rec.roleLabel}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 text-xs sm:text-sm">{rec.branch}</td>
                    <td className="py-3.5">
                      <p className="font-semibold text-xs sm:text-sm">{rec.clockInTime}</p>
                      <p className="text-xs bd-text-muted">{rec.shiftTime}</p>
                    </td>
                    {/* ID Photo Thumbnail */}
                    <td className="py-3.5">
                      <div className="w-9 h-9 rounded-lg bg-zinc-700 flex flex-col items-center justify-end overflow-hidden">
                        <span className="w-3.5 h-3.5 rounded-full bg-zinc-300 mb-0.5" />
                        <span className="w-6 h-3 rounded-t-full bg-zinc-400" />
                      </div>
                    </td>
                    {/* Selfie Thumbnail */}
                    <td className="py-3.5">
                      {isPending ? (
                        <div className="w-9 h-9 rounded-lg border border-dashed bd-divider flex items-center justify-center text-xs bd-text-muted">
                          —
                        </div>
                      ) : (
                        <div
                          className={`w-9 h-9 rounded-lg bg-zinc-700 flex flex-col items-center justify-end overflow-hidden ${
                            isMismatch ? 'border-2 border-rose-500' : 'border border-emerald-500/40'
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-full bg-amber-200 mb-0.5" />
                          <span
                            className={`w-6 h-3 rounded-t-full ${
                              isMismatch ? 'bg-rose-500' : 'bg-emerald-600'
                            }`}
                          />
                        </div>
                      )}
                    </td>
                    <td className="py-3.5">
                      {rec.matchScore !== null ? (
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-mono-num font-bold ${
                            rec.matchScore >= 80
                              ? 'bd-badge-emerald'
                              : rec.matchScore >= 60
                              ? 'bd-badge-amber'
                              : 'bd-badge-rose'
                          }`}
                        >
                          {rec.matchScore}%
                        </span>
                      ) : (
                        <span className="bd-text-muted">—</span>
                      )}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          rec.result === 'Verified'
                            ? 'bd-badge-emerald'
                            : rec.result === 'Mismatch'
                            ? 'bd-badge-rose'
                            : 'bd-badge-amber'
                        }`}
                      >
                        {rec.result}
                      </span>
                    </td>
                    <td className="py-3.5 pr-5 text-right">
                      <button
                        type="button"
                        onClick={() => openReview(rec.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          isMismatch ? 'bd-btn-primary' : 'bd-btn-secondary'
                        }`}
                      >
                        {rec.result === 'Verified' ? 'View' : isPending ? 'Remind' : 'Review'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom 2-Col Split: Needs Attention + Verification Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-[20px] bd-card p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-extrabold">Needs your attention</h3>
              <p className="text-xs bd-text-muted">
                {flaggedRecords.length} clock-ins waiting for a decision
              </p>
            </div>
            <span className="w-6 h-6 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center">
              {flaggedRecords.length}
            </span>
          </div>

          {flaggedRecords.map((rec) => (
            <div key={rec.id} className="rounded-2xl bd-inset p-4 space-y-2.5">
              <p className="font-bold text-sm">
                {rec.staffName} ·{' '}
                {rec.result === 'Mismatch'
                  ? 'Face does not match ID photo'
                  : rec.result === 'Needs review'
                  ? 'Selfie taken in low light'
                  : 'Selfie not submitted'}
              </p>
              <p className="text-xs bd-text-muted">
                {rec.branch} · {rec.clockInTime}
                {rec.matchScore !== null ? ` · match ${rec.matchScore}%` : ''}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openReview(rec.id)}
                  className="px-4 py-1.5 rounded-full bd-btn-primary text-xs cursor-pointer"
                >
                  Review now
                </button>
                <button
                  type="button"
                  onClick={() => pushToast({ title: `Notified ${rec.staffName}`, tone: 'amber' })}
                  className="px-4 py-1.5 rounded-full bd-btn-secondary text-xs cursor-pointer"
                >
                  Send reminder
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 rounded-[20px] bd-card p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="font-display text-lg font-extrabold">Verification rules</h3>
            <p className="text-xs bd-text-muted">Applies to every staff login</p>
          </div>

          <div className="space-y-3.5 text-sm">
            <div className="flex items-center justify-between">
              <span>Require selfie after QR scan</span>
              <button
                type="button"
                onClick={() => setRequireSelfie((v) => !v)}
                className={`w-11 h-6 rounded-full p-0.5 cursor-pointer ${
                  requireSelfie ? 'bg-emerald-600' : 'bg-zinc-600/50'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    requireSelfie ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span>Minimum face match</span>
              <span className="px-3 py-1 rounded-lg bd-inset font-mono-num text-xs font-bold">
                80%
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span>Auto-flag below</span>
              <span className="px-3 py-1 rounded-lg bd-inset font-mono-num text-xs font-bold">
                60%
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span>Block login after 3 failed selfies</span>
              <button
                type="button"
                onClick={() => setBlockAfter3((v) => !v)}
                className={`w-11 h-6 rounded-full p-0.5 cursor-pointer ${
                  blockAfter3 ? 'bg-emerald-600' : 'bg-zinc-600/50'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    blockAfter3 ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span>Keep selfies for</span>
              <span className="px-3 py-1 rounded-lg bd-inset font-mono-num text-xs font-bold">
                90 days
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// A11: ADMIN REVIEW SELFIE (`A11 Admin – Selfie review.pdf`)
// ============================================================================
export const AdminSelfieReviewView: React.FC = () => {
  const {
    attendanceRecords,
    selectedSelfieId,
    setSelectedSelfieId,
    resolveSelfieReview,
    setAdminScreen,
  } = useStore();

  const [reasonNote, setReasonNote] = useState('');

  const record =
    attendanceRecords.find((r) => r.id === selectedSelfieId) || attendanceRecords[0];
  const othersFlagged = attendanceRecords.filter(
    (r) => r.id !== record.id && r.result !== 'Verified'
  );

  const score = record.matchScore ?? 38;

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Header */}
      <div className="space-y-2">
        <p className="text-xs">
          <button
            type="button"
            onClick={() => setAdminScreen('attendance')}
            className="text-amber-500 font-bold hover:underline cursor-pointer"
          >
            Attendance
          </button>{' '}
          <span className="bd-text-muted">/ Review flagged</span>
        </p>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl sm:text-4xl font-black">Review selfie</h1>
              <span className="px-3 py-1 rounded-full text-xs font-bold bd-badge-rose">
                {record.result}
              </span>
            </div>
            <p className="text-sm bd-text-muted mt-1">
              {record.staffName} · {record.roleLabel} · {record.branch} · {record.clockInTime}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAdminScreen('attendance')}
              className="px-4 py-2 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
            >
              Back to attendance
            </button>
            {othersFlagged[0] && (
              <button
                type="button"
                onClick={() => setSelectedSelfieId(othersFlagged[0].id)}
                className="px-4 py-2 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
              >
                Next flagged ›
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Top 2-Column Split: Photo Comparison + Match Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Photo Comparison Card (~68%) */}
        <div className="lg:col-span-8 rounded-[22px] bd-card p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold">Photo comparison</h2>
              <p className="text-xs bd-text-muted">
                Compare face shape, hair and features against the ID on file.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono-num font-bold bd-badge-rose">
              {score}% match
            </span>
          </div>

          {/* Side-by-side Frames + Center Match Circle */}
          <div className="grid grid-cols-1 sm:grid-cols-11 gap-4 items-center">
            <div className="sm:col-span-5 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider bd-text-muted">
                STAFF ID PHOTO
              </p>
              <div className="h-60 rounded-2xl bg-zinc-800 border bd-divider flex flex-col items-center justify-end overflow-hidden pb-1">
                <div className="w-28 h-36 rounded-full border-2 border-dashed border-zinc-400/60 flex flex-col items-center justify-end overflow-hidden">
                  <div className="w-16 h-16 rounded-full bg-zinc-400 mb-2" />
                  <div className="w-24 h-12 rounded-t-full bg-zinc-500" />
                </div>
              </div>
              <p className="text-xs bd-text-muted">On file since {record.idSince}</p>
            </div>

            <div className="sm:col-span-1 flex flex-col items-center justify-center py-2">
              <div className="w-16 h-16 rounded-full bd-badge-rose flex items-center justify-center font-mono-num font-black text-lg">
                {score}%
              </div>
              <span className="text-[11px] bd-text-muted mt-1">min 80%</span>
            </div>

            <div className="sm:col-span-5 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider bd-text-muted">
                SELFIE AT CLOCK-IN
              </p>
              <div className="h-60 rounded-2xl bg-zinc-700 border-2 border-rose-500 flex flex-col items-center justify-end overflow-hidden pb-1">
                <div className="w-28 h-36 rounded-full border-2 border-dashed border-amber-300/70 flex flex-col items-center justify-end overflow-hidden">
                  <div className="w-16 h-16 rounded-full bg-amber-200 mb-2" />
                  <div className="w-24 h-12 rounded-t-full bg-rose-700" />
                </div>
              </div>
              <p className="text-xs bd-text-muted">
                {record.clockInTime} · Attempt {record.attempts} of 3
              </p>
            </div>
          </div>

          {/* Why This Was Flagged */}
          <div className="rounded-2xl bd-inset p-4 space-y-2">
            <p className="font-bold text-xs sm:text-sm">Why this was flagged</p>
            <ul className="space-y-1.5 text-xs bd-text-muted">
              {(
                record.flagReasons || [
                  `Match score is ${score}%, below the 80% minimum`,
                ]
              ).map((r) => (
                <li key={r} className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500 mt-1 shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Match Details & Attempt History (~32%) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-[20px] bd-card p-5 space-y-3 text-sm">
            <h3 className="font-display font-extrabold text-base">Match details</h3>
            <div className="divide-y bd-divider">
              <div className="py-2.5 flex justify-between">
                <span className="bd-text-muted">Match score</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-num font-bold bd-badge-rose">
                  {score}%
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="bd-text-muted">Minimum to pass</span>
                <span className="font-mono-num font-bold">80%</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="bd-text-muted">Attempts</span>
                <span className="font-bold">{record.attempts} of 3 allowed</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="bd-text-muted">Photo quality</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-emerald">
                  {record.photoQuality}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="bd-text-muted">Staff ID check</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-emerald">
                  QR verified
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="bd-text-muted">Device</span>
                <span className="font-bold">{record.device}</span>
              </div>
            </div>
          </div>

          <div className="rounded-[20px] bd-card p-5 space-y-3">
            <h3 className="font-display font-extrabold text-base">Attempt history</h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold">Attempt 1</p>
                  <p className="bd-text-muted">11:49 AM</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full font-mono-num font-bold bd-badge-rose">
                  41%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold">Attempt 2</p>
                  <p className="bd-text-muted">{record.clockInTime}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full font-mono-num font-bold bd-badge-rose">
                  {score}%
                </span>
              </div>
            </div>
            <p className="text-xs bd-text-muted">
              A third failed selfie blocks this login until you decide.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Split: Your Decision + Up Next */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-[20px] bd-card p-6 space-y-4">
          <div>
            <h3 className="font-display text-lg font-extrabold">Your decision</h3>
            <p className="text-xs bd-text-muted">
              Saved to the audit log with your name and time.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold bd-text-muted block">
              Reason (required to approve or reject)
            </label>
            <textarea
              rows={2}
              value={reasonNote}
              onChange={(e) => setReasonNote(e.target.value)}
              placeholder="Add a short note, e.g. Face clearly differs from the ID photo"
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['Different person', 'Outdated ID photo', 'Poor image quality'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setReasonNote(chip)}
                className="px-3.5 py-1.5 rounded-full text-xs bd-pill cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                resolveSelfieReview(record.id, 'Mismatch', reasonNote || 'Rejected & flagged to HR');
                setAdminScreen('attendance');
              }}
              className="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-bold cursor-pointer"
            >
              Reject &amp; flag to HR
            </button>
            <button
              type="button"
              onClick={() => {
                resolveSelfieReview(record.id, 'Needs review', reasonNote || 'Requested retake');
                setAdminScreen('attendance');
              }}
              className="px-5 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
            >
              Request retake
            </button>
            <button
              type="button"
              onClick={() => {
                resolveSelfieReview(record.id, 'Verified', reasonNote || 'Approved manually');
                setAdminScreen('attendance');
              }}
              className="px-5 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
            >
              Approve anyway
            </button>
          </div>

          <p className="text-xs bd-text-muted">
            Approving a mismatch notifies the owner and is logged.
          </p>
        </div>

        {/* Up Next Queue */}
        <div className="lg:col-span-4 rounded-[20px] bd-card p-5 space-y-3.5">
          <div>
            <h3 className="font-display font-extrabold text-base">Up next</h3>
            <p className="text-xs bd-text-muted">{othersFlagged.length} more flagged</p>
          </div>

          {othersFlagged.map((nx) => (
            <button
              key={nx.id}
              type="button"
              onClick={() => setSelectedSelfieId(nx.id)}
              className="w-full text-left rounded-2xl bd-inset p-3.5 flex items-center justify-between gap-2 hover:border-amber-400/50 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  style={{ backgroundColor: nx.avatarColor }}
                >
                  {nx.initials}
                </span>
                <div>
                  <p className="font-bold text-xs sm:text-sm">{nx.staffName}</p>
                  <p className="text-[11px] bd-text-muted">{nx.branch}</p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-amber">
                {nx.matchScore !== null ? `${nx.matchScore}%` : 'Pending'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// A6 / Am6: ADMIN BIG D. POINTS (LOYALTY PROGRAM)
// ============================================================================
export const AdminPointsView: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  const {
    rewards,
    toggleRewardActive,
    addReward,
    pointsLedger,
    loyaltyTransactions,
    activeAssociationRules,
    latestOilTick,
    globalMaxBonusCap,
    adjustMemberPoints,
    setAdminScreen,
    pushToast,
  } = useStore();

  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'earned' | 'redeemed' | 'adjustment'>('all');
  const [adjMember, setAdjMember] = useState('Ana Reyes');
  const [adjDelta, setAdjDelta] = useState('+50');
  const [adjReason, setAdjReason] = useState('Service recovery');

  const filteredLedger = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pointsLedger.filter((p) => {
      if (ledgerFilter !== 'all' && p.category !== ledgerFilter) return false;
      if (q && !`${p.memberName} ${p.event} ${p.branch}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [pointsLedger, ledgerFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">Big D. Points</h1>
          <p className="text-sm bd-text-muted mt-1">
            Loyalty program · 1 point per ₱10 spent · all 4 branches
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAdminScreen('apriori')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Apriori Rules &amp; Oil Cap</span>
          </button>
          <button
            type="button"
            onClick={() => addReward('Free Extra Cream Cheese', 250)}
            className="px-4 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
          >
            + New reward
          </button>
        </div>
      </div>

      {/* Dynamic Apriori Bundle & Oil Guardrail Callout */}
      <div className="rounded-[20px] bd-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-amber-400/35">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-amber">
              {activeAssociationRules.filter((r) => r.isActive && r.changeStatus !== 'dropped').length} Active Bundle Rules
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold bd-badge-emerald">
              Oil Cap {Math.round(latestOilTick.bonusCapMultiplier * 100)}% (Max +
              {Math.floor(globalMaxBonusCap * latestOilTick.bonusCapMultiplier)} bonus pts/order)
            </span>
          </div>
          <p className="text-xs sm:text-sm bd-text-muted">
            Dynamic Apriori bundle bonuses are precomputed daily ({loyaltyTransactions.filter((t) => t.transactionType === 'apriori_bundle_bonus').length} bundle awards logged) and bounded by the Brent/PH diesel guardrail.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdminScreen('apriori')}
          className="self-start sm:self-auto shrink-0 px-4 py-2 rounded-full bd-btn-primary text-xs cursor-pointer"
        >
          Inspect Graph &amp; Diffs
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            POINTS ISSUED TODAY
          </p>
          <p className="font-display text-3xl font-black">1,842</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +15% vs last Wed
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            POINTS REDEEMED TODAY
          </p>
          <p className="font-display text-3xl font-black">900</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-inset">
            3 rewards claimed
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            ACTIVE MEMBERS
          </p>
          <p className="font-display text-3xl font-black">4,318</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +126 this week
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            OUTSTANDING POINTS
          </p>
          <p className="font-display text-3xl font-black">286,450</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-amber">
            ≈ ₱28,645 liability
          </span>
        </div>
      </div>

      {/* Issued vs Redeemed Chart + Tier Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-[20px] bd-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold">Points issued vs redeemed</h2>
              <p className="text-xs bd-text-muted">Last 7 days</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Issued
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Redeemed
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-40 pt-4">
            {[
              { d: 'Thu', i: 52, r: 28 },
              { d: 'Fri', i: 68, r: 34 },
              { d: 'Sat', i: 94, r: 50 },
              { d: 'Sun', i: 82, r: 44 },
              { d: 'Mon', i: 46, r: 22 },
              { d: 'Tue', i: 58, r: 30 },
              { d: 'Wed', i: 74, r: 40 },
            ].map((bar) => (
              <div key={bar.d} className="flex flex-col items-center h-full justify-end gap-2">
                <div className="w-full flex items-end justify-center gap-1 flex-1">
                  <div
                    style={{ height: `${bar.i}%` }}
                    className="w-3 sm:w-4 bg-emerald-600 rounded-t-md"
                  />
                  <div
                    style={{ height: `${bar.r}%` }}
                    className="w-3 sm:w-4 bg-amber-400 rounded-t-md"
                  />
                </div>
                <span className="text-xs bd-text-muted">{bar.d}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[20px] bd-card p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-extrabold">Tier distribution</h2>
            <p className="text-xs bd-text-muted">4,318 members</p>
          </div>

          <div className="space-y-3.5 text-xs">
            {[
              { tier: 'Brewer', sub: '0+ points · 3,120 members', pct: 72, bar: 'bg-emerald-500' },
              { tier: 'Gold Cup', sub: '1,500+ points · 940 members', pct: 22, bar: 'bg-amber-400' },
              { tier: 'Platinum', sub: '4,000+ points · 258 members', pct: 6, bar: 'bg-orange-500' },
            ].map((t) => (
              <div key={t.tier} className="space-y-1.5">
                <div className="flex justify-between">
                  <div>
                    <p className="font-bold text-sm">{t.tier}</p>
                    <p className="bd-text-muted">{t.sub}</p>
                  </div>
                  <span className="font-mono-num font-bold">{t.pct}%</span>
                </div>
                <div className="h-2 rounded-full bd-inset overflow-hidden">
                  <div style={{ width: `${t.pct}%` }} className={`h-full rounded-full ${t.bar}`} />
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs bd-text-muted">
            Gold Cup earns 1.25× points. Platinum earns 1.5× and a free birthday Daks drink.
          </p>
        </div>
      </div>

      {/* Rewards Catalog + Earning Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-[20px] bd-card p-6 space-y-4 overflow-x-auto">
          <div>
            <h2 className="font-display text-lg font-extrabold">Rewards catalog</h2>
            <p className="text-xs bd-text-muted">
              Shown to customers on the Big D. Points screen
            </p>
          </div>

          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase bd-text-muted border-b bd-divider">
              <tr>
                <th className="py-2.5">Reward</th>
                <th className="py-2.5">Cost</th>
                <th className="py-2.5">Redeemed / Mo</th>
                <th className="py-2.5">Branches</th>
                <th className="py-2.5 text-right">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y bd-divider">
              {rewards.map((rw) => (
                <tr key={rw.id}>
                  <td className="py-3 font-bold">{rw.title}</td>
                  <td className="py-3 font-mono-num">{rw.pointsCost} pts</td>
                  <td className="py-3 font-mono-num">{rw.redeemedMonth}</td>
                  <td className="py-3 text-xs bd-text-muted">{rw.branchesLabel}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleRewardActive(rw.id)}
                      className={`w-11 h-6 rounded-full p-0.5 cursor-pointer ${
                        rw.active ? 'bg-emerald-600' : 'bg-zinc-600/50'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                          rw.active ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 rounded-[20px] bd-card p-6 space-y-3.5">
          <div>
            <h2 className="font-display text-lg font-extrabold">Earning rules</h2>
            <p className="text-xs bd-text-muted">Applied automatically</p>
          </div>

          <div className="divide-y bd-divider text-sm">
            {[
              { k: 'Base earn', v: '1 point per ₱10' },
              { k: 'Welcome bonus', v: '+100 points' },
              { k: 'Gold Cup bonus', v: '1.25× points' },
              { k: 'Birthday month', v: '2× points' },
              { k: 'Redeem at checkout', v: '300 pts = ₱30 off' },
              { k: 'Points expire after', v: '12 months' },
            ].map((r) => (
              <div key={r.k} className="py-2.5 flex justify-between">
                <span className="bd-text-muted">{r.k}</span>
                <span className="font-bold">{r.v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Points Ledger + Manual Adjustment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-[20px] bd-card p-6 space-y-4 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold">Points ledger</h2>
              <p className="text-xs bd-text-muted">Every change to a member balance</p>
            </div>
            <div className="flex gap-1.5">
              {(['all', 'earned', 'redeemed', 'adjustment'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setLedgerFilter(tab)}
                  className={`px-3 py-1 rounded-full text-xs capitalize cursor-pointer ${
                    ledgerFilter === tab ? 'bd-pill-active' : 'bd-pill'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="text-[11px] uppercase bd-text-muted border-b bd-divider">
              <tr>
                <th className="py-2.5">Member</th>
                <th className="py-2.5">Event</th>
                <th className="py-2.5">Points</th>
                <th className="py-2.5">Balance</th>
                <th className="py-2.5">When</th>
              </tr>
            </thead>
            <tbody className="divide-y bd-divider">
              {filteredLedger.slice(0, 7).map((row) => (
                <tr key={row.id}>
                  <td className="py-3 font-bold">{row.memberName}</td>
                  <td className="py-3 bd-text-muted">{row.event}</td>
                  <td
                    className={`py-3 font-mono-num font-bold ${
                      row.pointsDelta >= 0 ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {row.pointsDelta >= 0 ? `+${row.pointsDelta}` : row.pointsDelta}
                  </td>
                  <td className="py-3 font-mono-num">{row.balanceAfter.toLocaleString()}</td>
                  <td className="py-3 text-xs bd-text-muted">{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Manual Adjustment Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const parsed = parseInt(adjDelta, 10) || 50;
            adjustMemberPoints(adjMember, parsed, adjReason);
          }}
          className="lg:col-span-5 rounded-[20px] bd-card p-6 space-y-4"
        >
          <div>
            <h2 className="font-display text-lg font-extrabold">Manual adjustment</h2>
            <p className="text-xs bd-text-muted">Requires a reason · written to the audit log</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs bd-text-muted block">Member</label>
              <input
                type="text"
                value={adjMember}
                onChange={(e) => setAdjMember(e.target.value)}
                className="w-full bd-input rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs bd-text-muted block">Points (+ / −)</label>
              <input
                type="text"
                value={adjDelta}
                onChange={(e) => setAdjDelta(e.target.value)}
                className="w-full bd-input rounded-xl px-3.5 py-2.5 text-sm font-mono-num font-bold"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs bd-text-muted block">Reason</label>
            <select
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
              className="w-full bd-input rounded-xl px-3.5 py-2.5 text-sm"
            >
              <option>Service recovery</option>
              <option>Event bonus</option>
              <option>Order correction</option>
              <option>VIP appreciation</option>
            </select>
          </div>

          <div className="flex gap-2.5">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
            >
              Apply adjustment
            </button>
            <button
              type="button"
              onClick={() => pushToast({ title: 'Sent expiry reminders', tone: 'emerald' })}
              className="px-4 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
            >
              Remind expiring
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============================================================================
// A7 / Am7: ADMIN CUSTOMERS CRM
// ============================================================================
export const AdminCustomersView: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  const {
    customers,
    toggleCustomerFlag,
    adjustMemberPoints,
    setAdminScreen,
    pushToast,
  } = useStore();

  const [selectedId, setSelectedId] = useState(customers[0]?.id || 'cust-1');
  const [tierFilter, setTierFilter] = useState<'all' | 'Brewer' | 'Gold Cup' | 'Platinum' | 'flagged'>('all');

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (tierFilter === 'flagged' && !c.flagged) return false;
      if (tierFilter !== 'all' && tierFilter !== 'flagged' && c.tier !== tierFilter) return false;
      if (q && !`${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [customers, tierFilter, searchQuery]);

  const activeCust =
    customers.find((c) => c.id === selectedId) || filteredCustomers[0] || customers[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">Customers</h1>
          <p className="text-sm bd-text-muted mt-1">
            4,318 members · 126 joined this week
          </p>
        </div>
        <button
          type="button"
          onClick={() => pushToast({ title: 'Segment campaign composer opened', tone: 'amber' })}
          className="self-start sm:self-auto px-5 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
        >
          Message segment
        </button>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            TOTAL CUSTOMERS
          </p>
          <p className="font-display text-3xl font-black">4,318</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +126 this week
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            REPEAT RATE
          </p>
          <p className="font-display text-3xl font-black">62%</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +3 pts vs last month
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            AVG. LIFETIME VALUE
          </p>
          <p className="font-display text-3xl font-black">₱2,140</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +₱90 vs last month
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            FLAGGED ACCOUNTS
          </p>
          <p className="font-display text-3xl font-black">
            {customers.filter((c) => c.flagged).length}
          </p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-rose">
            Needs review
          </span>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: 'All 4,318' },
            { id: 'Brewer', label: 'Brewer 3,120' },
            { id: 'Gold Cup', label: 'Gold Cup 940' },
            { id: 'Platinum', label: 'Platinum 258' },
            { id: 'flagged', label: 'Flagged' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTierFilter(t.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
              tierFilter === t.id ? 'bd-pill-active' : 'bd-pill'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-[20px] bd-card overflow-hidden">
          <div className="px-5 py-4 border-b bd-divider">
            <h2 className="font-display text-lg font-extrabold">Customer list</h2>
            <p className="text-xs bd-text-muted">Showing {filteredCustomers.length} of 4,318</p>
          </div>
          <div className="divide-y bd-divider">
            {filteredCustomers.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`px-5 py-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  activeCust?.id === c.id ? 'bg-amber-400/10' : 'hover:bg-[var(--bd-surface-elevated)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: c.avatarColor }}
                  >
                    {c.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{c.name}</p>
                    <p className="text-xs bd-text-muted truncate">{c.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-xs">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold ${
                      c.tier === 'Platinum'
                        ? 'bd-badge-rose'
                        : c.tier === 'Gold Cup'
                        ? 'bd-badge-amber'
                        : 'bd-badge-emerald'
                    }`}
                  >
                    {c.tier}
                  </span>
                  <span className="hidden sm:inline font-mono-num bd-text-muted">
                    {c.ordersCount} orders
                  </span>
                  <span className="font-mono-num font-bold">₱{c.totalSpent.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Detail Inspector */}
        {activeCust && (
          <div className="lg:col-span-5 rounded-[20px] bd-card p-6 space-y-4">
            <div className="flex items-center gap-3.5">
              <span
                className="w-14 h-14 rounded-full text-white font-display font-black text-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: activeCust.avatarColor }}
              >
                {activeCust.initials}
              </span>
              <div>
                <h3 className="font-display text-xl font-extrabold">{activeCust.name}</h3>
                <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-emerald">
                  {activeCust.tier} tier
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <div>
                <p className="text-xs bd-text-muted">Email</p>
                <p className="font-medium">{activeCust.email}</p>
              </div>
              <div>
                <p className="text-xs bd-text-muted">Phone</p>
                <p className="font-mono-num">{activeCust.phone}</p>
              </div>
              <div>
                <p className="text-xs bd-text-muted">Saved address</p>
                <p className="font-medium">{activeCust.address}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <p className="text-xs bd-text-muted">Favorite branch</p>
                  <p className="font-semibold">{activeCust.favoriteBranch}</p>
                </div>
                <div>
                  <p className="text-xs bd-text-muted">Big D. Points</p>
                  <p className="font-mono-num font-bold">{activeCust.points.toLocaleString()} pts</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bd-inset p-3.5 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider bd-text-muted">
                STAFF NOTE
              </p>
              <p className="text-xs leading-relaxed">{activeCust.staffNote}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => pushToast({ title: `Sent voucher to ${activeCust.name}`, tone: 'emerald' })}
                className="px-4 py-2 rounded-full bd-btn-primary text-xs cursor-pointer"
              >
                Message
              </button>
              <button
                type="button"
                onClick={() => adjustMemberPoints(activeCust.name, 50, 'CRM loyalty bonus')}
                className="px-4 py-2 rounded-full bd-btn-secondary text-xs cursor-pointer"
              >
                +50 pts
              </button>
              <button
                type="button"
                onClick={() => toggleCustomerFlag(activeCust.id)}
                className="px-4 py-2 rounded-full bd-btn-secondary text-xs text-rose-500 cursor-pointer"
              >
                {activeCust.flagged ? 'Unflag' : 'Flag'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3 Lifecycle Segment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-[20px] bd-card p-5 space-y-3">
          <h3 className="font-display font-extrabold text-base">VIPs · Platinum</h3>
          <p className="text-xs bd-text-muted">258 members · avg. ₱8,900 spent</p>
          <button
            type="button"
            onClick={() => pushToast({ title: 'VIP offer queued for 258 members', tone: 'emerald' })}
            className="px-4 py-2 rounded-full bd-btn-primary text-xs cursor-pointer"
          >
            Send offer
          </button>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-3">
          <h3 className="font-display font-extrabold text-base">At risk · no order in 60 days</h3>
          <p className="text-xs bd-text-muted">812 members · last seen Aug 8</p>
          <button
            type="button"
            onClick={() => pushToast({ title: 'Win-back voucher sent to segment', tone: 'amber' })}
            className="px-4 py-2 rounded-full bd-btn-secondary text-xs cursor-pointer"
          >
            Send win-back
          </button>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-3">
          <h3 className="font-display font-extrabold text-base">New this month</h3>
          <p className="text-xs bd-text-muted">126 members · 61% ordered twice</p>
          <button
            type="button"
            onClick={() => pushToast({ title: 'Welcome perk sent to new members', tone: 'emerald' })}
            className="px-4 py-2 rounded-full bd-btn-secondary text-xs cursor-pointer"
          >
            Send welcome
          </button>
        </div>
      </div>

      {/* Feedback & Complaints */}
      <div className="rounded-[20px] bd-card p-5 sm:p-6 space-y-3.5 overflow-x-auto">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-extrabold">Feedback &amp; complaints</h3>
            <p className="text-xs bd-text-muted">Linked to orders and refund requests</p>
          </div>
          <button
            type="button"
            onClick={() => setAdminScreen('orders')}
            className="px-4 py-1.5 rounded-full bd-btn-secondary text-xs cursor-pointer"
          >
            Open refund queue
          </button>
        </div>

        <table className="w-full text-left text-xs sm:text-sm">
          <tbody className="divide-y bd-divider">
            <tr>
              <td className="py-3 font-bold">Rhea Bautista</td>
              <td className="py-3 font-mono-num">BD-2037</td>
              <td className="py-3 bd-text-muted">Wrong drink size — asked for refund</td>
              <td className="py-3">Katapatan Hub</td>
              <td className="py-3">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white">
                  Flagged
                </span>
              </td>
            </tr>
            <tr>
              <td className="py-3 font-bold">Ana Reyes</td>
              <td className="py-3 font-mono-num">BD-2019</td>
              <td className="py-3 bd-text-muted">
                Great rider, milk teas sealed tight &amp; Pork Tonkatsu still hot!
              </td>
              <td className="py-3">Santa Rosa Hub</td>
              <td className="py-3">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-emerald">
                  5 ★
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ============================================================================
// A8 / Am8: ADMIN REPORTS & ANALYTICS
// ============================================================================
export const AdminReportsView: React.FC = () => {
  const { branches, pushToast } = useStore();
  const clock = useLiveClock();
  const [period, setPeriod] = useState<'Today' | '7 days' | '30 days' | 'This quarter'>('7 days');

  const dailySales = [
    { d: 'Thu 1', lbl: '₱14.2k', h: 66 },
    { d: 'Fri 2', lbl: '₱15.8k', h: 74 },
    { d: 'Sat 3', lbl: '₱21.3k', h: 98, peak: true },
    { d: 'Sun 4', lbl: '₱19.6k', h: 88 },
    { d: 'Mon 5', lbl: '₱12.9k', h: 60 },
    { d: 'Tue 6', lbl: '₱15.0k', h: 70 },
    { d: 'Wed 7', lbl: '₱18.4k', h: 84 },
  ];

  const topItems = [
    { name: 'Okinawa Deluxe (Daks)', cat: 'Deluxe Milk Tea', sold: 342, rev: '₱34,200', pct: 95 },
    { name: 'Caramel Macchiato', cat: 'Coffee Extraction', sold: 218, rev: '₱26,160', pct: 76 },
    { name: 'Strawberry Matcha', cat: 'Milk Based', sold: 184, rev: '₱22,080', pct: 64 },
    { name: 'Pork Tonkatsu', cat: 'Rice Meals', sold: 162, rev: '₱17,820', pct: 52 },
    { name: "Arjao's Triple Chocolate", cat: 'Blended', sold: 118, rev: '₱15,340', pct: 45 },
    { name: 'French Fries Basket', cat: 'Snacks', sold: 155, rev: '₱10,850', pct: 34 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">Reports</h1>
          <p className="text-sm bd-text-muted mt-1">
            All 4 branches · as of {clock.formattedShortDate} ({clock.formattedShortTime} PHT) ·
            compared with the previous 7 days
          </p>
        </div>

        <button
          type="button"
          onClick={() => pushToast({ title: 'Exported Full PDF Report', tone: 'emerald' })}
          className="self-start sm:self-auto px-5 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
        >
          Export PDF
        </button>
      </div>

      {/* Period Chips */}
      <div className="flex flex-wrap items-center gap-2">
        {(['Today', '7 days', '30 days', 'This quarter'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
              period === p ? 'bd-pill-active' : 'bd-pill'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">NET SALES</p>
          <p className="font-display text-3xl font-black">₱117,220</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +9.4% vs prior 7d
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">ORDERS</p>
          <p className="font-display text-3xl font-black">462</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +6.1% vs prior 7d
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            AVG. ORDER
          </p>
          <p className="font-display text-3xl font-black">₱254</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +3.2% vs prior 7d
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            REFUND RATE
          </p>
          <p className="font-display text-3xl font-black">1.8%</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-rose">
            +0.4 pts · 8 refunds
          </span>
        </div>
      </div>

      {/* Net Sales by Day + Channel & Payment Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-[20px] bd-card p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-extrabold">Net sales by day</h2>
            <p className="text-xs bd-text-muted">
              Weekend barkada rush drives the peak · Saturday ₱21,300
            </p>
          </div>

          <div className="grid grid-cols-7 gap-2.5 items-end h-44 pt-4">
            {dailySales.map((d) => (
              <div key={d.d} className="flex flex-col items-center justify-between h-full">
                <span className="text-[10px] font-mono-num font-bold">{d.lbl}</span>
                <div className="w-full flex-1 flex items-end justify-center py-2">
                  <div
                    style={{ height: `${d.h}%` }}
                    className={`w-full max-w-[38px] rounded-t-lg ${
                      d.peak ? 'bg-amber-400' : 'bg-emerald-600/80'
                    }`}
                  />
                </div>
                <span className="text-[11px] bd-text-muted">{d.d}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[20px] bd-card p-6 space-y-5">
          <h2 className="font-display text-lg font-extrabold">Channel &amp; payment mix</h2>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase bd-text-muted">CHANNEL</p>
            <div className="h-3 rounded-full overflow-hidden flex">
              <div className="w-[58%] bg-emerald-500" />
              <div className="w-[42%] bg-amber-400" />
            </div>
            <p className="text-xs bd-text-muted">Delivery 58% · Pick up &amp; Dine-in 42%</p>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase bd-text-muted">PAYMENT</p>
            <div className="h-3 rounded-full overflow-hidden flex">
              <div className="w-[51%] bg-emerald-500" />
              <div className="w-[33%] bg-amber-400" />
              <div className="w-[16%] bg-orange-500" />
            </div>
            <p className="text-xs bd-text-muted">GCash 51% · Cash 33% · Maya &amp; Card 16%</p>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase bd-text-muted">ORDER SOURCE</p>
            <div className="h-3 rounded-full overflow-hidden flex">
              <div className="w-[68%] bg-emerald-500" />
              <div className="w-[24%] bg-amber-400" />
              <div className="w-[8%] bg-orange-500" />
            </div>
            <p className="text-xs bd-text-muted">Mobile Web 68% · Desktop 24% · Walk-in 8%</p>
          </div>
        </div>
      </div>

      {/* Top Items + Peak Hours Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-[20px] bd-card p-6 space-y-4 overflow-x-auto">
          <div>
            <h2 className="font-display text-lg font-extrabold">Top items</h2>
            <p className="text-xs bd-text-muted">By revenue · 7 days</p>
          </div>

          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="text-[11px] uppercase bd-text-muted border-b bd-divider">
              <tr>
                <th className="py-2">Item</th>
                <th className="py-2">Category</th>
                <th className="py-2">Sold</th>
                <th className="py-2">Revenue</th>
                <th className="py-2 w-24">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y bd-divider">
              {topItems.map((it) => (
                <tr key={it.name}>
                  <td className="py-3 font-bold">{it.name}</td>
                  <td className="py-3 text-xs bd-text-muted">{it.cat}</td>
                  <td className="py-3 font-mono-num">{it.sold}</td>
                  <td className="py-3 font-mono-num font-bold">{it.rev}</td>
                  <td className="py-3">
                    <div className="h-2 rounded-full bd-inset overflow-hidden">
                      <div
                        style={{ width: `${it.pct}%` }}
                        className="h-full bg-amber-400 rounded-full"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Peak Hours 7x8 Heatmap */}
        <div className="lg:col-span-5 rounded-[20px] bd-card p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-extrabold">Peak hours</h2>
            <p className="text-xs bd-text-muted">Orders per hour · brighter is busier</p>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <div className="grid grid-cols-9 gap-1 text-center bd-text-muted">
              <span />
              {['7a', '9a', '11a', '1p', '3p', '5p', '7p', '9p'].map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>
            {['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'].map((day, rIdx) => (
              <div key={day} className="grid grid-cols-9 gap-1 items-center">
                <span className="bd-text-muted">{day}</span>
                {[1, 2, 5, 4, 3, 5, 4, 2].map((base, cIdx) => {
                  const weight = Math.min(1, (base + (rIdx === 2 || rIdx === 3 ? 2 : 0)) / 7);
                  return (
                    <span
                      key={cIdx}
                      style={{ opacity: Math.max(0.18, weight) }}
                      className="h-5 rounded bg-amber-400 block"
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Branch Comparison Summary */}
      <div className="rounded-[20px] bd-card p-6 space-y-4 overflow-x-auto">
        <h2 className="font-display text-lg font-extrabold">Branch comparison · last 7 days</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-[11px] uppercase bd-text-muted border-b bd-divider">
            <tr>
              <th className="py-2.5">Branch</th>
              <th className="py-2.5">Net Sales</th>
              <th className="py-2.5">Orders</th>
              <th className="py-2.5">Avg. Order</th>
              <th className="py-2.5">Prep Time</th>
              <th className="py-2.5">Rating</th>
            </tr>
          </thead>
          <tbody className="divide-y bd-divider">
            {branches.map((b) => (
              <tr key={b.id}>
                <td className="py-3 font-bold">{b.name}</td>
                <td className="py-3 font-mono-num font-bold">
                  ₱{(b.salesToday * 6).toLocaleString()}
                </td>
                <td className="py-3 font-mono-num">{b.ordersToday * 6}</td>
                <td className="py-3 font-mono-num">₱{b.avgTicket}</td>
                <td className="py-3 font-mono-num">{b.avgPrep}</td>
                <td className="py-3 font-mono-num">{b.rating} ★</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ============================================================================
// A9 / Am9: ADMIN IMMUTABLE AUDIT LOG
// ============================================================================
export const AdminAuditLogView: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  const { auditLogs, pushToast } = useStore();
  const [catFilter, setCatFilter] = useState<'all' | string>('all');
  const [selectedLogId, setSelectedLogId] = useState(auditLogs[0]?.id || 'aud-1');

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (catFilter !== 'all' && l.category !== catFilter) return false;
      if (q && !`${l.actorName} ${l.action} ${l.target} ${l.branch}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [auditLogs, catFilter, searchQuery]);

  const selectedLog =
    auditLogs.find((l) => l.id === selectedLogId) || filteredLogs[0] || auditLogs[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-black">Audit log</h1>
        <p className="text-sm bd-text-muted mt-1">
          Every action that changes data · kept for 12 months · cannot be edited or deleted
        </p>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            EVENTS TODAY
          </p>
          <p className="font-display text-3xl font-black">{176 + auditLogs.length}</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +22 vs yesterday
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            PRICE &amp; MENU CHANGES
          </p>
          <p className="font-display text-3xl font-black">6</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-amber">
            By Lia M.
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            REFUNDS &amp; CANCELS
          </p>
          <p className="font-display text-3xl font-black">5</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-rose">
            ₱565 refunded
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            FAILED SIGN-INS
          </p>
          <p className="font-display text-3xl font-black">3</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-rose">
            Review sign-ins
          </span>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          'all',
          'Orders',
          'Menu & prices',
          'Staff & roles',
          'Big D. Points',
          'Refunds',
          'Sign-ins',
        ].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
              catFilter === c ? 'bd-pill-active' : 'bd-pill'
            }`}
          >
            {c === 'all' ? 'All events' : c}
          </button>
        ))}
      </div>

      {/* Event Log Table */}
      <div className="rounded-[20px] bd-card overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between border-b bd-divider">
          <div>
            <h2 className="font-display text-lg font-extrabold">Event log</h2>
            <p className="text-xs bd-text-muted">Newest first</p>
          </div>
          <span className="text-xs text-emerald-500 font-bold">● Live · updates every 10s</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="text-[11px] uppercase bd-text-muted border-b bd-divider">
              <tr>
                <th className="py-3 pl-5">Time</th>
                <th className="py-3">Actor</th>
                <th className="py-3">Action</th>
                <th className="py-3">Target</th>
                <th className="py-3">Branch</th>
                <th className="py-3 pr-5">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y bd-divider">
              {filteredLogs.map((ev) => (
                <tr
                  key={ev.id}
                  onClick={() => setSelectedLogId(ev.id)}
                  className={`cursor-pointer ${
                    selectedLog?.id === ev.id
                      ? 'bg-amber-400/10'
                      : 'hover:bg-[var(--bd-surface-elevated)]'
                  }`}
                >
                  <td className="py-3.5 pl-5 font-mono-num bd-text-muted">{ev.time}</td>
                  <td className="py-3.5">
                    <p className="font-bold">{ev.actorName}</p>
                    <p className="text-xs bd-text-muted">{ev.actorRole}</p>
                  </td>
                  <td className="py-3.5 font-semibold">{ev.action}</td>
                  <td className="py-3.5">{ev.target}</td>
                  <td className="py-3.5 text-xs bd-text-muted">{ev.branch}</td>
                  <td className="py-3.5 pr-5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        ev.severity === 'High'
                          ? 'bg-rose-600 text-white'
                          : ev.severity === 'Warning'
                          ? 'bd-badge-amber'
                          : 'bd-inset'
                      }`}
                    >
                      {ev.severity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom 3-Column Inspector + Security Alert + Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {selectedLog && (
          <div className="rounded-[20px] bd-card p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display font-extrabold text-base">
                  Selected · {selectedLog.action}
                </h3>
                <p className="text-xs bd-text-muted">
                  {selectedLog.time} · {selectedLog.actorName} · {selectedLog.device}
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-amber">
                {selectedLog.severity}
              </span>
            </div>

            <table className="w-full text-xs">
              <thead className="bd-text-muted border-b bd-divider text-left">
                <tr>
                  <th className="py-2">FIELD</th>
                  <th className="py-2">BEFORE</th>
                  <th className="py-2">AFTER</th>
                </tr>
              </thead>
              <tbody className="divide-y bd-divider">
                <tr>
                  <td className="py-2.5 pr-2 font-medium">{selectedLog.target}</td>
                  <td className="py-2.5 font-mono-num text-rose-500">
                    {selectedLog.diffBefore || 'Previous'}
                  </td>
                  <td className="py-2.5 font-mono-num text-emerald-500 font-bold">
                    {selectedLog.diffAfter || 'Updated'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium">Branches affected</td>
                  <td className="py-2.5">—</td>
                  <td className="py-2.5 font-semibold">{selectedLog.branch}</td>
                </tr>
              </tbody>
            </table>

            {selectedLog.reason && (
              <p className="text-xs bd-text-muted leading-relaxed">{selectedLog.reason}</p>
            )}
          </div>
        )}

        {/* Sign-in Alerts */}
        <div className="rounded-[20px] bd-card p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-extrabold text-base">Sign-in alerts</h3>
              <p className="text-xs bd-text-muted">Needs your attention</p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" /> High
            </span>
          </div>

          <div className="rounded-2xl p-4 bd-badge-rose space-y-1">
            <p className="font-bold text-xs sm:text-sm">
              3 failed sign-ins for admin@bigdhub.cafe
            </p>
            <p className="text-xs opacity-90">
              Today 10:11 – 10:12 AM · Chrome on Windows · new device
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => pushToast({ title: 'Locked suspicious session IP', tone: 'rose' })}
              className="px-4 py-2 rounded-full bd-btn-secondary text-xs text-rose-500 font-bold cursor-pointer"
            >
              Lock account
            </button>
            <button
              type="button"
              onClick={() => pushToast({ title: 'Marked sign-in alert as verified', tone: 'emerald' })}
              className="px-4 py-2 rounded-full bd-btn-secondary text-xs cursor-pointer"
            >
              It was me
            </button>
          </div>
        </div>

        {/* Audit Settings */}
        <div className="rounded-[20px] bd-card p-5 space-y-3">
          <div>
            <h3 className="font-display font-extrabold text-base">Audit settings</h3>
            <p className="text-xs bd-text-muted">Who is told and what is required</p>
          </div>

          <div className="space-y-2.5 text-xs sm:text-sm">
            {[
              { label: 'Email me high-severity events', on: true },
              { label: 'Weekly audit digest · Mondays', on: true },
              { label: 'Require a reason for price changes', on: true },
              { label: 'Require a reason for point adjustments', on: true },
            ].map((s) => (
              <div key={s.label} className="flex items-center justify-between gap-2">
                <span>{s.label}</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-emerald">
                  On
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// Am10: MOBILE ADMIN "MORE" SCREEN (`Am10 Admin – More (mobile).pdf`)
// ============================================================================
export const AdminMobileMoreView: React.FC = () => {
  const { setAdminScreen, setPortal, logoutToAuth } = useStore();

  const rows: {
    id: AdminScreen;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'branches',
      title: 'Branches',
      subtitle: 'Hours, delivery and status',
      icon: MapPin,
    },
    {
      id: 'attendance',
      title: 'Attendance & selfies',
      subtitle: 'Clock-ins, QR ID and selfie checks',
      icon: UserCheck,
    },
    {
      id: 'points',
      title: 'Big D. Points',
      subtitle: 'Earn rates, rewards, adjustments',
      icon: Star,
    },
    {
      id: 'apriori',
      title: 'Apriori & loyalty rules',
      subtitle: 'Bundle graph, daily diffs & oil guardrail',
      icon: Network,
    },
    {
      id: 'customers',
      title: 'Customers',
      subtitle: 'Profiles, tiers and order history',
      icon: Users,
    },
    {
      id: 'reports',
      title: 'Reports',
      subtitle: 'Sales, products, staff and exports',
      icon: BarChart3,
    },
    {
      id: 'audit',
      title: 'Audit log',
      subtitle: 'Every change, who and when',
      icon: ClipboardList,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-black">More</h1>
        <p className="text-sm bd-text-muted mt-1">Everything else you manage</p>
      </div>

      {/* Admin Identity Card */}
      <div className="rounded-[20px] bd-card p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-amber-400 text-zinc-950 font-display font-extrabold text-sm flex items-center justify-center">
            LM
          </div>
          <div>
            <p className="font-display font-bold text-base">Lia M.</p>
            <p className="text-xs bd-text-muted">Admin · All 4 branches</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPortal('customer')}
          className="px-3 py-1.5 rounded-full bd-btn-secondary text-xs cursor-pointer"
        >
          Customer App
        </button>
      </div>

      {/* Grouped Navigation List */}
      <div className="rounded-[20px] bd-card divide-y bd-divider overflow-hidden">
        {rows.map((r) => {
          const Icon = r.icon;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setAdminScreen(r.id)}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--bd-surface-elevated)] cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bd-badge-emerald flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-display font-bold text-sm">{r.title}</p>
                  <p className="text-xs bd-text-muted">{r.subtitle}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 bd-text-muted shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Sign out */}
      <button
        type="button"
        onClick={() => logoutToAuth('admin')}
        className="w-full py-4 rounded-[20px] bd-card text-sm font-extrabold text-rose-500 cursor-pointer"
      >
        Sign out
      </button>
    </div>
  );
};
