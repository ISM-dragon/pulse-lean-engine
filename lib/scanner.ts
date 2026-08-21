export type ScanLanguage = "typescript" | "javascript" | "python" | "bash" | "other";
export type Impact = "high" | "medium" | "low";
export type Finding = { id: string; title: string; detail: string; impact: Impact };
export type ScanResult = {
  id: string;
  createdAt: string;
  language: ScanLanguage;
  chars: number;
  lines: number;
  score: number;
  estimatedSavings: number;
  findings: Finding[];
  preview: string;
};

const impactPoints: Record<Impact, number> = { high: 18, medium: 10, low: 5 };
const patterns: { id: string; test: (code: string, lang: ScanLanguage) => boolean; title: string; detail: string; impact: Impact }[] = [
  { id: "null", test: c => /===?\s*(null|undefined).*(\|\|)|(&&).*===?\s*(null|undefined)/s.test(c), title: "فحوصات null/undefined مطوّلة", detail: "استخدم optional chaining و nullish coalescing عندما لا يغيّر ذلك سلوك الشيفرة.", impact: "high" },
  { id: "comments", test: c => (c.match(/^\s*(\/\/|#|\/\*|\*)/gm) ?? []).length >= 4, title: "تعليقات كثيرة", detail: "احذف التعليقات التي تصف ما تقوله الشيفرة، واحتفظ بتعليقات السبب فقط.", impact: "medium" },
  { id: "loop", test: c => /for\s*\(|for\s+\w+\s+in\s+/m.test(c), title: "حلقات قابلة للتبسيط", detail: "راجع إمكان استخدام map أو filter أو reduce أو comprehension إذا كانت أوضح ولا تغيّر الأداء.", impact: "medium" },
  { id: "import", test: c => /import\s+\*\s+as\s+/m.test(c), title: "استيراد شامل", detail: "استورد الأعضاء المستخدمة فقط لتقليل الاعتماديات غير الضرورية.", impact: "low" },
  { id: "concat", test: (c, l) => ["typescript", "javascript"].includes(l) && /["'][^"']+["']\s*\+\s*\w+/m.test(c), title: "دمج سلاسل تقليدي", detail: "استخدم template literals عندما تكون القراءة أوضح من الربط بعلامة +.", impact: "low" },
  { id: "var", test: (c, l) => ["typescript", "javascript"].includes(l) && /\bvar\s+/m.test(c), title: "استخدام var", detail: "استبدل var بـ const أو let لتحديد النطاق والنية بصورة أوضح.", impact: "low" },
  { id: "bash", test: (c, l) => l === "bash" && /echo\s+.+\|\s*(grep|sed|awk)/m.test(c), title: "سلسلة أوامر قابلة للضغط", detail: "تحقق من إمكان استخدام parameter expansion أو here-string بدل إنشاء عملية إضافية.", impact: "medium" },
  { id: "python", test: (c, l) => l === "python" && /\.format\(/m.test(c), title: "تنسيق نص تقليدي", detail: "راجع استخدام f-strings؛ فهي عادةً أقصر وأسهل قراءة في Python.", impact: "low" },
];

const summary = (findings: Finding[]) => findings.length ? findings.map(f => f.title).join("، ") : "لا توجد أنماط واضحة تحتاج مراجعة في الفحص الإرشادي.";

export function analyzeCode(code: string, language: ScanLanguage): ScanResult {
  const chars = code.trim().length;
  const lines = code.trim() ? code.trim().split("\n").length : 0;
  const findings = patterns.filter(p => p.test(code, language)).map(({ id, title, detail, impact }) => ({ id, title, detail, impact }));
  const deductions = findings.reduce((sum, finding) => sum + impactPoints[finding.impact], 0);
  const score = Math.max(20, Math.min(100, 100 - deductions));
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    language,
    chars,
    lines,
    score,
    estimatedSavings: Math.min(70, Math.round(deductions * 1.45)),
    findings,
    preview: summary(findings),
  };
}

export const scoreLabel = (score: number) => score >= 85 ? "مضغوط بوضوح" : score >= 60 ? "فرصة جيدة للتحسين" : "يحتاج مراجعة مركزة";
