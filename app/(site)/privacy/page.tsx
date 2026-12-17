import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="17 December 2026">
      <section><h2>Who we are</h2><p>EduCard (“we”, “us”) operates the EduCard membership platform. [Insert the operating company’s registered name, address and VÖEN.]</p></section>
      <section>
        <h2>What we collect</h2>
        <ul>
          <li>Account details: name, email, phone number (optional) and a securely hashed password.</li>
          <li>Membership and purchase records: order amounts, status and the masked card number provided by our payment provider. We never receive or store full card numbers or security codes.</li>
          <li>Referral records: who referred whom, and reward balances.</li>
          <li>Partner applications and contact messages you send us.</li>
          <li>Technical data: IP address and browser type, used for security and fraud prevention.</li>
          <li>Location: only if you allow it in your browser, and only on your device, to show nearby partners. We don’t store it.</li>
        </ul>
      </section>
      <section><h2>How we use it</h2><p>To provide your membership, verify it for partners, process payments, run the referral programme, prevent fraud, answer your messages and improve the service. We don’t sell your personal data.</p></section>
      <section><h2>Partners</h2><p>When a partner scans your QR code, they see your first name, card number and whether your membership is active. Nothing else.</p></section>
      <section><h2>Service providers</h2><p>We use hosting, database and payment providers to run EduCard. They process data only on our instructions.</p></section>
      <section><h2>Retention and your rights</h2><p>We keep account data while your account is open and purchase records as long as the law requires. You can ask to access, correct or delete your data by contacting us.</p></section>
      <section><h2>Cookies</h2><p>We use one essential cookie to keep you signed in. We don’t use advertising cookies.</p></section>
      <section><h2>Contact</h2><p>Questions about privacy: use our contact page.</p></section>
    </LegalPage>
  );
}
