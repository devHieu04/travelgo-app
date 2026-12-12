import { Redirect, useLocalSearchParams } from "expo-router";

import { accountContinuation } from "@/features/account/accountContinuation";
import { PhoneOtpForm } from "@/features/account/PhoneOtpForm";
import { useSession } from "@/features/account/SessionProvider";

export default function SignUpScreen() {
  const { authenticated, pendingInvite } = useSession();
  const { destination } = accountContinuation(useLocalSearchParams());

  if (authenticated) {
    return <Redirect href={pendingInvite ? { pathname: "/invite/[token]", params: { token: pendingInvite } } : destination ?? "/"} />;
  }

  return <PhoneOtpForm registration />;
}
