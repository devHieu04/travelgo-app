import { Redirect, useLocalSearchParams } from "expo-router";

import { accountContinuation } from "@/features/account/accountContinuation";
import { testSignInEnabled } from "@/features/account/testAuthApi";
import { TestSignIn } from "@/features/account/TestSignIn";
import { useTestSession } from "@/features/account/TestSessionProvider";
import { OtpPreview } from "@/features/stitch-preview/OtpPreview";

export default function SignInScreen() {
  const { authenticated, pendingInvite } = useTestSession();
  const { destination } = accountContinuation(useLocalSearchParams());

  if (testSignInEnabled && authenticated) {
    return <Redirect href={pendingInvite ? "/trip" : destination ?? "/"} />;
  }

  return <OtpPreview testSignIn={<TestSignIn />} />;
}
