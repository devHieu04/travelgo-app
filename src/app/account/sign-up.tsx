import { Redirect, useLocalSearchParams } from "expo-router";

import { accountContinuation } from "@/features/account/accountContinuation";
import { PhoneOtpForm } from "@/features/account/PhoneOtpForm";
import { useSession } from "@/features/account/SessionProvider";

export default function SignUpScreen() {
  const { authenticated, pendingInvite } = useSession();
  const { destination } = accountContinuation(useLocalSearchParams());

  if (authenticated) {
    return <Redirect href={pendingInvite ? "/trip" : destination ?? "/"} />;
  }

  return <PhoneOtpForm registration />;
}
