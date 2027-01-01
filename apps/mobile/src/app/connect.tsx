import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet, TextInput, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EmailCodeSignIn } from "@/components/email-code-sign-in";
import { describeError, isApiError, type SignInProvider } from "@/lib/api";
import { DEFAULT_SERVER_URL, normalizeServerUrl } from "@/lib/preferences";
import { useSession } from "@/lib/session";
import { Banner, Button, haptics, hairline, hitTarget, Icon, icons, Pressable, radius, space, Text, TextField, useMotion, useTheme } from "@/ui";

const PROVIDER_ICON: Record<string, { android: "business"; ios: "building.2.fill" }> = {
  microsoft: { android: "business", ios: "building.2.fill" },
};

/**
 * First run: pick the OpenMeet server, then sign in with whatever it offers:
 * the organization's single sign-on (Microsoft Entra) in the system browser,
 * email codes for teams, or password sign-in on self-hosted servers.
 * `openmeet://connect?server=<url>&email=<address>` pre-fills both fields.
 */
export default function ConnectScreen() {
  const { colors } = useTheme();
  const { reduced } = useMotion();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email?: string; password?: string; server?: string }>();
  const { connect, lastEmail, serverUrl, signInMethods, signInWithPassword, signInWithProvider, state } = useSession();
  const [step, setStep] = useState<"server" | "signIn">(serverUrl ? "signIn" : "server");
  const [server, setServer] = useState(serverUrl ?? DEFAULT_SERVER_URL);
  const [email, setEmail] = useState(params.email ?? lastEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"server" | "password" | string | null>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const expired = state.status === "signedOut" && state.reason === "expired";

  useEffect(() => {
    if (params.email) setEmail(params.email);
    const linked = params.server ? normalizeServerUrl(params.server) : null;
    if (!linked) return;
    setServer(linked);
    setBusy("server");
    connect(linked)
      .then(async () => {
        setStep("signIn");
        // Development builds only: a link carrying a password signs in at once,
        // so simulator flows can be scripted. `__DEV__` is false in release builds.
        if (__DEV__ && params.email && params.password) await signInWithPassword(params.email, params.password, linked);
      })
      .catch((caught: unknown) => setError(describeError(caught)))
      .finally(() => setBusy(null));
    // Run once per link; signIn changes identity once the server is saved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connect, params.email, params.password, params.server]);

  async function submitServer() {
    const url = normalizeServerUrl(server);
    if (!url) {
      setError("Enter a server address, like openmeet.example.com.");
      haptics.error();
      return;
    }
    setError(null);
    setBusy("server");
    try {
      await connect(url);
      setServer(url);
      setStep("signIn");
    } catch (caught) {
      setError(describeError(caught));
      haptics.error();
    } finally {
      setBusy(null);
    }
  }

  async function submitPassword() {
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      haptics.error();
      return;
    }
    setError(null);
    setBusy("password");
    try {
      await signInWithPassword(email, password);
      haptics.success();
    } catch (caught) {
      setError(describeError(caught));
      haptics.error();
      setBusy(null);
    }
  }

  async function submitProvider(provider: SignInProvider) {
    setError(null);
    setBusy(provider.id);
    try {
      await signInWithProvider(provider.id);
      haptics.success();
    } catch (caught) {
      if (!(isApiError(caught) && caught.kind === "aborted")) {
        setError(describeError(caught));
        haptics.error();
      }
      setBusy(null);
    }
  }

  const host = (() => {
    try {
      return new URL(serverUrl ?? server).host;
    } catch {
      return server;
    }
  })();
  const methods = signInMethods ?? { emailOtp: false, password: false, providers: [] };
  const enter = reduced ? FadeIn.duration(120) : FadeInDown.duration(260);

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl, paddingTop: insets.top + space.huge }]}
        keyboardShouldPersistTaps="handled"
        testID="connect-screen"
      >
        <Image accessibilityIgnoresInvertColors source={require("../../assets/brand-mark.png")} style={styles.mark} />
        <Text accessibilityRole="header" style={styles.title} variant="largeTitle">
          {step === "server" ? "Welcome to OpenMeet" : "Sign in"}
        </Text>
        <Text style={styles.subtitle} tone="secondary" variant="body">
          {step === "server"
            ? "Chat, meetings and notes on your organization's own server."
            : `Sign in to your workspace on ${host}.`}
        </Text>

        {expired && step === "signIn" ? (
          <Banner icon={icons.alert} style={styles.banner} title="Your session ended. Sign in again to continue." tone="warning" />
        ) : null}

        {step === "server" ? (
          <Animated.View entering={enter} key="server" style={styles.form}>
            <TextField
              autoCapitalize="none"
              autoComplete="url"
              autoCorrect={false}
              error={error}
              hint="Ask your admin if you don't know it."
              icon={icons.server}
              keyboardType="url"
              label="Server address"
              onChangeText={setServer}
              onSubmitEditing={submitServer}
              placeholder="openmeet.example.com"
              returnKeyType="go"
              testID="server-input"
              textContentType="URL"
              value={server}
            />
            <Button label="Continue" loading={busy === "server"} onPress={submitServer} testID="server-continue" />
          </Animated.View>
        ) : (
          <Animated.View entering={enter} key="signIn" style={styles.form}>
            <Pressable
              accessibilityHint="Choose a different server"
              accessibilityLabel={`Server ${host}. Change`}
              disabled={Boolean(busy)}
              feedback="opacity"
              onPress={() => {
                setError(null);
                setStep("server");
              }}
              style={[styles.serverChip, { backgroundColor: colors.surfaceRaised }]}
              testID="change-server"
            >
              <Icon color={colors.textSecondary} name={icons.server} size={14} />
              <Text numberOfLines={1} style={styles.chipText} variant="subheadStrong">
                {host}
              </Text>
              <Text tone="accent" variant="subheadStrong">
                Change
              </Text>
            </Pressable>

            {methods.providers.map((provider) => (
              <Button
                disabled={Boolean(busy) && busy !== provider.id}
                icon={PROVIDER_ICON[provider.id] ?? icons.server}
                key={provider.id}
                label={`Continue with ${provider.label}`}
                loading={busy === provider.id}
                onPress={() => void submitProvider(provider)}
                testID={`sign-in-${provider.id}`}
                variant={methods.password || methods.emailOtp ? "secondary" : "primary"}
              />
            ))}

            {methods.providers.length > 0 && (methods.password || methods.emailOtp) ? (
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.divider}>
                <View style={[styles.rule, { backgroundColor: colors.separator }]} />
                <Text tone="tertiary" variant="footnote">
                  or
                </Text>
                <View style={[styles.rule, { backgroundColor: colors.separator }]} />
              </View>
            ) : null}

            {methods.emailOtp ? (
              <EmailCodeSignIn busy={busy} initialEmail={email} key={host} setBusy={setBusy} setError={setError} />
            ) : null}

            {methods.password ? (
              <>
                <TextField
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  keyboardType="email-address"
                  label="Email"
                  onChangeText={setEmail}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  placeholder="you@company.com"
                  returnKeyType="next"
                  submitBehavior="submit"
                  testID="email-input"
                  textContentType="username"
                  value={email}
                />
                <TextField
                  autoCapitalize="none"
                  autoComplete="current-password"
                  label="Password"
                  onChangeText={setPassword}
                  onSubmitEditing={submitPassword}
                  placeholder="Password"
                  ref={passwordRef}
                  returnKeyType="go"
                  secureTextEntry
                  testID="password-input"
                  textContentType="password"
                  value={password}
                />
              </>
            ) : null}

            {error ? (
              <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.error}>
                <Icon color={colors.danger} name={icons.alert} size={14} />
                <Text style={styles.flex} tone="danger" variant="subhead">
                  {error}
                </Text>
              </View>
            ) : null}

            {methods.password ? (
              <Button
                disabled={Boolean(busy) && busy !== "password"}
                label="Sign in"
                loading={busy === "password"}
                onPress={submitPassword}
                testID="sign-in-submit"
              />
            ) : !signInMethods ? (
              <Button label="Check sign-in options" loading={busy === "server"} onPress={submitServer} testID="check-methods" />
            ) : !methods.emailOtp && methods.providers.length === 0 ? (
              <Text tone="secondary" variant="subhead">
                This server has no sign-in method the app can use. Ask your admin to enable single sign-on.
              </Text>
            ) : null}
          </Animated.View>
        )}

        <View style={[styles.footer, { borderTopColor: colors.separator }]}>
          <Text style={styles.footnote} tone="tertiary" variant="footnote">
            OpenMeet is open source and self-hosted. Your server, your data.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  banner: { marginTop: space.xl },
  chipText: { flexShrink: 1 },
  content: { flexGrow: 1, paddingHorizontal: space.xxl },
  divider: { alignItems: "center", flexDirection: "row", gap: space.md, marginVertical: space.xs },
  error: { alignItems: "center", flexDirection: "row", gap: space.sm },
  flex: { flex: 1 },
  footer: { borderTopWidth: hairline, marginTop: "auto", paddingTop: space.lg },
  footnote: { textAlign: "center" },
  form: { gap: space.lg, marginBottom: space.xxxl, marginTop: space.xxxl },
  mark: { borderCurve: "continuous", borderRadius: radius.lg + 2, height: 60, width: 60 },
  rule: { flex: 1, height: hairline },
  serverChip: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: space.sm,
    maxWidth: "100%",
    minHeight: hitTarget,
    paddingHorizontal: space.md + 2,
  },
  subtitle: { marginTop: space.sm },
  title: { marginTop: space.xxl },
});
