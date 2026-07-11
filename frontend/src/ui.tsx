import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Loader2,
  LogOut,
  ReceiptText,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  UsersRound
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type React from "react";
import type { Role } from "./types";

export function Field({
  label,
  value,
  children
}: {
  label: string;
  value?: string | number;
  children?: React.ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children ?? <input value={value ?? ""} readOnly />}
    </label>
  );
}

export function StatusBanner({
  tone,
  title,
  children
}: {
  tone: "info" | "success" | "danger";
  title: string;
  children: React.ReactNode;
}) {
  const Icon = tone === "success" ? CheckCircle2 : tone === "danger" ? AlertCircle : ShieldCheck;
  return (
    <div className={`status-banner ${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <Icon size={20} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function MetricCard({ icon: Icon, label, value, note }: { icon: LucideIcon; label: string; value: string; note: string }) {
  return (
    <article className="metric-card">
      <div className="metric-icon">
        <Icon size={22} aria-hidden="true" />
      </div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{note}</span>
      </div>
    </article>
  );
}

export function EmptyState({ icon: Icon, title, body }: { icon: LucideIcon; title: string; body: string }) {
  return (
    <div className="empty-state">
      <Icon size={34} aria-hidden="true" />
      <strong>{title}</strong>
      <p>{body}</p>
    </div>
  );
}

export function LoadingPanel({ label }: { label: string }) {
  return (
    <div className="loading-panel" role="status">
      <Loader2 className="spin" size={24} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function AppShell({
  role,
  setRole,
  children,
  onLogout,
  signedIn
}: {
  role: Role;
  setRole: (role: Role) => void;
  children: React.ReactNode;
  onLogout: () => void;
  signedIn: boolean;
}) {
  const navItems: Array<[LucideIcon, string]> =
    role === "student"
      ? [
          [LayoutDashboard, "Dashboard"],
          [CreditCard, "Fee Payment"],
          [ReceiptText, "Receipts"],
          [Bell, "Notifications"],
          [FileText, "Documents"],
          [HelpCircle, "Support"]
        ]
      : [
          [LayoutDashboard, "Dashboard"],
          [UsersRound, "Students"],
          [CreditCard, "Fee Management"],
          [ReceiptText, "Payment Tracking"],
          [ClipboardCheck, "Approvals"],
          [SlidersHorizontal, "Reports"],
          [Settings, "Settings"]
        ];

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Primary">
        <div className="brand-block">
          <div className="brand-mark">
            <GraduationCap size={28} aria-hidden="true" />
          </div>
          <div>
            <strong>Smart EduPay</strong>
            <span>College ERP Payment Cell</span>
          </div>
        </div>
        <nav>
          {navItems.map(([Icon, label]) => (
            <a href={`#${label.toLowerCase().replace(/\s+/g, "-")}`} key={label}>
              <Icon size={18} aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <p>Government College Finance Portal</p>
            <h1>{role === "student" ? "Student payment workspace" : "Staff administration console"}</h1>
          </div>
          <div className="topbar-actions">
            <div className="role-toggle" aria-label="Select workspace">
              <button className={role === "student" ? "active" : ""} onClick={() => setRole("student")} type="button">
                Student
              </button>
              <button className={role === "staff" ? "active" : ""} onClick={() => setRole("staff")} type="button">
                Staff
              </button>
            </div>
            {signedIn ? (
              <button className="ghost-button" onClick={onLogout} type="button">
                <LogOut size={18} aria-hidden="true" />
                Sign out
              </button>
            ) : null}
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
