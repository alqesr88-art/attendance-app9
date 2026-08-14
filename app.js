const e = React.createElement;
const { useState, useEffect, useCallback, useMemo } = React;

// ---------- tiny icon set (no external icon lib needed) ----------
function Icon({ name, size = 16, color = "currentColor" }) {
  const s = { width: size, height: size, display: "block" };
  const c = { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  const svg = (children) => e("svg", { style: s, viewBox: "0 0 24 24", ...c }, children);
  switch (name) {
    case "grid": return svg([
      e("rect", { key:1, x:"3", y:"3", width:"7", height:"7", rx:"1.5" }),
      e("rect", { key:2, x:"14", y:"3", width:"7", height:"7", rx:"1.5" }),
      e("rect", { key:3, x:"3", y:"14", width:"7", height:"7", rx:"1.5" }),
      e("rect", { key:4, x:"14", y:"14", width:"7", height:"7", rx:"1.5" }),
    ]);
    case "users": return svg([
      e("circle", { key:1, cx:"9", cy:"8", r:"3.2" }),
      e("path", { key:2, d:"M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" }),
      e("circle", { key:3, cx:"17", cy:"8.5", r:"2.6" }),
      e("path", { key:4, d:"M21 20c0-2.6-1.9-4.6-4.3-5.2" }),
    ]);
    case "calendar": return svg([
      e("rect", { key:1, x:"3", y:"4.5", width:"18", height:"16", rx:"2" }),
      e("path", { key:2, d:"M3 9.5h18M8 2.5v4M16 2.5v4M8.5 14l2 2 4.5-4.5" }),
    ]);
    case "bars": return svg(e("path", { d:"M4 20V12M12 20V6M20 20v-9" }));
    case "plus": return svg(e("path", { d:"M12 5v14M5 12h14" }));
    case "trash": return svg(e("path", { d:"M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13" }));
    case "x": return svg(e("path", { d:"M6 6l12 12M18 6L6 18" }));
    case "check": return svg(e("path", { d:"M5 12.5l4.5 4.5L19 7" }));
    case "clock": return svg([
      e("circle", { key:1, cx:"12", cy:"12", r:"8.5" }),
      e("path", { key:2, d:"M12 7.5V12l3.2 2" }),
    ]);
    case "ban": return svg([
      e("circle", { key:1, cx:"12", cy:"12", r:"8.5" }),
      e("path", { key:2, d:"M6.3 6.3l11.4 11.4" }),
    ]);
    case "leaf": return svg([
      e("path", { key:1, d:"M5 19c0-8 5-14 14-14 0 9-6 14-14 14z" }),
      e("path", { key:2, d:"M5 19c2-3 5-6 9-9" }),
    ]);
    case "chevronRight": return svg(e("path", { d:"M9 6l6 6-6 6" }));
    case "chevronLeft": return svg(e("path", { d:"M15 6l-6 6 6 6" }));
    case "loader": return e("svg", { style: {...s, animation: "spin 1s linear infinite"}, viewBox: "0 0 24 24", ...c }, e("path", { d:"M12 3a9 9 0 1 0 9 9" }));
    case "sheet": return svg([
      e("rect", { key:1, x:"3.5", y:"3.5", width:"17", height:"17", rx:"2" }),
      e("path", { key:2, d:"M3.5 9.5h17M9 3.5v17M14.5 3.5v17M3.5 15h17" }),
    ]);
    case "printer": return svg([
      e("path", { key:1, d:"M6 9V4h12v5" }),
      e("rect", { key:2, x:"4", y:"9", width:"16", height:"8", rx:"1.5" }),
      e("path", { key:3, d:"M7 17h10v4H7z" }),
    ]);
    case "note": return svg([
      e("path", { key:1, d:"M6 3h9l3 3v15H6z" }),
      e("path", { key:2, d:"M15 3v3h3" }),
      e("path", { key:3, d:"M8.5 12h7M8.5 15.5h7M8.5 8.5h4" }),
    ]);
    case "search": return svg([
      e("circle", { key:1, cx:"10.5", cy:"10.5", r:"6.5" }),
      e("path", { key:2, d:"M20 20l-4.8-4.8" }),
    ]);
    case "lock": return svg([
      e("rect", { key:1, x:"4.5", y:"10.5", width:"15", height:"10", rx:"2" }),
      e("path", { key:2, d:"M7.5 10.5V7a4.5 4.5 0 0 1 9 0v3.5" }),
    ]);
    default: return null;
  }
}

// ---------- constants ----------
const STATUS = {
  present: { label: "حاضر", color: "#34D399", bg: "rgba(52,211,153,0.14)", icon: "check" },
  late: { label: "متأخر", color: "#FBBF24", bg: "rgba(251,191,36,0.14)", icon: "clock" },
  absent: { label: "غائب", color: "#F87171", bg: "rgba(248,113,113,0.14)", icon: "ban" },
  leave: { label: "إجازة", color: "#818CF8", bg: "rgba(129,140,248,0.14)", icon: "leaf" },
};
const STATUS_ORDER = ["present", "late", "absent", "leave"];
const STATUS_LETTER = { present: "ح", late: "ت", absent: "غ", leave: "إ" };
const MONTH_NAMES = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const WEEKDAY_NAMES = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];

function pad(n) { return String(n).padStart(2, "0"); }
function toDateKey(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function monthKey(y, m) { return `${y}-${pad(m + 1)}`; }
function daysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }

// entries are stored as { status, note }; this also reads older plain-string entries for backward compatibility
function getEntry(dayData, empId) {
  const v = dayData ? dayData[empId] : undefined;
  if (!v) return { status: null, note: "" };
  if (typeof v === "string") return { status: v, note: "" };
  return { status: v.status || null, note: v.note || "" };
}

// ---------- Supabase config ----------
// Fill these in with your project's values from Supabase → Project Settings → API
const SUPABASE_URL = "https://oectllsbscvttzvkdvut.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Vv3XII2BEQS6kIAectLrVQ_0mxs1AcF";
const supabase = (SUPABASE_URL.startsWith("http") && window.supabase)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// ---------- storage layer (Supabase = real shared database across all devices) ----------
const storage = {
  async get(key) {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase.from("kv_store").select("value").eq("key", key).maybeSingle();
      if (error) { console.error(error); return null; }
      if (!data) return null;
      return { value: data.value };
    } catch (err) { console.error(err); return null; }
  },
  async set(key, value) {
    if (!supabase) return null;
    try {
      const { error } = await supabase.from("kv_store").upsert({ key, value, updated_at: new Date().toISOString() });
      if (error) { console.error(error); return null; }
      return { value };
    } catch (err) { console.error(err); return null; }
  },
};

function PasswordGate({ children }) {
  const [savedHash, setSavedHash] = useState(undefined); // undefined = loading, null = no password set
  const [unlocked, setUnlocked] = useState(false);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("enter"); // "enter" | "setup"
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      const res = await storage.get("app_password");
      if (res && res.value) {
        setSavedHash(res.value);
        setUnlocked(sessionStorage.getItem("attendance_app::unlocked") === "1");
      } else {
        setSavedHash(null);
        setMode("setup");
      }
    })();
  }, []);

  const submitSetup = async () => {
    if (input.trim().length < 4) { setErr("كلمة المرور لازم تكون 4 أحرف على الأقل."); return; }
    const res = await storage.set("app_password", input.trim());
    if (!res) { setErr("تعذّر الاتصال بقاعدة البيانات."); return; }
    sessionStorage.setItem("attendance_app::unlocked", "1");
    setUnlocked(true);
  };

  const submitEnter = () => {
    if (input === savedHash) {
      sessionStorage.setItem("attendance_app::unlocked", "1");
      setUnlocked(true);
      setErr("");
    } else {
      setErr("كلمة المرور غير صحيحة.");
    }
  };

  const resetPassword = async () => {
    if (!window.confirm("هيتم حذف كلمة المرور الحالية وتقدر تحط وحدة جديدة. متأكد؟")) return;
    await storage.set("app_password", "");
    setSavedHash(null);
    setMode("setup");
    setInput("");
  };

  if (savedHash === undefined) return null;
  if (unlocked) return children;

  return e("div", { dir: "rtl", style: styles.gateWrap }, [
    e("div", { key:1, style: styles.gateCard }, [
      e("div", { key:1, style: styles.gateIcon }, e(Icon, { name: "lock", size: 22, color: "#2DD4BF" })),
      e("div", { key:2, style: styles.gateTitle }, mode === "setup" ? "إنشاء كلمة مرور" : "سجل الحضور محمي"),
      e("div", { key:3, style: styles.gateSub }, mode === "setup" ? "هتستخدمها كل مرة تفتح فيها الموقع من هذا الجهاز." : "أدخل كلمة المرور للدخول."),
      e("input", {
        key:4, type: "password", style: styles.gateInput, placeholder: "كلمة المرور", value: input,
        onChange: ev => { setInput(ev.target.value); setErr(""); },
        onKeyDown: ev => { if (ev.key === "Enter") (mode === "setup" ? submitSetup() : submitEnter()); },
      }),
      err && e("div", { key:5, style: styles.gateErr }, err),
      e("button", { key:6, onClick: mode === "setup" ? submitSetup : submitEnter, style: styles.gatePrimaryBtn }, mode === "setup" ? "حفظ والدخول" : "دخول"),
      mode === "enter" && e("button", { key:7, onClick: resetPassword, style: styles.gateResetBtn }, "نسيت كلمة المرور؟"),
    ]),
  ]);
}

function AttendanceApp() {
  const [tab, setTab] = useState("dashboard");
  const [employees, setEmployees] = useState(null);
  const [attendanceCache, setAttendanceCache] = useState({});
  const [today] = useState(new Date());
  const [reportDate, setReportDate] = useState(new Date());
  const [error, setError] = useState(supabase ? "" : "لسه محطتش بيانات الاتصال بقاعدة البيانات (Supabase). التطبيق مش هيحفظ أي بيانات لحد ما تظبطها.");
  const [savingId, setSavingId] = useState(null);
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [search, setSearch] = useState("");

  const todayKey = toDateKey(today);
  const todayMonthKey = monthKey(today.getFullYear(), today.getMonth());
  const reportMonthKey = monthKey(reportDate.getFullYear(), reportDate.getMonth());

  const loadEmployees = useCallback(async () => {
    const res = await storage.get("employees");
    setEmployees(res ? JSON.parse(res.value) : []);
  }, []);

  const loadMonth = useCallback(async (mKey) => {
    const res = await storage.get(`attendance:${mKey}`);
    const data = res ? JSON.parse(res.value) : {};
    setAttendanceCache((prev) => ({ ...prev, [mKey]: data }));
  }, []);

  useEffect(() => { loadEmployees(); loadMonth(todayMonthKey); }, []);
  useEffect(() => { if (!attendanceCache[reportMonthKey]) loadMonth(reportMonthKey); }, [reportMonthKey]);

  const saveEmployees = async (list) => {
    setEmployees(list);
    const res = await storage.set("employees", JSON.stringify(list));
    if (!res) setError("تعذّر حفظ بيانات الموظفين — تأكد من الاتصال بالإنترنت.");
  };

  const setStatus = async (dateKey, mKey, empId, status) => {
    setSavingId(empId + dateKey);
    const current = attendanceCache[mKey] || {};
    const dayData = { ...(current[dateKey] || {}) };
    const existing = getEntry(dayData, empId);
    if (existing.status === status) delete dayData[empId];
    else dayData[empId] = { status, note: existing.note || "" };
    const updated = { ...current, [dateKey]: dayData };
    setAttendanceCache((prev) => ({ ...prev, [mKey]: updated }));
    const res = await storage.set(`attendance:${mKey}`, JSON.stringify(updated));
    if (!res) setError("تعذّر حفظ الحضور — تأكد من الاتصال بالإنترنت.");
    setSavingId(null);
  };

  const setNote = async (dateKey, mKey, empId, note) => {
    const current = attendanceCache[mKey] || {};
    const dayData = { ...(current[dateKey] || {}) };
    const existing = getEntry(dayData, empId);
    dayData[empId] = { status: existing.status, note };
    const updated = { ...current, [dateKey]: dayData };
    setAttendanceCache((prev) => ({ ...prev, [mKey]: updated }));
    const res = await storage.set(`attendance:${mKey}`, JSON.stringify(updated));
    if (!res) setError("تعذّر حفظ الملاحظة — تأكد من الاتصال بالإنترنت.");
  };

  const addEmployee = () => {
    if (!newName.trim()) return;
    const list = [...(employees || []), { id: `emp_${Date.now()}_${Math.random().toString(36).slice(2,7)}`, name: newName.trim(), role: newRole.trim(), phone: newPhone.trim() }];
    saveEmployees(list);
    setNewName(""); setNewRole(""); setNewPhone("");
  };

  const removeEmployee = (id) => {
    saveEmployees((employees || []).filter((emp) => emp.id !== id));
    setConfirmDelete(null);
  };

  const todayData = attendanceCache[todayMonthKey]?.[todayKey] || {};
  const todayCounts = useMemo(() => {
    const c = { present: 0, late: 0, absent: 0, leave: 0 };
    (employees || []).forEach((emp) => { const s = getEntry(todayData, emp.id).status; if (s && c[s] !== undefined) c[s]++; });
    return c;
  }, [employees, todayData]);

  const reportMonthData = attendanceCache[reportMonthKey] || {};
  const nDays = daysInMonth(reportDate.getFullYear(), reportDate.getMonth());

  const employeeStats = useMemo(() => (employees || []).map((emp) => {
    const stats = { present: 0, late: 0, absent: 0, leave: 0 };
    for (let d = 1; d <= nDays; d++) {
      const dk = `${reportDate.getFullYear()}-${pad(reportDate.getMonth()+1)}-${pad(d)}`;
      const s = getEntry(reportMonthData[dk], emp.id).status;
      if (s && stats[s] !== undefined) stats[s]++;
    }
    return { ...emp, stats };
  }), [employees, reportMonthData, nDays, reportDate]);

  const loading = employees === null;
  const filteredEmployees = useMemo(() => {
    if (!employees) return [];
    const q = search.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(emp => emp.name.toLowerCase().includes(q) || (emp.role || "").toLowerCase().includes(q));
  }, [employees, search]);
  const filteredStats = useMemo(() => {
    const ids = new Set(filteredEmployees.map(emp => emp.id));
    return employeeStats.filter(emp => ids.has(emp.id));
  }, [employeeStats, filteredEmployees]);
  const monthLabelAr = `${MONTH_NAMES[reportDate.getMonth()]} ${reportDate.getFullYear()}`;

  const exportExcel = () => {
    const header = ["الموظف", "الوظيفة", ...Array.from({length: nDays}, (_,i)=>i+1), "حاضر","متأخر","غائب","إجازة"];
    const rows = employeeStats.map((emp) => {
      const dayCells = Array.from({length: nDays}, (_,i) => {
        const d = i+1;
        const dk = `${reportDate.getFullYear()}-${pad(reportDate.getMonth()+1)}-${pad(d)}`;
        const s = getEntry(reportMonthData[dk], emp.id).status;
        return s ? STATUS_LETTER[s] : "";
      });
      return [emp.name, emp.role || "", ...dayCells, emp.stats.present, emp.stats.late, emp.stats.absent, emp.stats.leave];
    });
    const ws = XLSX.utils.aoa_to_sheet([header, ...rows]);
    ws["!cols"] = [{wch:18},{wch:14}, ...Array.from({length:nDays},()=>({wch:3})), {wch:8},{wch:8},{wch:8},{wch:8}];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "تقرير الحضور");

    const noteRows = [];
    employeeStats.forEach((emp) => {
      for (let d = 1; d <= nDays; d++) {
        const dk = `${reportDate.getFullYear()}-${pad(reportDate.getMonth()+1)}-${pad(d)}`;
        const entry = getEntry(reportMonthData[dk], emp.id);
        if (entry.note) noteRows.push([dk, emp.name, entry.status ? STATUS[entry.status].label : "", entry.note]);
      }
    });
    if (noteRows.length > 0) {
      const notesWs = XLSX.utils.aoa_to_sheet([["التاريخ", "الموظف", "الحالة", "الملاحظة"], ...noteRows]);
      notesWs["!cols"] = [{wch:12},{wch:18},{wch:10},{wch:35}];
      XLSX.utils.book_append_sheet(wb, notesWs, "الملاحظات");
    }

    XLSX.writeFile(wb, `تقرير-الحضور-${MONTH_NAMES[reportDate.getMonth()]}-${reportDate.getFullYear()}.xlsx`);
  };

  const printReport = () => {
    document.body.setAttribute("data-print-mode", "monthly");
    window.print();
  };

  // ---------- weekly report ----------
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date(today);
    d.setDate(d.getDate() - d.getDay()); // most recent Sunday
    return d;
  });
  const weekDates = useMemo(() => Array.from({length:7}, (_,i) => {
    const d = new Date(weekStart); d.setDate(weekStart.getDate() + i); return d;
  }), [weekStart]);

  useEffect(() => {
    const neededKeys = Array.from(new Set(weekDates.map(d => monthKey(d.getFullYear(), d.getMonth()))));
    neededKeys.forEach(k => { if (!attendanceCache[k]) loadMonth(k); });
  }, [weekStart]);

  const weeklyStats = useMemo(() => (employees || []).map((emp) => {
    const stats = { present: 0, late: 0, absent: 0, leave: 0 };
    const notes = [];
    const absenceDates = [];
    weekDates.forEach(d => {
      const mKey = monthKey(d.getFullYear(), d.getMonth());
      const dk = toDateKey(d);
      const entry = getEntry(attendanceCache[mKey]?.[dk], emp.id);
      if (entry.status && stats[entry.status] !== undefined) stats[entry.status]++;
      if (entry.note) notes.push({ day: WEEKDAY_NAMES[d.getDay()], note: entry.note });
      if (entry.status === "absent") absenceDates.push(`${WEEKDAY_NAMES[d.getDay()]} ${d.getDate()}/${d.getMonth()+1}`);
    });
    const marked = stats.present + stats.late + stats.absent + stats.leave;
    const pct = marked > 0 ? Math.round(((stats.present + stats.late) / marked) * 100) : null;
    return { ...emp, stats, notes, absenceDates, pct };
  }), [employees, attendanceCache, weekDates]);

  const [weeklyEmployeeFilter, setWeeklyEmployeeFilter] = useState("all");
  const weeklyStatsFiltered = useMemo(() => {
    if (weeklyEmployeeFilter === "all") return weeklyStats;
    return weeklyStats.filter(emp => emp.id === weeklyEmployeeFilter);
  }, [weeklyStats, weeklyEmployeeFilter]);

  const printWeeklyReport = () => {
    document.body.setAttribute("data-print-mode", "weekly");
    window.print();
  };

  useEffect(() => {
    const handler = () => document.body.removeAttribute("data-print-mode");
    window.addEventListener("afterprint", handler);
    return () => window.removeEventListener("afterprint", handler);
  }, []);

  const changeReportMonth = (delta) => setReportDate(new Date(reportDate.getFullYear(), reportDate.getMonth()+delta, 1));

  return e(React.Fragment, null, [
    e("div", { key: "shell", dir: "rtl", className: "app-shell", style: styles.app }, [
    e("div", { key: "header", style: styles.header }, [
      e("div", { key:1, style: styles.brandMark }, e("div", { style: styles.brandGlyph })),
      e("div", { key:2 }, [
        e("div", { key:1, style: styles.brandTitle }, "سجل الحضور"),
        e("div", { key:2, style: styles.brandSub },
          `${["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"][today.getDay()]} · ${today.getDate()} ${MONTH_NAMES[today.getMonth()]} ${today.getFullYear()}`
        ),
      ]),
    ]),

    error && e("div", { key: "error", style: styles.errorBar }, [
      e("span", { key:1 }, error),
      e("button", { key:2, onClick: () => setError(""), style: styles.errorClose }, e(Icon, { name: "x", size: 14 })),
    ]),

    !loading && employees.length > 0 && e("div", { key: "search", style: styles.searchWrap }, [
      e(Icon, { key:1, name: "search", size: 15, color: "#5B6479" }),
      e("input", { key:2, style: styles.searchInput, placeholder: "بحث عن موظف…", value: search, onChange: ev => setSearch(ev.target.value) }),
      search && e("button", { key:3, onClick: () => setSearch(""), style: styles.searchClear }, e(Icon, { name: "x", size: 13, color: "#5B6479" })),
    ]),

    e("div", { key: "content", style: styles.content },
      loading
        ? e("div", { style: styles.loadingWrap }, [e(Icon, { key:1, name: "loader", size: 22 }), e("span", { key:2, style: { color: "#8790A3", fontSize: 13 } }, "جارٍ التحميل…")])
        : [
            tab === "dashboard" && e(Dashboard, {
              key: "dashboard", employees: filteredEmployees, counts: todayCounts, todayData,
              onSetStatus: (empId, status) => setStatus(todayKey, todayMonthKey, empId, status),
              onSetNote: (empId, note) => setNote(todayKey, todayMonthKey, empId, note),
              savingId, todayKey,
            }),
            tab === "employees" && e(EmployeesTab, {
              key: "employees", employees: filteredEmployees, totalCount: employees.length, newName, newRole, newPhone, setNewName, setNewRole, setNewPhone, onAdd: addEmployee,
              confirmDelete, setConfirmDelete, onDelete: removeEmployee,
            }),
            tab === "attendance" && e(AttendanceTab, {
              key: "attendance", employees: filteredEmployees, reportDate, setReportDate, monthData: reportMonthData, nDays,
              onSetStatus: (dateKey, empId, status) => setStatus(dateKey, reportMonthKey, empId, status),
              onSetNote: (dateKey, empId, note) => setNote(dateKey, reportMonthKey, empId, note),
              todayKey,
            }),
            tab === "reports" && e(ReportsTab, {
              key: "reports", employees: filteredEmployees, reportDate, setReportDate, stats: filteredStats, nDays, monthData: reportMonthData,
              onExportExcel: exportExcel, onExportPdf: printReport,
              weekStart, setWeekStart, weekDates, weeklyStats, onExportWeeklyPdf: printWeeklyReport,
              weeklyEmployeeFilter, setWeeklyEmployeeFilter, allEmployees: employees,
            }),
          ]
    ),

    e("div", { key: "nav", style: styles.nav }, [
      e(NavBtn, { key:1, active: tab==="dashboard", onClick: ()=>setTab("dashboard"), icon: "grid", label: "اليوم" }),
      e(NavBtn, { key:2, active: tab==="attendance", onClick: ()=>setTab("attendance"), icon: "calendar", label: "السجل" }),
      e(NavBtn, { key:3, active: tab==="reports", onClick: ()=>setTab("reports"), icon: "bars", label: "التقارير" }),
      e(NavBtn, { key:4, active: tab==="employees", onClick: ()=>setTab("employees"), icon: "users", label: "الموظفون" }),
    ]),
    ]),

    e("div", { key: "print", className: "printable-report-monthly" }, (() => {
      const totals = { present: 0, late: 0, absent: 0, leave: 0 };
      employeeStats.forEach(emp => STATUS_ORDER.forEach(k => { totals[k] += emp.stats[k]; }));
      const notesList = [];
      employeeStats.forEach(emp => {
        for (let d = 1; d <= nDays; d++) {
          const dk = `${reportDate.getFullYear()}-${pad(reportDate.getMonth()+1)}-${pad(d)}`;
          const entry = getEntry(reportMonthData[dk], emp.id);
          if (entry.note) notesList.push({ date: `${d} ${MONTH_NAMES[reportDate.getMonth()]}`, name: emp.name, status: entry.status ? STATUS[entry.status].label : "", note: entry.note });
        }
      });
      const genDate = new Date();
      return [
        e("div", { key: "h", className: "pr-header" }, [
          e("h1", { key:1, className: "pr-title" }, `تقرير الحضور — ${monthLabelAr}`),
          e("div", { key:2, className: "pr-meta" }, [
            e("div", { key:1 }, `عدد الموظفين: ${employeeStats.length}`),
            e("div", { key:2 }, `تاريخ الإصدار: ${genDate.getDate()}/${genDate.getMonth()+1}/${genDate.getFullYear()}`),
          ]),
        ]),
        e("div", { key: "legend", className: "pr-legend" }, STATUS_ORDER.map(k => e("span", { key: k }, [
          e("span", { key:1, className: "pr-dot", style: { background: STATUS[k].color } }),
          `${STATUS_LETTER[k]} = ${STATUS[k].label}`,
        ]))),
        e("div", { key: "summary", className: "pr-summary" }, STATUS_ORDER.map(k => e("div", { key: k, className: "pr-summary-card" }, [
          e("div", { key:1, className: "pr-summary-num" }, totals[k]),
          e("div", { key:2, className: "pr-summary-label" }, STATUS[k].label),
        ]))),
        e("table", { key: "table" }, [
          e("thead", { key:1 }, e("tr", null, [
            e("th", { key:1 }, "الموظف"),
            e("th", { key:2 }, "الوظيفة"),
            ...Array.from({length:nDays},(_,i)=>i+1).map(d => e("th", { key: `d${d}` }, d)),
            e("th", { key:"p" }, "حاضر"),
            e("th", { key:"l" }, "متأخر"),
            e("th", { key:"a" }, "غائب"),
            e("th", { key:"v" }, "إجازة"),
          ])),
          e("tbody", { key:2 }, employeeStats.map(emp => e("tr", { key: emp.id }, [
            e("td", { key:1 }, emp.name),
            e("td", { key:2 }, emp.role || "—"),
            ...Array.from({length:nDays},(_,i)=>i+1).map(d => {
              const dk = `${reportDate.getFullYear()}-${pad(reportDate.getMonth()+1)}-${pad(d)}`;
              const s = getEntry(reportMonthData[dk], emp.id).status;
              return e("td", { key: `d${d}` }, s ? STATUS_LETTER[s] : "");
            }),
            e("td", { key:"p" }, emp.stats.present),
            e("td", { key:"l" }, emp.stats.late),
            e("td", { key:"a" }, emp.stats.absent),
            e("td", { key:"v" }, emp.stats.leave),
          ]))),
          e("tfoot", { key:3 }, e("tr", null, [
            e("td", { key:1, colSpan: 2 }, "الإجمالي"),
            ...Array.from({length:nDays},(_,i)=>i+1).map(d => e("td", { key: `d${d}` }, "")),
            e("td", { key:"p" }, totals.present),
            e("td", { key:"l" }, totals.late),
            e("td", { key:"a" }, totals.absent),
            e("td", { key:"v" }, totals.leave),
          ])),
        ]),
        notesList.length > 0 && e("div", { key: "notes", className: "pr-notes" }, [
          e("div", { key:1, className: "pr-notes-title" }, "ملاحظات وأسباب الغياب"),
          e("ul", { key:2 }, notesList.map((n, i) => e("li", { key: i }, `${n.date} — ${n.name} (${n.status}): ${n.note}`))),
        ]),
        e("div", { key: "footer", className: "pr-footer" }, "تم إنشاء هذا التقرير تلقائيًا من نظام سجل الحضور"),
      ];
    })()),

    e("div", { key: "printWeekly", className: "printable-report-weekly" }, (() => {
      const totals = { present: 0, late: 0, absent: 0, leave: 0 };
      weeklyStatsFiltered.forEach(emp => STATUS_ORDER.forEach(k => { totals[k] += emp.stats[k]; }));
      const markedAll = totals.present + totals.late + totals.absent + totals.leave;
      const overallPct = markedAll > 0 ? Math.round(((totals.present + totals.late) / markedAll) * 100) : 0;
      const weekEnd = weekDates[6];
      const genDate = new Date();
      return [
        e("div", { key: "h", className: "pr-header" }, [
          e("div", { key:1 }, [
            e("h1", { key:1, className: "pr-title" }, "📋 تقرير سجل الحضور والغياب الأسبوعي"),
            e("p", { key:2, className: "pr-sub" }, weeklyEmployeeFilter === "all" ? "نظام إدارة الموظفين" : `تقرير فردي — ${weeklyStatsFiltered[0]?.name || ""}`),
          ]),
          e("div", { key:2, className: "pr-meta" }, [
            e("div", { key:1 }, `تاريخ الإصدار: ${genDate.getDate()}/${genDate.getMonth()+1}/${genDate.getFullYear()}`),
          ]),
        ]),
        e("div", { key: "info", className: "pr-infobar" }, [
          e("div", { key:1, className: "pr-info-card" }, [
            "الأسبوع من — إلى",
            e("b", { key:1 }, `${weekDates[0].getDate()}/${weekDates[0].getMonth()+1} — ${weekEnd.getDate()}/${weekEnd.getMonth()+1}/${weekEnd.getFullYear()}`),
          ]),
          e("div", { key:2, className: "pr-info-card" }, [
            weeklyEmployeeFilter === "all" ? "إجمالي الكادر" : "الموظف",
            e("b", { key:1 }, weeklyEmployeeFilter === "all" ? `${weeklyStatsFiltered.length} موظفين` : (weeklyStatsFiltered[0]?.name || "—")),
          ]),
          e("div", { key:3, className: "pr-info-card" }, [
            "نسبة الحضور",
            e("b", { key:1 }, `${overallPct}%`),
          ]),
        ]),
        e("div", { key: "legend", className: "pr-legend" }, STATUS_ORDER.map(k => e("span", { key: k }, [
          e("span", { key:1, className: "pr-dot", style: { background: STATUS[k].color } }),
          STATUS[k].label,
        ]))),
        e("table", { key: "table" }, [
          e("thead", { key:1 }, e("tr", null, [
            e("th", { key:"n" }, "#"),
            e("th", { key:1 }, "اسم الموظف"),
            e("th", { key:2 }, "رقم الهاتف"),
            e("th", { key:"p" }, "حاضر"),
            e("th", { key:"l" }, "متأخر"),
            e("th", { key:"a" }, "غائب"),
            e("th", { key:"v" }, "إجازة"),
            e("th", { key:"pct" }, "نسبة الحضور"),
            e("th", { key:"absdates" }, "تواريخ الغياب"),
            e("th", { key:"notes" }, "ملاحظات"),
          ])),
          e("tbody", { key:2 }, weeklyStatsFiltered.map((emp, i) => e("tr", { key: emp.id }, [
            e("td", { key:"n" }, i + 1),
            e("td", { key:1 }, emp.name),
            e("td", { key:2, style: { direction: "ltr" } }, emp.phone || "—"),
            e("td", { key:"p" }, emp.stats.present),
            e("td", { key:"l" }, emp.stats.late),
            e("td", { key:"a" }, emp.stats.absent),
            e("td", { key:"v" }, emp.stats.leave),
            e("td", { key:"pct" }, emp.pct === null ? "—" : `${emp.pct}%`),
            e("td", { key:"absdates" }, emp.absenceDates.length ? emp.absenceDates.join("، ") : "لا يوجد"),
            e("td", { key:"notes" }, emp.notes.length ? emp.notes.map(n => `${n.day}: ${n.note}`).join("؛ ") : "لا يوجد"),
          ]))),
          e("tfoot", { key:3 }, e("tr", null, [
            e("td", { key:1, colSpan: 3 }, "الإجمالي"),
            e("td", { key:"p" }, totals.present),
            e("td", { key:"l" }, totals.late),
            e("td", { key:"a" }, totals.absent),
            e("td", { key:"v" }, totals.leave),
            e("td", { key:"pct" }, `${overallPct}%`),
            e("td", { key:"absdates" }, ""),
            e("td", { key:"notes" }, ""),
          ])),
        ]),
        e("div", { key: "footer", className: "pr-footer" }, [
          e("div", { key:1 }, `تاريخ الإصدار: ${genDate.getDate()}-${pad(genDate.getMonth()+1)}-${genDate.getFullYear()}`),
          e("div", { key:2 }, ["توقيع مسؤول القسم: ", e("span", { className: "pr-sign-line" })]),
        ]),
      ];
    })()),
  ]);
}

function Dashboard({ employees, counts, todayData, onSetStatus, onSetNote, savingId, todayKey }) {
  if (employees.length === 0) return e(EmptyState, { text: "أضف موظفين أولاً من تبويب «الموظفون» لتبدأ بتسجيل الحضور." });
  return e("div", { style: { animation: "fadeIn 0.25s ease" } }, [
    e("div", { key:1, style: styles.statsRow }, STATUS_ORDER.map(k => e("div", { key: k, style: {...styles.statCard, borderColor: STATUS[k].bg} }, [
      e("div", { key:1, style: {...styles.statDot, background: STATUS[k].color} }),
      e("div", { key:2, style: styles.statNum }, counts[k]),
      e("div", { key:3, style: styles.statLabel }, STATUS[k].label),
    ]))),
    e("div", { key:2, style: styles.sectionTitle }, "تسجيل حضور اليوم"),
    e("div", { key:3, style: styles.list }, employees.map(emp => {
      const entry = getEntry(todayData, emp.id);
      const current = entry.status;
      const isSaving = savingId === emp.id + todayKey;
      return e("div", { key: emp.id, style: styles.empRowCol }, [
        e("div", { key:1, style: styles.empRowTop }, [
          e("div", { key:1, style: styles.empInfo }, [
            e("div", { key:1, style: styles.avatar }, emp.name.trim().charAt(0)),
            e("div", { key:2 }, [
              e("div", { key:1, style: styles.empName }, emp.name),
              emp.role && e("div", { key:2, style: styles.empRole }, emp.role),
            ]),
          ]),
          e("div", { key:2, style: styles.statusBtns },
            isSaving
              ? e(Icon, { name: "loader", size: 16, color: "#8790A3" })
              : [
                  ...STATUS_ORDER.map(k => {
                    const active = current === k;
                    return e("button", {
                      key: k, onClick: () => onSetStatus(emp.id, k), title: STATUS[k].label,
                      style: {...styles.statusBtn, background: active ? STATUS[k].color : "transparent", borderColor: active ? STATUS[k].color : "#2A3346"},
                    }, e(Icon, { name: STATUS[k].icon, size: 14, color: active ? "#0F1420" : "#8790A3" }));
                  }),
                  e(NoteButton, { key: "note", note: entry.note, disabled: !current, onSave: (note) => onSetNote(emp.id, note) }),
                ]
          ),
        ]),
        entry.note && e("div", { key:2, style: styles.noteText }, `📝 ${entry.note}`),
      ]);
    })),
  ]);
}

function NoteButton({ note, disabled, onSave }) {
  const handleClick = () => {
    if (disabled) { alert("حدد حالة الموظف أولاً (حاضر/متأخر/غائب/إجازة) قبل إضافة ملاحظة."); return; }
    const next = window.prompt("ملاحظة أو سبب (مثلاً سبب الغياب):", note || "");
    if (next !== null) onSave(next.trim());
  };
  return e("button", {
    onClick: handleClick, title: note ? "تعديل الملاحظة" : "إضافة ملاحظة",
    style: {...styles.statusBtn, background: note ? "rgba(45,212,191,0.16)" : "transparent", borderColor: note ? "#2DD4BF" : "#2A3346", opacity: disabled ? 0.4 : 1},
  }, e(Icon, { name: "note", size: 14, color: note ? "#2DD4BF" : "#8790A3" }));
}

function EmployeesTab({ employees, totalCount, newName, newRole, newPhone, setNewName, setNewRole, setNewPhone, onAdd, confirmDelete, setConfirmDelete, onDelete }) {
  return e("div", { style: { animation: "fadeIn 0.25s ease" } }, [
    e("div", { key:1, style: styles.sectionTitle }, "إضافة موظف"),
    e("div", { key:2, style: styles.addCard }, [
      e("input", { key:1, style: styles.input, placeholder: "اسم الموظف", value: newName, onChange: ev => setNewName(ev.target.value) }),
      e("input", { key:2, style: styles.input, placeholder: "المسمى الوظيفي (اختياري)", value: newRole, onChange: ev => setNewRole(ev.target.value) }),
      e("input", { key:3, style: styles.input, placeholder: "رقم الهاتف (اختياري)", value: newPhone, onChange: ev => setNewPhone(ev.target.value), dir: "ltr" }),
      e("button", { key:4, onClick: onAdd, disabled: !newName.trim(), style: {...styles.primaryBtn, opacity: !newName.trim() ? 0.5 : 1} }, [
        e(Icon, { key:1, name: "plus", size: 15 }), " إضافة",
      ]),
    ]),
    e("div", { key:3, style: styles.sectionTitle }, `الموظفون (${totalCount})`),
    totalCount === 0
      ? e(EmptyState, { key:4, text: "لا يوجد موظفون بعد. أضف أول موظف من الأعلى." })
      : employees.length === 0
      ? e(EmptyState, { key:4, text: "لا توجد نتائج مطابقة للبحث." })
      : e("div", { key:4, style: styles.list }, employees.map(emp => e("div", { key: emp.id, style: styles.empRow }, [
          e("div", { key:1, style: styles.empInfo }, [
            e("div", { key:1, style: styles.avatar }, emp.name.trim().charAt(0)),
            e("div", { key:2 }, [
              e("div", { key:1, style: styles.empName }, emp.name),
              emp.role && e("div", { key:2, style: styles.empRole }, emp.role),
              emp.phone && e("div", { key:3, style: {...styles.empRole, direction: "ltr", textAlign: "right"} }, emp.phone),
            ]),
          ]),
          confirmDelete === emp.id
            ? e("div", { key:2, style: { display: "flex", gap: 6 } }, [
                e("button", { key:1, onClick: () => onDelete(emp.id), style: styles.confirmYes }, "حذف"),
                e("button", { key:2, onClick: () => setConfirmDelete(null), style: styles.confirmNo }, "إلغاء"),
              ])
            : e("button", { key:2, onClick: () => setConfirmDelete(emp.id), style: styles.iconBtn }, e(Icon, { name: "trash", size: 15, color: "#F87171" })),
        ]))),
    e("div", { key:5, style: styles.sharedNote }, "ملاحظة: البيانات محفوظة على هذا المتصفح فقط."),
  ]);
}

function AttendanceTab({ employees, reportDate, setReportDate, monthData, nDays, onSetStatus, onSetNote, todayKey }) {
  const [selectedDay, setSelectedDay] = useState(() => {
    const now = new Date();
    return (now.getMonth() === reportDate.getMonth() && now.getFullYear() === reportDate.getFullYear()) ? now.getDate() : 1;
  });
  const dateKey = `${reportDate.getFullYear()}-${pad(reportDate.getMonth()+1)}-${pad(selectedDay)}`;
  const dayData = monthData[dateKey] || {};
  const changeMonth = (delta) => { setReportDate(new Date(reportDate.getFullYear(), reportDate.getMonth()+delta, 1)); setSelectedDay(1); };
  if (employees.length === 0) return e(EmptyState, { text: "أضف موظفين أولاً من تبويب «الموظفون»." });
  return e("div", { style: { animation: "fadeIn 0.25s ease" } }, [
    e(MonthSwitcher, { key:1, reportDate, onChange: changeMonth }),
    e("div", { key:2, style: styles.dayStrip }, Array.from({length:nDays},(_,i)=>i+1).map(d => {
      const dk = `${reportDate.getFullYear()}-${pad(reportDate.getMonth()+1)}-${pad(d)}`;
      const marked = Object.keys(monthData[dk] || {}).length > 0;
      const isToday = dk === todayKey;
      return e("button", {
        key: d, onClick: () => setSelectedDay(d),
        style: {...styles.dayChip,
          background: selectedDay===d ? "#2DD4BF" : "#171E2E",
          color: selectedDay===d ? "#0F1420" : "#EDF0F5",
          boxShadow: isToday && selectedDay!==d ? "inset 0 0 0 1.5px #2DD4BF" : "none"},
      }, [
        e("span", { key:1 }, d),
        marked && e("span", { key:2, style: {...styles.dayChipDot, background: selectedDay===d ? "#0F1420" : "#2DD4BF"} }),
      ]);
    })),
    e("div", { key:3, style: styles.sectionTitle }, `${selectedDay} ${MONTH_NAMES[reportDate.getMonth()]}`),
    e("div", { key:4, style: styles.list }, employees.map(emp => {
      const entry = getEntry(dayData, emp.id);
      const current = entry.status;
      return e("div", { key: emp.id, style: styles.empRowCol }, [
        e("div", { key:1, style: styles.empRowTop }, [
          e("div", { key:1, style: styles.empInfo }, [
            e("div", { key:1, style: styles.avatar }, emp.name.trim().charAt(0)),
            e("div", { key:2, style: styles.empName }, emp.name),
          ]),
          e("div", { key:2, style: styles.statusBtns }, [
            ...STATUS_ORDER.map(k => {
              const active = current === k;
              return e("button", {
                key: k, onClick: () => onSetStatus(dateKey, emp.id, k), title: STATUS[k].label,
                style: {...styles.statusBtn, background: active ? STATUS[k].color : "transparent", borderColor: active ? STATUS[k].color : "#2A3346"},
              }, e(Icon, { name: STATUS[k].icon, size: 14, color: active ? "#0F1420" : "#8790A3" }));
            }),
            e(NoteButton, { key: "note", note: entry.note, disabled: !current, onSave: (note) => onSetNote(dateKey, emp.id, note) }),
          ]),
        ]),
        entry.note && e("div", { key:2, style: styles.noteText }, `📝 ${entry.note}`),
      ]);
    })),
  ]);
}

function ReportsTab({ employees, reportDate, setReportDate, stats, nDays, monthData, onExportExcel, onExportPdf, weekStart, setWeekStart, weekDates, weeklyStats, onExportWeeklyPdf, weeklyEmployeeFilter, setWeeklyEmployeeFilter, allEmployees }) {
  const changeMonth = (delta) => setReportDate(new Date(reportDate.getFullYear(), reportDate.getMonth()+delta, 1));
  if (employees.length === 0) return e(EmptyState, { text: "أضف موظفين أولاً من تبويب «الموظفون»." });
  const weekEnd = weekDates[6];
  return e("div", { style: { animation: "fadeIn 0.25s ease" } }, [
    e(MonthSwitcher, { key:1, reportDate, onChange: changeMonth }),
    e("div", { key:2, style: styles.exportRow }, [
      e("button", { key:1, onClick: onExportExcel, style: styles.exportBtn }, [e(Icon, { key:1, name: "sheet", size: 15 }), " Excel"]),
      e("button", { key:2, onClick: onExportPdf, style: styles.exportBtn }, [e(Icon, { key:1, name: "printer", size: 15 }), " PDF شهري"]),
    ]),
    e("div", { key:3, style: styles.sectionTitle }, "بصمة الشهر — نمط الحضور اليومي"),
    e("div", { key:4, style: styles.reportList }, stats.map(emp => e("div", { key: emp.id, style: styles.reportCard }, [
      e("div", { key:1, style: styles.empInfo }, [
        e("div", { key:1, style: styles.avatar }, emp.name.trim().charAt(0)),
        e("div", { key:2 }, [
          e("div", { key:1, style: styles.empName }, emp.name),
          emp.role && e("div", { key:2, style: styles.empRole }, emp.role),
        ]),
      ]),
      e("div", { key:2, style: styles.heatRow }, Array.from({length:nDays},(_,i)=>i+1).map(d => {
        const dk = `${reportDate.getFullYear()}-${pad(reportDate.getMonth()+1)}-${pad(d)}`;
        const entry = getEntry(monthData[dk], emp.id);
        const bg = entry.status ? STATUS[entry.status].color : "#232D40";
        const tip = `${d}: ${entry.status ? STATUS[entry.status].label : "بدون تسجيل"}${entry.note ? " — " + entry.note : ""}`;
        return e("div", { key: d, title: tip, style: {...styles.heatCell, background: bg} });
      })),
      e("div", { key:3, style: styles.statsSummary }, STATUS_ORDER.map(k => e("span", { key: k, style: {...styles.summaryPill, color: STATUS[k].color, borderColor: STATUS[k].bg} }, `${STATUS[k].label} ${emp.stats[k]}`))),
    ]))),

    e("div", { key:5, style: {...styles.sectionTitle, marginTop: 24} }, "التقرير الأسبوعي"),
    e("div", { key:6, style: styles.weekPickerRow }, [
      e("input", {
        key:1, type: "date", style: styles.weekDateInput,
        value: toDateKey(weekStart),
        onChange: ev => { if (ev.target.value) setWeekStart(new Date(ev.target.value + "T00:00:00")); },
      }),
      e("div", { key:2, style: styles.weekRangeLabel }, `${weekDates[0].getDate()}/${weekDates[0].getMonth()+1} — ${weekEnd.getDate()}/${weekEnd.getMonth()+1}`),
    ]),
    e("select", {
      key:7, value: weeklyEmployeeFilter, onChange: ev => setWeeklyEmployeeFilter(ev.target.value),
      style: styles.weekSelect,
    }, [
      e("option", { key: "all", value: "all" }, "كل الموظفين"),
      ...allEmployees.map(emp => e("option", { key: emp.id, value: emp.id }, emp.name)),
    ]),
    e("button", { key:8, onClick: onExportWeeklyPdf, style: {...styles.exportBtn, width: "100%", marginBottom: 8} }, [
      e(Icon, { key:1, name: "printer", size: 15 }),
      weeklyEmployeeFilter === "all" ? " تصدير PDF أسبوعي (الكل)" : " تصدير PDF أسبوعي (موظف واحد)",
    ]),
  ]);
}

function MonthSwitcher({ reportDate, onChange }) {
  return e("div", { style: styles.monthSwitcher }, [
    e("button", { key:1, onClick: ()=>onChange(-1), style: styles.monthBtn }, e(Icon, { name: "chevronRight", size: 16 })),
    e("div", { key:2, style: styles.monthLabel }, `${MONTH_NAMES[reportDate.getMonth()]} ${reportDate.getFullYear()}`),
    e("button", { key:3, onClick: ()=>onChange(1), style: styles.monthBtn }, e(Icon, { name: "chevronLeft", size: 16 })),
  ]);
}

function NavBtn({ active, onClick, icon, label }) {
  return e("button", { onClick, style: styles.navBtn }, [
    e(Icon, { key:1, name: icon, size: 19, color: active ? "#2DD4BF" : "#5B6479" }),
    e("span", { key:2, style: {...styles.navLabel, color: active ? "#2DD4BF" : "#5B6479"} }, label),
  ]);
}

function EmptyState({ text }) {
  return e("div", { style: styles.empty }, [
    e("div", { key:1, style: styles.emptyGlyph }),
    e("div", { key:2, style: styles.emptyText }, text),
  ]);
}

const styles = {
  app: { fontFamily: "'Cairo', sans-serif", background:"#0F1420", color:"#EDF0F5", minHeight:"100vh", maxWidth:480, margin:"0 auto", display:"flex", flexDirection:"column" },
  header: { display:"flex", alignItems:"center", gap:10, padding:"18px 16px 14px", borderBottom:"1px solid #1E2636" },
  brandMark: { width:34, height:34, borderRadius:9, background:"linear-gradient(135deg, #2DD4BF, #14B8A6)", display:"flex", alignItems:"center", justifyContent:"center" },
  brandGlyph: { width:12, height:12, borderRadius:3, background:"#0F1420" },
  brandTitle: { fontSize:16, fontWeight:800, letterSpacing:"-0.01em" },
  brandSub: { fontSize:11.5, color:"#5B6479", marginTop:1 },
  errorBar: { display:"flex", alignItems:"center", justifyContent:"space-between", background:"rgba(248,113,113,0.12)", color:"#F87171", fontSize:12.5, padding:"8px 14px", margin:"10px 14px 0", borderRadius:8 },
  errorClose: { background:"none", border:"none", color:"#F87171", padding:2 },
  content: { flex:1, padding:"16px 14px 90px", overflowY:"auto" },
  loadingWrap: { display:"flex", flexDirection:"column", alignItems:"center", gap:8, padding:"60px 0", color:"#8790A3" },
  statsRow: { display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:8, marginBottom:22 },
  statCard: { background:"#171E2E", border:"1px solid", borderRadius:12, padding:"10px 6px", textAlign:"center", position:"relative" },
  statDot: { width:6, height:6, borderRadius:3, position:"absolute", top:9, left:9 },
  statNum: { fontSize:20, fontWeight:800, marginTop:4 },
  statLabel: { fontSize:10.5, color:"#8790A3", marginTop:2 },
  sectionTitle: { fontSize:13, fontWeight:700, color:"#8790A3", margin:"4px 2px 10px" },
  list: { display:"flex", flexDirection:"column", gap:8 },
  empRow: { display:"flex", alignItems:"center", justifyContent:"space-between", background:"#171E2E", border:"1px solid #212A3B", borderRadius:12, padding:"10px 12px" },
  empRowCol: { display:"flex", flexDirection:"column", gap:6, background:"#171E2E", border:"1px solid #212A3B", borderRadius:12, padding:"10px 12px" },
  empRowTop: { display:"flex", alignItems:"center", justifyContent:"space-between" },
  noteText: { fontSize:11.5, color:"#8790A3", background:"#0F1420", borderRadius:8, padding:"6px 10px", lineHeight:1.5 },
  searchWrap: { display:"flex", alignItems:"center", gap:8, background:"#171E2E", border:"1px solid #2A3346", borderRadius:10, padding:"9px 12px", margin:"12px 14px 0" },
  searchInput: { flex:1, background:"none", border:"none", color:"#EDF0F5", fontSize:13.5, outline:"none" },
  searchClear: { background:"none", border:"none", padding:2 },
  empInfo: { display:"flex", alignItems:"center", gap:10 },
  avatar: { width:34, height:34, borderRadius:10, background:"#232D40", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, color:"#2DD4BF", flexShrink:0 },
  empName: { fontSize:13.5, fontWeight:600 },
  empRole: { fontSize:11, color:"#5B6479", marginTop:1 },
  statusBtns: { display:"flex", gap:5 },
  statusBtn: { width:28, height:28, borderRadius:8, border:"1.5px solid", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.15s ease" },
  addCard: { display:"flex", flexDirection:"column", gap:8, marginBottom:24 },
  input: { background:"#171E2E", border:"1px solid #2A3346", borderRadius:10, padding:"10px 12px", color:"#EDF0F5", fontSize:13.5, outline:"none" },
  primaryBtn: { display:"flex", alignItems:"center", justifyContent:"center", gap:6, background:"#2DD4BF", color:"#0F1420", border:"none", borderRadius:10, padding:"10px 12px", fontSize:13.5, fontWeight:700 },
  iconBtn: { background:"none", border:"none", padding:6 },
  confirmYes: { background:"#F87171", color:"#0F1420", border:"none", borderRadius:7, padding:"5px 10px", fontSize:12, fontWeight:700 },
  confirmNo: { background:"none", border:"1px solid #2A3346", color:"#8790A3", borderRadius:7, padding:"5px 10px", fontSize:12 },
  sharedNote: { fontSize:11, color:"#5B6479", marginTop:16, textAlign:"center" },
  monthSwitcher: { display:"flex", alignItems:"center", justifyContent:"center", gap:16, marginBottom:16 },
  monthBtn: { background:"#171E2E", border:"1px solid #2A3346", borderRadius:8, padding:6, color:"#EDF0F5" },
  monthLabel: { fontSize:14, fontWeight:700, minWidth:110, textAlign:"center" },
  exportRow: { display:"flex", gap:8, marginBottom:18 },
  exportBtn: { flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:6, background:"#171E2E", border:"1px solid #2A3346", borderRadius:10, padding:"9px 10px", fontSize:12.5, fontWeight:700, color:"#EDF0F5" },
  weekPickerRow: { display:"flex", alignItems:"center", gap:10, marginBottom:12 },
  weekDateInput: { flex:1, background:"#171E2E", border:"1px solid #2A3346", borderRadius:10, padding:"9px 12px", color:"#EDF0F5", fontSize:13, outline:"none" },
  weekRangeLabel: { fontSize:12, color:"#8790A3", whiteSpace:"nowrap" },
  weekSelect: { width:"100%", background:"#171E2E", border:"1px solid #2A3346", borderRadius:10, padding:"9px 12px", color:"#EDF0F5", fontSize:13, outline:"none", marginBottom:10 },
  dayStrip: { display:"flex", gap:6, overflowX:"auto", paddingBottom:6, marginBottom:18 },
  dayChip: { minWidth:34, height:34, borderRadius:9, border:"none", flexShrink:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, position:"relative" },
  dayChipDot: { width:3, height:3, borderRadius:2, marginTop:2 },
  reportList: { display:"flex", flexDirection:"column", gap:14 },
  reportCard: { background:"#171E2E", border:"1px solid #212A3B", borderRadius:14, padding:14 },
  heatRow: { display:"flex", flexWrap:"wrap", gap:3, margin:"12px 0" },
  heatCell: { width:12, height:12, borderRadius:3 },
  statsSummary: { display:"flex", flexWrap:"wrap", gap:6, marginTop:4 },
  summaryPill: { fontSize:10.5, fontWeight:700, border:"1px solid", borderRadius:20, padding:"3px 9px" },
  nav: { position:"sticky", bottom:0, left:0, right:0, display:"flex", justifyContent:"space-around", background:"rgba(15,20,32,0.92)", backdropFilter:"blur(10px)", borderTop:"1px solid #1E2636", padding:"10px 6px calc(10px + env(safe-area-inset-bottom))", maxWidth:480, margin:"0 auto", width:"100%" },
  navBtn: { background:"none", border:"none", display:"flex", flexDirection:"column", alignItems:"center", gap:3, padding:"2px 10px" },
  navLabel: { fontSize:10.5, fontWeight:700 },
  empty: { display:"flex", flexDirection:"column", alignItems:"center", gap:10, padding:"60px 20px", textAlign:"center" },
  emptyGlyph: { width:40, height:40, borderRadius:12, background:"#171E2E", border:"1.5px dashed #2A3346" },
  emptyText: { fontSize:13, color:"#5B6479", lineHeight:1.6 },

  gateWrap: { fontFamily:"'Cairo', sans-serif", background:"#0F1420", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:20 },
  gateCard: { width:"100%", maxWidth:340, background:"#171E2E", border:"1px solid #212A3B", borderRadius:16, padding:"28px 22px", textAlign:"center" },
  gateIcon: { width:48, height:48, borderRadius:14, background:"rgba(45,212,191,0.12)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 14px" },
  gateTitle: { color:"#EDF0F5", fontSize:16, fontWeight:800, marginBottom:4 },
  gateSub: { color:"#8790A3", fontSize:12.5, marginBottom:18, lineHeight:1.6 },
  gateInput: { width:"100%", background:"#0F1420", border:"1px solid #2A3346", borderRadius:10, padding:"11px 12px", color:"#EDF0F5", fontSize:14, outline:"none", textAlign:"center" },
  gateErr: { color:"#F87171", fontSize:12, marginTop:8 },
  gatePrimaryBtn: { width:"100%", background:"#2DD4BF", color:"#0F1420", border:"none", borderRadius:10, padding:"11px 12px", fontSize:14, fontWeight:700, marginTop:14 },
  gateResetBtn: { background:"none", border:"none", color:"#5B6479", fontSize:11.5, marginTop:12, textDecoration:"underline" },
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(e(PasswordGate, null, e(AttendanceApp)));
