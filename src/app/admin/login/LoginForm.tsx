"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { signIn } from "../actions";
import { useAdmin } from "../_i18n/provider";
import { Button, Field, Input } from "../_components/ui";

export function LoginForm() {
  const { t } = useAdmin();
  const [state, action, pending] = useActionState(signIn, undefined);
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <Field label={t.login.email}>
        <Input name="email" type="email" autoComplete="email" required autoFocus placeholder="you@company.com" />
      </Field>
      <Field label={t.login.password}>
        <div className="relative">
          <Input name="password" type={show ? "text" : "password"} autoComplete="current-password" required placeholder="••••••••" className="pr-12" />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? t.login.hidePassword : t.login.showPassword}
            title={show ? t.login.hidePassword : t.login.showPassword}
            aria-pressed={show}
            className="absolute top-1/2 right-1.5 grid h-9 w-9 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-slate-400 transition hover:bg-white/5 hover:text-slate-800"
          >
            {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </Field>
      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-700">
          {state.error}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={pending} className="w-full py-2.5">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {pending ? t.login.submitting : t.login.submit}
      </Button>
    </form>
  );
}
