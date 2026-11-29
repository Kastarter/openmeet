import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { DEFAULT_SERVER_URL, normalizeServerUrl } from "@/lib/preferences";
import { useSession } from "@/lib/session";
import { useTheme } from "@/lib/theme";

/**
 * First run: pick the OpenMeet server, then sign in with email and password.
 * `openmeet://connect?server=<url>&email=<address>` pre-fills both fields, so
 * an admin can hand out a setup link.
 */
export default function ConnectScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email?: string; password?: string; server?: string }>();
  const { connect, serverUrl, signIn } = useSession();
  const [step, setStep] = useState<"server" | "signIn">(serverUrl ? "signIn" : "server");
  const [server, setServer] = useState(serverUrl ?? DEFAULT_SERVER_URL);
  const [email, setEmail] = useState(params.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (params.email) setEmail(params.email);
    const linked = params.server ? normalizeServerUrl(params.server) : null;
    if (!linked) return;
    setServer(linked);
    setBusy(true);
    connect(linked)
      .then(async () => {
        setStep("signIn");
        // Development builds only: a link carrying a password signs in at once,
        // so simulator screenshots can be scripted (`xcrun simctl openurl`).
        // `__DEV__` is false in release builds, which drop this branch.
        if (__DEV__ && params.email && params.password) await signIn(params.email, params.password, linked);
      })
      .catch((caught: Error) => setError(caught.message))
      .finally(() => setBusy(false));
    // signIn changes identity once the server is saved; run once per link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connect, params.email, params.password, params.server]);

  async function submitServer() {
    const url = normalizeServerUrl(server);
    if (!url) {
      setError("Enter a server address, like openmeet.example.com.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await connect(url);
      setServer(url);
      setStep("signIn");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not connect.");
    } finally {
      setBusy(false);
    }
  }

  async function submitSignIn() {
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await signIn(email, password);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  const inputStyle = [styles.input, { backgroundColor: colors.inputBackground, color: colors.text }];
  const host = (() => {
    try {
      return new URL(serverUrl ?? server).host;
    } catch {
      return server;
    }
  })();

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24, paddingTop: insets.top + 56 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Image source={require("../../assets/brand-mark.png")} style={styles.mark} />
        <Text style={[styles.title, { color: colors.text }]}>
          {step === "server" ? "Welcome to OpenMeet" : "Sign in"}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {step === "server"
            ? "Chat, meetings and notes on your organization's own server."
            : "Use the email and password for your workspace."}
        </Text>

        {step === "server" ? (
          <View style={styles.form}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Server address</Text>
            <TextInput
              autoCapitalize="none"
              autoComplete="url"
              autoCorrect={false}
              keyboardType="url"
              onChangeText={setServer}
              onSubmitEditing={submitServer}
              placeholder="openmeet.example.com"
              placeholderTextColor={colors.textTertiary}
              returnKeyType="go"
              style={inputStyle}
              textContentType="URL"
              value={server}
            />
            {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
            <Button label="Continue" loading={busy} onPress={submitServer} style={styles.submit} />
          </View>
        ) : (
          <View style={styles.form}>
            <Pressable
              accessibilityHint="Choose a different server"
              accessibilityRole="button"
              onPress={() => {
                setError(null);
                setStep("server");
              }}
              style={({ pressed }) => [styles.serverChip, { backgroundColor: colors.surfaceRaised, opacity: pressed ? 0.7 : 1 }]}
            >
              <SymbolView name="server.rack" size={15} tintColor={colors.textSecondary} />
              <Text numberOfLines={1} style={[styles.serverChipText, { color: colors.text }]}>
                {host}
              </Text>
              <Text style={[styles.serverChipAction, { color: colors.accentText }]}>Change</Text>
            </Pressable>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Email</Text>
            <TextInput
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              keyboardType="email-address"
              onChangeText={setEmail}
              onSubmitEditing={() => passwordRef.current?.focus()}
              placeholder="you@company.com"
              placeholderTextColor={colors.textTertiary}
              returnKeyType="next"
              style={inputStyle}
              textContentType="username"
              value={email}
            />
            <Text style={[styles.label, { color: colors.textSecondary }]}>Password</Text>
            <TextInput
              autoCapitalize="none"
              autoComplete="current-password"
              onChangeText={setPassword}
              onSubmitEditing={submitSignIn}
              placeholder="Password"
              placeholderTextColor={colors.textTertiary}
              ref={passwordRef}
              returnKeyType="go"
              secureTextEntry
              style={inputStyle}
              textContentType="password"
              value={password}
            />
            {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
            <Button label="Sign in" loading={busy} onPress={submitSignIn} style={styles.submit} />
          </View>
        )}

        <Text style={[styles.footnote, { color: colors.textTertiary }]}>
          OpenMeet is open source and self-hosted. Your server, your data.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 24 },
  error: { fontSize: 14, lineHeight: 19, marginTop: 10 },
  flex: { flex: 1 },
  footnote: { fontSize: 13, marginTop: "auto", paddingTop: 32, textAlign: "center" },
  form: { marginTop: 36 },
  input: {
    borderCurve: "continuous",
    borderRadius: 12,
    fontSize: 17,
    height: 50,
    paddingHorizontal: 16,
  },
  label: { fontSize: 13, fontWeight: "500", marginBottom: 8, marginLeft: 4, marginTop: 16 },
  mark: { borderCurve: "continuous", borderRadius: 18, height: 64, width: 64 },
  serverChip: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 999,
    flexDirection: "row",
    gap: 8,
    maxWidth: "100%",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  serverChipAction: { fontSize: 15, fontWeight: "500" },
  serverChipText: { flexShrink: 1, fontSize: 15, fontWeight: "500" },
  submit: { marginTop: 28 },
  subtitle: { fontSize: 17, lineHeight: 23, marginTop: 8 },
  title: { fontSize: 32, fontWeight: "700", letterSpacing: -0.4, marginTop: 28 },
});
