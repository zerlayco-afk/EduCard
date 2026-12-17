import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { programme } from "@/lib/site";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  const { priceAzn, rewardAzn, holdDays, validDays } = programme();
  return (
    <LegalPage title="Terms and Conditions" updated="17 December 2026">
      <section><h2>1. The membership</h2><p>An EduCard membership costs {priceAzn} AZN and is {validDays ? `valid for ${validDays} days from purchase` : "valid until further notice under these terms"}. It is personal and can’t be transferred. Discounts are provided by partner businesses under each partner’s stated conditions.</p></section>
      <section><h2>2. Using your card</h2><p>Show the live QR code from your EduCard account before paying. Partners may refuse the discount if the membership can’t be verified. Discounts can’t be exchanged for cash and may not combine with other offers unless the partner says so.</p></section>
      <section><h2>3. Partners and offers</h2><p>Partners are independent businesses. Offers may change; the partner’s current terms apply. Listings marked “Demo” are demonstrations and not real offers.</p></section>
      <section><h2>4. Payments and refunds</h2><p>Payments are processed by our licensed payment provider on its secure page. Your membership is activated only after the provider confirms the payment. [Insert the refund policy agreed with the payment provider.]</p></section>
      <section>
        <h2>5. Referral programme</h2>
        <ul>
          <li>Members earn {rewardAzn} AZN for each new customer who registers with their code and completes a verified first purchase.</li>
          <li>Rewards are pending for {holdDays} days and are cancelled if the purchase is refunded.</li>
          <li>Self-referrals, duplicate or fake accounts and other abuse void rewards and may close the account.</li>
          <li>Available rewards may be used toward an EduCard purchase or withdrawn under conditions published by EduCard. All requests are reviewed before payment. [Insert payout method, minimum amount and timing.]</li>
        </ul>
      </section>
      <section><h2>6. Accounts</h2><p>Keep your password safe. We may suspend accounts used for fraud or abuse.</p></section>
      <section><h2>7. Liability</h2><p>EduCard isn’t responsible for goods or services provided by partners. Nothing in these terms limits rights you have under Azerbaijani consumer law.</p></section>
      <section><h2>8. Changes</h2><p>We may update these terms and will notify members of material changes.</p></section>
    </LegalPage>
  );
}
