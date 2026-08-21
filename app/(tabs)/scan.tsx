import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View, Pressable } from "react-native";
import { router } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { analyzeCode, scoreLabel, type ScanLanguage, type ScanResult } from "@/lib/scanner";
import { saveScan } from "@/lib/scan-storage";

const languages: { id: ScanLanguage; label: string }[] = [
  { id: "typescript", label: "TypeScript" }, { id: "javascript", label: "JavaScript" }, { id: "python", label: "Python" }, { id: "bash", label: "Bash" }, { id: "other", label: "أخرى" },
];

const impactColor = { high: "#D85B45", medium: "#D69227", low: "#4A7DFF" };

export default function ScanScreen() {
  const [language, setLanguage] = useState<ScanLanguage>("typescript");
  const [code, setCode] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [saving, setSaving] = useState(false);
  const scan = async () => {
    if (!code.trim() || saving) return;
    setSaving(true);
    const next = analyzeCode(code, language);
    await saveScan(next);
    setResult(next);
    setSaving(false);
  };
  return (
    <ScreenContainer className="bg-background">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.heading}><Text style={styles.kicker}>PULSE SCANNER</Text><Text style={styles.title}>فحص الشيفرة</Text><Text style={styles.subtitle}>تحليل محلي إرشادي. لا تُرفع الشيفرة من جهازك.</Text></View>
          <Text style={styles.label}>لغة الشيفرة</Text>
          <View style={styles.languageRow}>{languages.map(item => <Pressable key={item.id} onPress={() => setLanguage(item.id)} style={[styles.chip, language === item.id && styles.chipActive]}><Text style={[styles.chipText, language === item.id && styles.chipTextActive]}>{item.label}</Text></Pressable>)}</View>
          <Text style={styles.label}>الصق المقطع هنا</Text>
          <TextInput value={code} onChangeText={setCode} multiline textAlignVertical="top" placeholder="ألصق الشيفرة التي تريد مراجعتها…" placeholderTextColor="#8793A4" autoCapitalize="none" autoCorrect={false} style={styles.input} />
          <Pressable disabled={!code.trim() || saving} onPress={scan} style={({ pressed }) => [styles.primary, (!code.trim() || saving) && styles.disabled, pressed && styles.pressed]}><Text style={styles.primaryText}>{saving ? "جارٍ الحفظ…" : "حلّل الآن"}</Text></Pressable>
          {result && <View style={styles.resultWrap}>
            <View style={styles.scoreCard}><View><Text style={styles.scoreKicker}>درجة الكفاءة</Text><Text style={styles.scoreLabel}>{scoreLabel(result.score)}</Text></View><Text style={styles.score}>{result.score}<Text style={styles.scoreTotal}>/100</Text></Text></View>
            <View style={styles.statRow}><View style={styles.stat}><Text style={styles.statValue}>{result.estimatedSavings}%</Text><Text style={styles.statLabel}>توفير إرشادي</Text></View><View style={styles.stat}><Text style={styles.statValue}>{result.lines}</Text><Text style={styles.statLabel}>أسطر مفحوصة</Text></View><View style={styles.stat}><Text style={styles.statValue}>{result.findings.length}</Text><Text style={styles.statLabel}>ملاحظات</Text></View></View>
            <Text style={styles.sectionTitle}>ملاحظات الفحص</Text>
            {result.findings.length ? result.findings.map(f => <View key={f.id} style={styles.finding}><View style={[styles.dot, { backgroundColor: impactColor[f.impact] }]} /><View style={styles.findingBody}><Text style={styles.findingTitle}>{f.title}</Text><Text style={styles.findingDetail}>{f.detail}</Text></View></View>) : <View style={styles.empty}><Text style={styles.emptyTitle}>مظهر جيد حتى الآن</Text><Text style={styles.emptyText}>لم يلتقط الفحص الإرشادي نمطًا واضحًا. راجع قابلية القراءة والاختبارات قبل اعتماد أي ضغط.</Text></View>}
            <Pressable onPress={() => router.push("/protocol" as never)} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}><Text style={styles.secondaryText}>افتح قواعد البروتوكول</Text></Pressable>
          </View>}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 }, content: { padding: 20, paddingBottom: 38, gap: 12 }, heading: { marginBottom: 8 }, kicker: { color: "#20C997", fontWeight: "800", fontSize: 12, letterSpacing: 1.1 }, title: { color: "#111B2E", fontSize: 30, lineHeight: 40, fontWeight: "800", textAlign: "right" }, subtitle: { color: "#64748B", fontSize: 14, lineHeight: 21, textAlign: "right" }, label: { color: "#111B2E", fontSize: 14, fontWeight: "700", textAlign: "right", marginTop: 5 }, languageRow: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 }, chip: { backgroundColor: "#EDF1F7", paddingHorizontal: 11, paddingVertical: 8, borderRadius: 10 }, chipActive: { backgroundColor: "#111B2E" }, chipText: { color: "#526174", fontSize: 12, fontWeight: "700" }, chipTextActive: { color: "#FFFFFF" }, input: { minHeight: 190, borderRadius: 16, backgroundColor: "#111B2E", color: "#E5F8F1", fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }), fontSize: 13, lineHeight: 21, padding: 16, textAlign: "left" }, primary: { backgroundColor: "#20C997", borderRadius: 15, alignItems: "center", paddingVertical: 16, marginTop: 4 }, primaryText: { color: "#062C24", fontSize: 16, fontWeight: "800" }, disabled: { opacity: 0.45 }, pressed: { opacity: 0.82, transform: [{ scale: 0.985 }] }, resultWrap: { gap: 12, marginTop: 14 }, scoreCard: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", backgroundColor: "#E9FBF5", borderRadius: 18, padding: 18 }, scoreKicker: { color: "#0B735B", fontSize: 12, fontWeight: "800", textAlign: "right" }, scoreLabel: { color: "#111B2E", fontSize: 17, fontWeight: "800", marginTop: 4, textAlign: "right" }, score: { color: "#0A8C6C", fontWeight: "900", fontSize: 37 }, scoreTotal: { fontSize: 14 }, statRow: { flexDirection: "row-reverse", gap: 8 }, stat: { flex: 1, backgroundColor: "#F5F8FC", padding: 12, borderRadius: 14, alignItems: "center" }, statValue: { color: "#111B2E", fontSize: 19, fontWeight: "800" }, statLabel: { color: "#64748B", fontSize: 10, marginTop: 3, fontWeight: "600" }, sectionTitle: { color: "#111B2E", fontSize: 16, fontWeight: "800", textAlign: "right", marginTop: 8 }, finding: { flexDirection: "row-reverse", gap: 10, borderRadius: 15, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E5EAF1", padding: 14 }, dot: { height: 10, width: 10, borderRadius: 5, marginTop: 6 }, findingBody: { flex: 1 }, findingTitle: { color: "#111B2E", fontSize: 14, fontWeight: "800", textAlign: "right" }, findingDetail: { color: "#64748B", fontSize: 13, lineHeight: 20, marginTop: 4, textAlign: "right" }, empty: { backgroundColor: "#F5F8FC", padding: 16, borderRadius: 15 }, emptyTitle: { color: "#111B2E", fontSize: 15, fontWeight: "800", textAlign: "right" }, emptyText: { color: "#64748B", fontSize: 13, lineHeight: 20, marginTop: 5, textAlign: "right" }, secondary: { alignItems: "center", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: "#B7C7E4", marginTop: 2 }, secondaryText: { color: "#315CBA", fontWeight: "800", fontSize: 14 },
});
