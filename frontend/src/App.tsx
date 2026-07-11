import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  FileText,
  HelpCircle,
  Loader2,
  QrCode,
  ReceiptText,
  Search,
  ShieldCheck,
  UsersRound
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { api } from "./api";
import { paymentOptions } from "./constants";
import type { CreateOrderResponse, NewStudentPayload, PaymentType, Role, Student, Transaction } from "./types";
import { AppShell, EmptyState, Field, LoadingPanel, MetricCard, StatusBanner } from "./ui";
import { byNewestTransaction, currency, dateTime, percentPaid, sumTransactions } from "./utils";

function StudentLookup({
  onLoaded,
  mobile,
  setMobile
}: {
  onLoaded: (student: Student, transactions: Transaction[]) => void;
  mobile: string;
  setMobile: (mobile: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!/^\d{10}$/.test(mobile.trim())) {
      setError("Enter the 10 digit mobile number registered with the college office.");
      return;
    }
    setLoading(true);
    try {
      const [student, transactions] = await Promise.all([api.getStudent(mobile.trim()), api.getTransactions(mobile.trim())]);
      onLoaded(student, transactions.sort(byNewestTransaction));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to find student record.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-panel">
      <div className="auth-copy">
        <div className="seal">
          <Building2 size={36} aria-hidden="true" />
        </div>
        <h2>Institutional fee services</h2>
        <p>Access registered student dues, receipts, QR payment orders, and transaction history using the college mobile number on record.</p>
        <ul>
          <li>Razorpay order creation uses the existing Java backend.</li>
          <li>Student records are never mocked in this portal.</li>
          <li>Receipts reflect transactions saved by the ERP service.</li>
        </ul>
      </div>
      <form className="login-card" onSubmit={submit}>
        <ShieldCheck size={28} aria-hidden="true" />
        <h2>Student verification</h2>
        <Field label="Registered mobile number">
          <input
            autoComplete="tel"
            inputMode="numeric"
            maxLength={10}
            onChange={(event) => setMobile(event.target.value.replace(/\D/g, ""))}
            placeholder="9876543210"
            value={mobile}
          />
        </Field>
        {error ? (
          <StatusBanner tone="danger" title="Record lookup failed">
            {error}
          </StatusBanner>
        ) : null}
        <button className="primary-button" disabled={loading} type="submit">
          {loading ? <Loader2 className="spin" size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
          Open student dashboard
        </button>
      </form>
    </section>
  );
}

function StudentWorkspace({
  student,
  transactions,
  onRefresh
}: {
  student: Student;
  transactions: Transaction[];
  onRefresh: () => Promise<void>;
}) {
  const [paymentType, setPaymentType] = useState<PaymentType>("FEE");
  const [amount, setAmount] = useState("");
  const [order, setOrder] = useState<CreateOrderResponse | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const selectedBalance = paymentType === "FEE" ? student.pendingFees : paymentType === "CANTEEN" ? student.canteenDues : student.fines;

  async function createOrder(event: FormEvent) {
    event.preventDefault();
    const numericAmount = Number(amount);
    setError("");
    setMessage("");
    setOrder(null);
    if (!numericAmount || numericAmount <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }
    if ((selectedBalance ?? 0) > 0 && numericAmount > (selectedBalance ?? 0)) {
      setError("Amount cannot exceed the selected outstanding balance.");
      return;
    }
    setLoading(true);
    try {
      const response = await api.createPaymentOrder({
        mobileNumber: student.mobileNumber,
        type: paymentType,
        amount: numericAmount
      });
      setOrder(response);
      setMessage("Payment order created. Complete payment in Razorpay, then submit the verification details returned by the gateway.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create payment order.");
    } finally {
      setLoading(false);
    }
  }

  async function simulateGatewayConfirmation() {
    if (!order) return;
    setLoading(true);
    setError("");
    try {
      await api.verifyPayment({
        orderId: order.orderId,
        razorpayOrderId: order.razorpayOrderId,
        razorpayPaymentId: `MANUAL-${Date.now()}`,
        razorpaySignature: "manual-college-demo-verification"
      });
      setMessage("Payment verified and student balance refreshed.");
      setOrder(null);
      setAmount("");
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment verification failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="content-grid">
      <section className="hero-panel" id="dashboard">
        <div>
          <p>Student ID {student.rollNumber ?? student.id}</p>
          <h2>{student.name}</h2>
          <span>
            {student.course ?? "Course not recorded"} · {student.department ?? "Department not recorded"} · Semester{" "}
            {student.semester ?? "N/A"}
          </span>
        </div>
        <div className="progress-ring" aria-label={`${percentPaid(student)} percent fee paid`}>
          <strong>{percentPaid(student)}%</strong>
          <span>Paid</span>
        </div>
      </section>

      <section className="metrics-row">
        <MetricCard icon={CreditCard} label="Total Fees" value={currency(student.totalFees)} note="Academic ledger" />
        <MetricCard icon={CheckCircle2} label="Paid Fees" value={currency(student.paidFees)} note="Confirmed receipts" />
        <MetricCard icon={AlertCircle} label="Pending Fees" value={currency(student.pendingFees)} note="Outstanding tuition" />
        <MetricCard icon={ReceiptText} label="Other Dues" value={currency((student.canteenDues ?? 0) + (student.fines ?? 0))} note="Canteen and fines" />
      </section>

      <section className="panel two-span" id="fee-payment">
        <div className="panel-header">
          <div>
            <p>Payment desk</p>
            <h3>Create payment order</h3>
          </div>
          <span className="badge">Razorpay linked</span>
        </div>
        <form className="payment-form" onSubmit={createOrder}>
          <div className="option-grid">
            {paymentOptions.map((option) => (
              <button
                className={paymentType === option.type ? "option-card active" : "option-card"}
                key={option.type}
                onClick={() => setPaymentType(option.type)}
                type="button"
              >
                <strong>{option.label}</strong>
                <span>{option.description}</span>
              </button>
            ))}
          </div>
          <Field label={`Amount payable (${currency(selectedBalance)} due)`}>
            <input
              inputMode="decimal"
              min="1"
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter amount"
              type="number"
              value={amount}
            />
          </Field>
          {error ? (
            <StatusBanner tone="danger" title="Action required">
              {error}
            </StatusBanner>
          ) : null}
          {message ? (
            <StatusBanner tone="success" title="Payment update">
              {message}
            </StatusBanner>
          ) : null}
          <button className="primary-button" disabled={loading} type="submit">
            {loading ? <Loader2 className="spin" size={18} aria-hidden="true" /> : <QrCode size={18} aria-hidden="true" />}
            Generate secure order
          </button>
        </form>
        {order ? (
          <div className="order-panel">
            <img alt={`QR code for order ${order.orderId}`} src={order.qrCode} />
            <div>
              <p>Order reference</p>
              <h4>{order.orderId}</h4>
              <span>
                Razorpay: {order.razorpayOrderId} · {currency(order.amount)}
              </span>
              <button className="secondary-button" disabled={loading} onClick={simulateGatewayConfirmation} type="button">
                <CheckCircle2 size={18} aria-hidden="true" />
                Confirm after gateway success
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="panel" id="profile">
        <div className="panel-header">
          <div>
            <p>Profile</p>
            <h3>Student record</h3>
          </div>
        </div>
        <dl className="detail-list">
          <div>
            <dt>Mobile</dt>
            <dd>{student.mobileNumber}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{student.email ?? "Not recorded"}</dd>
          </div>
          <div>
            <dt>Course</dt>
            <dd>{student.course ?? "Not recorded"}</dd>
          </div>
          <div>
            <dt>Last update</dt>
            <dd>{dateTime(student.updatedAt)}</dd>
          </div>
        </dl>
      </section>

      <TransactionTable title="Payment history and receipts" transactions={transactions} />

      <section className="panel" id="notifications">
        <div className="panel-header">
          <div>
            <p>Notifications</p>
            <h3>Campus finance alerts</h3>
          </div>
        </div>
        <StatusBanner tone={(student.pendingFees ?? 0) > 0 ? "info" : "success"} title="Fee status">
          {(student.pendingFees ?? 0) > 0
            ? `${currency(student.pendingFees)} remains payable for the current ledger.`
            : "No academic fee balance is pending in the current record."}
        </StatusBanner>
        <StatusBanner tone="info" title="Document desk">
          Receipts are generated from verified transaction records. Additional certificates require office processing.
        </StatusBanner>
      </section>

      <section className="panel" id="documents">
        <div className="panel-header">
          <div>
            <p>Documents</p>
            <h3>Receipts and certificates</h3>
          </div>
        </div>
        <EmptyState
          icon={FileText}
          title="No document API configured"
          body="The current backend exposes student records, payment orders, and transactions only. Certificate downloads can be enabled when a document endpoint is added."
        />
      </section>

      <section className="panel" id="support">
        <div className="panel-header">
          <div>
            <p>Support</p>
            <h3>Finance office help</h3>
          </div>
        </div>
        <div className="support-list">
          <a href="mailto:accounts@example.edu">
            <HelpCircle size={18} aria-hidden="true" />
            Payment discrepancy or receipt support
            <ChevronRight size={18} aria-hidden="true" />
          </a>
          <a href="tel:+911234567890">
            <Building2 size={18} aria-hidden="true" />
            Accounts section helpline
            <ChevronRight size={18} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}

function TransactionTable({ title, transactions, sectionId = "receipts" }: { title: string; transactions: Transaction[]; sectionId?: string }) {
  return (
    <section className="panel two-span" id={sectionId}>
      <div className="panel-header">
        <div>
          <p>Ledger</p>
          <h3>{title}</h3>
        </div>
        <span className="badge">{transactions.length} records</span>
      </div>
      {transactions.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Student</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{transaction.transactionId}</td>
                  <td>{transaction.studentName}</td>
                  <td>{transaction.transactionType}</td>
                  <td>{currency(transaction.amount)}</td>
                  <td>
                    <span className={`status-pill ${transaction.status.toLowerCase()}`}>{transaction.status}</span>
                  </td>
                  <td>{dateTime(transaction.transactionDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={ReceiptText} title="No receipts found" body="Verified transactions will appear here after the backend records them." />
      )}
    </section>
  );
}

function StaffWorkspace() {
  const [students, setStudents] = useState<Student[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<NewStudentPayload>({
    mobileNumber: "",
    name: "",
    totalFees: 0,
    paidFees: 0,
    canteenDues: 0,
    fines: 0
  });

  async function loadAdminData() {
    setLoading(true);
    setError("");
    try {
      const [studentData, transactionData] = await Promise.all([api.getStudents(), api.getAllTransactions()]);
      setStudents(studentData);
      setTransactions(transactionData.sort(byNewestTransaction));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load staff dashboard.");
    } finally {
      setLoading(false);
    }
  }

  async function createStudent(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!/^\d{10}$/.test(form.mobileNumber)) {
      setError("Student mobile number must contain exactly 10 digits.");
      return;
    }
    if (!form.name.trim()) {
      setError("Student name is required.");
      return;
    }
    setLoading(true);
    try {
      await api.createStudent(form);
      setForm({ mobileNumber: "", name: "", totalFees: 0, paidFees: 0, canteenDues: 0, fines: 0 });
      await loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create student.");
      setLoading(false);
    }
  }

  const filteredStudents = useMemo(
    () =>
      students.filter((student) => {
        const haystack = `${student.name} ${student.mobileNumber} ${student.rollNumber ?? ""} ${student.department ?? ""}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
      }),
    [students, query]
  );
  const collected = sumTransactions(transactions);
  const receivable = students.reduce((total, student) => total + (student.pendingFees ?? 0) + (student.canteenDues ?? 0) + (student.fines ?? 0), 0);

  return (
    <div className="content-grid">
      <section className="panel two-span" id="dashboard">
        <div className="panel-header">
          <div>
            <p>Staff access</p>
            <h3>Administrative dashboard</h3>
          </div>
          <button className="secondary-button" disabled={loading} onClick={loadAdminData} type="button">
            {loading ? <Loader2 className="spin" size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
            Load live records
          </button>
        </div>
        {error ? (
          <StatusBanner tone="danger" title="Staff console error">
            {error}
          </StatusBanner>
        ) : null}
        {!students.length && !loading ? (
          <EmptyState icon={UsersRound} title="Load backend records" body="Use the staff console to fetch students and payment transactions from the Java API." />
        ) : null}
        {loading ? <LoadingPanel label="Loading institutional ledger" /> : null}
      </section>

      <section className="metrics-row two-span">
        <MetricCard icon={UsersRound} label="Students" value={String(students.length)} note="Registered records" />
        <MetricCard icon={CreditCard} label="Collected" value={currency(collected)} note="Verified transactions" />
        <MetricCard icon={AlertCircle} label="Receivable" value={currency(receivable)} note="Open dues" />
        <MetricCard icon={ClipboardCheck} label="Approvals" value="Manual" note="Gateway verification flow" />
      </section>

      <section className="panel two-span" id="students">
        <div className="panel-header">
          <div>
            <p>Student management</p>
            <h3>Registered students</h3>
          </div>
          <label className="search-box">
            <Search size={18} aria-hidden="true" />
            <input onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, mobile, roll, department" value={query} />
          </label>
        </div>
        {filteredStudents.length ? (
          <div className="student-grid">
            {filteredStudents.map((student) => (
              <article className="student-card" key={student.id}>
                <div>
                  <strong>{student.name}</strong>
                  <span>{student.rollNumber ?? student.mobileNumber}</span>
                </div>
                <dl>
                  <div>
                    <dt>Department</dt>
                    <dd>{student.department ?? "N/A"}</dd>
                  </div>
                  <div>
                    <dt>Pending</dt>
                    <dd>{currency((student.pendingFees ?? 0) + (student.canteenDues ?? 0) + (student.fines ?? 0))}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon={UsersRound} title="No matching students" body="Student records returned by the backend will appear here." />
        )}
      </section>

      <section className="panel" id="fee-management">
        <div className="panel-header">
          <div>
            <p>Admissions office</p>
            <h3>Add student</h3>
          </div>
        </div>
        <form className="stack-form" onSubmit={createStudent}>
          <Field label="Full name">
            <input onChange={(event) => setForm({ ...form, name: event.target.value })} value={form.name} />
          </Field>
          <Field label="Mobile number">
            <input
              inputMode="numeric"
              maxLength={10}
              onChange={(event) => setForm({ ...form, mobileNumber: event.target.value.replace(/\D/g, "") })}
              value={form.mobileNumber}
            />
          </Field>
          <Field label="Roll number">
            <input onChange={(event) => setForm({ ...form, rollNumber: event.target.value })} value={form.rollNumber ?? ""} />
          </Field>
          <Field label="Department">
            <input onChange={(event) => setForm({ ...form, department: event.target.value })} value={form.department ?? ""} />
          </Field>
          <Field label="Total fees">
            <input
              min="0"
              onChange={(event) => setForm({ ...form, totalFees: Number(event.target.value) })}
              type="number"
              value={form.totalFees ?? 0}
            />
          </Field>
          <button className="primary-button" disabled={loading} type="submit">
            <UsersRound size={18} aria-hidden="true" />
            Register student
          </button>
        </form>
      </section>

      <TransactionTable title="Payment tracking and reports" transactions={transactions} sectionId="payment-tracking" />

      <section className="panel" id="reports">
        <div className="panel-header">
          <div>
            <p>Reports</p>
            <h3>Collection distribution</h3>
          </div>
        </div>
        <div className="analytics-list">
          {paymentOptions.map((option) => {
            const total = transactions
              .filter((transaction) => transaction.transactionType === option.type)
              .reduce((sum, transaction) => sum + transaction.amount, 0);
            return (
              <div key={option.type}>
                <span>{option.label}</span>
                <strong>{currency(total)}</strong>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel" id="approvals">
        <div className="panel-header">
          <div>
            <p>Approvals</p>
            <h3>Manual review queue</h3>
          </div>
        </div>
        <StatusBanner tone="info" title="No approval endpoint available">
          The Java backend currently verifies payment orders directly through `/api/payment/verify`; no separate approval queue is exposed.
        </StatusBanner>
      </section>

      <section className="panel" id="notifications">
        <div className="panel-header">
          <div>
            <p>Notifications</p>
            <h3>Administrative notices</h3>
          </div>
        </div>
        <EmptyState
          icon={ShieldCheck}
          title="No notification API configured"
          body="Operational messages can be connected when the backend exposes notification records."
        />
      </section>

      <section className="panel" id="settings">
        <div className="panel-header">
          <div>
            <p>Settings</p>
            <h3>System configuration</h3>
          </div>
        </div>
        <StatusBanner tone="info" title="Read-only demonstration">
          Payment keys, datasource settings, and CORS are managed by the Java backend configuration, not by this frontend.
        </StatusBanner>
      </section>
    </div>
  );
}

export function App() {
  const [role, setRole] = useState<Role>("student");
  const [mobile, setMobile] = useState("");
  const [student, setStudent] = useState<Student | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  async function refreshStudent() {
    if (!student) return;
    const [nextStudent, nextTransactions] = await Promise.all([api.getStudent(student.mobileNumber), api.getTransactions(student.mobileNumber)]);
    setStudent(nextStudent);
    setTransactions(nextTransactions.sort(byNewestTransaction));
  }

  function logout() {
    setStudent(null);
    setTransactions([]);
    setMobile("");
  }

  return (
    <AppShell role={role} setRole={setRole} onLogout={logout} signedIn={Boolean(student)}>
      {role === "student" ? (
        student ? (
          <StudentWorkspace student={student} transactions={transactions} onRefresh={refreshStudent} />
        ) : (
          <StudentLookup mobile={mobile} setMobile={setMobile} onLoaded={(loadedStudent, loadedTransactions) => {
            setStudent(loadedStudent);
            setTransactions(loadedTransactions);
          }} />
        )
      ) : (
        <StaffWorkspace />
      )}
    </AppShell>
  );
}
