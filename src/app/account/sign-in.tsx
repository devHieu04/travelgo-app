import { TestSignIn } from "@/features/account/TestSignIn";
import { OtpPreview } from "@/features/stitch-preview/OtpPreview";

export default function SignInScreen() {
  return <OtpPreview testSignIn={<TestSignIn />} />;
}
