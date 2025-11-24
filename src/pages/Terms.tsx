'use client';

import Link from 'next/link';
import { ArrowLeft, FileText, Scale, AlertTriangle, CheckCircle } from 'lucide-react';
import { PageLayout } from '../components/PageLayout';

export default function Terms() {
  return (
    <PageLayout>
      <div className="bg-slate-950 text-white w-full">
        <div className="relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950" />
        <div className="absolute -left-32 top-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute right-10 top-40 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-4xl px-6 py-16">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/"
              className="mb-6 inline-flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            
            <div className="flex items-center gap-4 mb-4">
              <div className="rounded-lg bg-gradient-to-br from-indigo-500/20 to-fuchsia-500/20 p-3 ring-1 ring-indigo-400/30">
                <Scale className="h-8 w-8 text-indigo-300" />
              </div>
              <div>
                <h1 className="text-4xl font-semibold leading-tight sm:text-5xl bg-gradient-to-r from-white via-indigo-200 to-fuchsia-200 bg-clip-text text-transparent">
                  Terms of Service
                </h1>
                <p className="mt-2 text-lg text-slate-300">
                  Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="rounded-2xl bg-slate-900/70 p-8 ring-1 ring-white/10 backdrop-blur-sm space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <FileText className="h-6 w-6 text-indigo-400" />
                1. Acceptance of Terms
              </h2>
              <p className="text-slate-300 leading-relaxed">
                By accessing or using GALX ("the Platform"), you agree to be bound by these Terms of Service 
                ("Terms"). If you disagree with any part of these terms, you may not access or use the Platform. 
                These Terms constitute a legally binding agreement between you and GALX.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-indigo-400" />
                2. Account Registration and Eligibility
              </h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">2.1 Eligibility</h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>You must be at least 18 years old to use the Platform</li>
                    <li>You must have the legal capacity to enter into binding agreements</li>
                    <li>You must comply with all applicable laws and regulations</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">2.2 Account Creation</h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>You are responsible for maintaining the confidentiality of your account credentials</li>
                    <li>You must provide accurate and complete registration information</li>
                    <li>You are responsible for all activities that occur under your account</li>
                    <li>One account per person - multiple accounts are prohibited</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">3. Use of the Platform</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">3.1 Permitted Uses</h3>
                  <p className="text-slate-300 leading-relaxed mb-2">
                    You may use GALX to:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>Design custom vinyl decals for credit cards</li>
                    <li>Publish and sell your designs in the marketplace</li>
                    <li>Purchase and remix designs created by other creators</li>
                    <li>Participate in the creator community and gallery</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">3.2 Prohibited Uses</h3>
                  <p className="text-slate-300 leading-relaxed mb-2">
                    You agree not to:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>Violate any applicable laws or regulations</li>
                    <li>Infringe upon intellectual property rights of others</li>
                    <li>Create designs containing illegal, harmful, or offensive content</li>
                    <li>Attempt to hack, disrupt, or compromise platform security</li>
                    <li>Use automated systems to scrape or harvest data</li>
                    <li>Engage in fraudulent transactions or chargeback abuse</li>
                    <li>Impersonate others or provide false information</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">4. Intellectual Property Rights</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">4.1 Your Content</h3>
                  <p className="text-slate-300 leading-relaxed">
                    You retain ownership of all designs and content you create and upload to the Platform. 
                    By publishing content, you grant GALX a worldwide, non-exclusive, royalty-free license 
                    to display, distribute, and use your content for Platform operations and marketing purposes.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">4.2 Platform Content</h3>
                  <p className="text-slate-300 leading-relaxed">
                    All Platform software, design tools, templates, and proprietary content are owned by GALX 
                    and protected by copyright, trademark, and other intellectual property laws. You may not 
                    reproduce, distribute, or create derivative works without explicit permission.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">4.3 Remix Rights</h3>
                  <p className="text-slate-300 leading-relaxed">
                    When you purchase a design from the marketplace, you may remix and customize it for your 
                    own use or resale, subject to any restrictions specified by the original creator. Original 
                    creators receive attribution and royalties from remixed designs.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">5. Payments and Credits</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">5.1 Credit System</h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>Credits are virtual currency used for transactions on the Platform</li>
                    <li>Credits may be purchased, earned through sales, or granted as rewards</li>
                    <li>Credits are non-transferable and non-refundable except as required by law</li>
                    <li>Credits expire after 12 months of inactivity</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">5.2 Pricing and Royalties</h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>You set prices for your designs in credits</li>
                    <li>Royalty rates vary by subscription plan (70-90% of sale price)</li>
                    <li>Platform fees cover payment processing, fulfillment, and operational costs</li>
                    <li>Payments to creators are processed weekly to registered payment methods</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">5.3 Refunds</h3>
                  <p className="text-slate-300 leading-relaxed">
                    Digital design purchases are generally non-refundable. Physical decal orders may be eligible 
                    for refunds or replacements in cases of defects or non-delivery, subject to our return policy. 
                    Refund requests must be submitted within 30 days of purchase.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">6. Fulfillment and Shipping</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                When customers purchase your designs:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
                <li>GALX handles production, cutting, and shipping of physical vinyl decals</li>
                <li>Standard shipping times are 5-7 business days (express shipping available)</li>
                <li>International orders may take 10-14 business days</li>
                <li>You are not responsible for fulfillment logistics or shipping delays</li>
                <li>We maintain quality standards and inspect all products before shipment</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="h-6 w-6 text-indigo-400" />
                7. Content Moderation and Removal
              </h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                GALX reserves the right to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
                <li>Review and moderate all content uploaded to the Platform</li>
                <li>Remove or restrict access to content that violates these Terms</li>
                <li>Suspend or terminate accounts engaged in prohibited activities</li>
                <li>Refuse service to anyone for any reason, at our sole discretion</li>
                <li>Comply with legal requests and law enforcement requirements</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">8. Disclaimers and Limitations</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">8.1 Service Availability</h3>
                  <p className="text-slate-300 leading-relaxed">
                    The Platform is provided "as is" and "as available." We do not guarantee uninterrupted, 
                    error-free, or secure access. We reserve the right to modify, suspend, or discontinue 
                    any aspect of the Platform at any time.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">8.2 Limitation of Liability</h3>
                  <p className="text-slate-300 leading-relaxed">
                    To the maximum extent permitted by law, GALX shall not be liable for indirect, incidental, 
                    special, consequential, or punitive damages, including loss of profits, data, or business 
                    opportunities, arising from your use of the Platform.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">8.3 No Warranty</h3>
                  <p className="text-slate-300 leading-relaxed">
                    We make no warranties, express or implied, regarding the Platform's functionality, accuracy, 
                    or suitability for any particular purpose. Your use of the Platform is at your own risk.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">9. Indemnification</h2>
              <p className="text-slate-300 leading-relaxed">
                You agree to indemnify, defend, and hold harmless GALX, its affiliates, officers, employees, 
                and agents from any claims, damages, losses, liabilities, and expenses (including legal fees) 
                arising from your use of the Platform, violation of these Terms, or infringement of any rights 
                of another party.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">10. Account Termination</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">10.1 Termination by You</h3>
                  <p className="text-slate-300 leading-relaxed">
                    You may delete your account at any time through account settings. Upon termination, your 
                    access to the Platform will cease immediately. Pending transactions will be processed, 
                    and remaining credits will be forfeited unless required by law.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">10.2 Termination by Us</h3>
                  <p className="text-slate-300 leading-relaxed">
                    We may suspend or terminate your account immediately, without prior notice, if you violate 
                    these Terms, engage in fraudulent activity, or for any other reason at our sole discretion.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">11. Changes to Terms</h2>
              <p className="text-slate-300 leading-relaxed">
                We reserve the right to modify these Terms at any time. Material changes will be communicated 
                through email or prominent Platform notices. Your continued use of GALX after changes become 
                effective constitutes acceptance of the modified Terms. If you disagree with changes, you must 
                stop using the Platform and delete your account.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">12. Governing Law and Disputes</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">12.1 Applicable Law</h3>
                  <p className="text-slate-300 leading-relaxed">
                    These Terms are governed by the laws of the jurisdiction in which GALX operates, without 
                    regard to conflict of law principles.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">12.2 Dispute Resolution</h3>
                  <p className="text-slate-300 leading-relaxed">
                    Most disputes can be resolved through customer support. For disputes that cannot be resolved 
                    informally, you agree to first attempt mediation. If mediation is unsuccessful, disputes 
                    will be resolved through binding arbitration, except where prohibited by law.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">13. Contact Information</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                For questions about these Terms, please contact us:
              </p>
              <div className="bg-slate-800/50 rounded-lg p-4 ring-1 ring-white/10">
                <p className="text-slate-200 font-medium mb-2">GALX Legal Team</p>
                <p className="text-slate-300">Email: legal@galx.ai</p>
                <p className="text-slate-300">Support: support@galx.ai</p>
                <p className="text-slate-300 mt-2">
                  Please include your account email and a detailed description of your inquiry when contacting us.
                </p>
              </div>
            </section>

            <section className="bg-indigo-500/10 rounded-lg p-6 ring-1 ring-indigo-400/30">
              <h2 className="text-xl font-semibold mb-2 text-indigo-200">Acknowledgment</h2>
              <p className="text-slate-300 leading-relaxed">
                By using GALX, you acknowledge that you have read, understood, and agree to be bound by these 
                Terms of Service. If you do not agree to these Terms, you must not use the Platform.
              </p>
            </section>
          </div>
        </div>
      </div>
      </div>
    </PageLayout>
  );
}

