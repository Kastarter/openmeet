import { useState } from "react";
import { describeError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { Button, haptics, Text, TextField } from "@/ui";

interface Props {
  busy: string | null;
  initialEmail: string;
  setBusy: (busy: string | null) => void;
  setError: (message: string | null) => void;
}

export function EmailCodeSignIn({ busy, initialEmail, setBusy, setError }: Props) {
  const { sendEmailCode, signInWithEmailCode } = useSession();
  const [email, setEmail] = useState(initialEmail);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);

  async function submit() {
    if (busy) return;
    if (!name.trim() || !email.trim()) {
      setError("Enter your name and work email.");
      return;
    }
    if (sent && code.length !== 8) {
      setError("Enter the eight digits from your email.");
      return;
    }
    setBusy("email-code");
    setError(null);
    try {
      if (sent) {
        await signInWithEmailCode(email, name, code);
        haptics.success();
      } else {
        await sendEmailCode(email);
        setSent(true);
      }
    } catch (error) {
      setError(describeError(error));
      haptics.error();
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {sent ? (
        <>
          <Text tone="secondary" variant="subhead">Enter the code sent to {email.trim()}. It expires in five minutes.</Text>
          <TextField
            autoComplete="one-time-code"
            autoFocus
            editable={!busy}
            keyboardType="number-pad"
            label="Sign-in code"
            onChangeText={(text) => setCode(text.replace(/\D/g, "").slice(0, 8))}
            onSubmitEditing={submit}
            testID="email-code"
            textContentType="oneTimeCode"
            value={code}
          />
        </>
      ) : (
        <>
          <TextField
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            editable={!busy}
            keyboardType="email-address"
            label="Work email"
            maxLength={254}
            onChangeText={setEmail}
            placeholder="you@company.com"
            testID="work-email"
            textContentType="emailAddress"
            value={email}
          />
          <TextField
            autoCapitalize="words"
            autoComplete="name"
            editable={!busy}
            label="Your name"
            maxLength={100}
            onChangeText={setName}
            onSubmitEditing={submit}
            returnKeyType="go"
            testID="your-name"
            value={name}
          />
        </>
      )}
      <Button
        disabled={Boolean(busy) && busy !== "email-code"}
        label={sent ? "Verify and sign in" : "Email me a code"}
        loading={busy === "email-code"}
        onPress={submit}
        testID="email-code-submit"
      />
      {sent ? (
        <Button
          disabled={Boolean(busy)}
          label="Change email or request a new code"
          onPress={() => {
            setCode("");
            setSent(false);
            setError(null);
          }}
          testID="email-code-reset"
          variant="ghost"
        />
      ) : null}
    </>
  );
}
