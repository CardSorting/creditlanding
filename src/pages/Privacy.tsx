'use client';

import Link from 'next/link';
import { ArrowLeft, Shield, Lock, Eye, FileText } from 'lucide-react';
import { PageLayout } from '../components/PageLayout';

export default function Privacy() {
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
                <Shield className="h-8 w-8 text-indigo-300" />
              </div>
              <div>
                <h1 className="text-4xl font-semibold leading-tight sm:text-5xl bg-gradient-to-r from-white via-indigo-200 to-fuchsia-200 bg-clip-text text-transparent">
                  Privacy Policy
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
                1. Introduction
              </h2>
              <p className="text-slate-300 leading-relaxed">
                Welcome to GALX. We respect your privacy and are committed to protecting your personal data. 
                This privacy policy explains how we collect, use, and safeguard your information when you use 
                our platform for designing and selling premium vinyl decals for credit cards.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <Eye className="h-6 w-6 text-indigo-400" />
                2. Information We Collect
              </h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">2.1 Personal Information</h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>Name, email address, and contact information</li>
                    <li>Account credentials and authentication data</li>
                    <li>Payment and billing information (processed securely through third-party providers)</li>
                    <li>Profile information including username and avatar</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">2.2 Design and Content Data</h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>Designs, templates, and creative content you create or upload</li>
                    <li>Design metadata including titles, descriptions, and tags</li>
                    <li>Gallery submissions and marketplace listings</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">2.3 Usage Data</h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>Platform interaction data and feature usage</li>
                    <li>Transaction history and credit wallet activity</li>
                    <li>Device information, browser type, and IP address</li>
                    <li>Cookies and similar tracking technologies</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <Lock className="h-6 w-6 text-indigo-400" />
                3. How We Use Your Information
              </h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">3.1 Service Provision</h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>To create and manage your account</li>
                    <li>To process transactions and manage your credit wallet</li>
                    <li>To fulfill orders for vinyl decals</li>
                    <li>To provide customer support and respond to inquiries</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">3.2 Platform Features</h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>To display your designs in the gallery and marketplace</li>
                    <li>To enable design remixing and collaboration features</li>
                    <li>To facilitate creator payments and royalties</li>
                    <li>To personalize your experience and recommendations</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">3.3 Communication</h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-300 ml-4">
                    <li>To send transactional emails (order confirmations, account updates)</li>
                    <li>To notify you of important platform changes</li>
                    <li>To send marketing communications (with your consent, opt-out available)</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">4. Data Sharing and Disclosure</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                We do not sell your personal information. We may share your data in the following circumstances:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
                <li><strong>Service Providers:</strong> With third-party vendors who help us operate the platform (payment processors, shipping providers, cloud hosting)</li>
                <li><strong>Legal Requirements:</strong> When required by law, court order, or governmental regulation</li>
                <li><strong>Public Content:</strong> Designs and listings you publish are publicly visible in our gallery and marketplace</li>
                <li><strong>Business Transfers:</strong> In connection with mergers, acquisitions, or sale of assets (with notice to users)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">5. Data Security</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                We implement industry-standard security measures to protect your data:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
                <li>Bank-level encryption for sensitive data transmission</li>
                <li>Secure authentication and access controls</li>
                <li>Regular security audits and vulnerability assessments</li>
                <li>Secure payment processing through PCI-compliant providers</li>
                <li>Regular backups and disaster recovery procedures</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">6. Your Rights and Choices</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                You have the following rights regarding your personal data:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
                <li><strong>Access:</strong> Request access to your personal data</li>
                <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                <li><strong>Deletion:</strong> Request deletion of your account and data</li>
                <li><strong>Portability:</strong> Export your data in a machine-readable format</li>
                <li><strong>Opt-Out:</strong> Unsubscribe from marketing communications</li>
                <li><strong>Cookie Preferences:</strong> Manage cookie settings through your browser</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">7. Cookies and Tracking</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                We use cookies and similar technologies to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
                <li>Maintain your session and authentication status</li>
                <li>Remember your preferences and settings</li>
                <li>Analyze platform usage and improve our services</li>
                <li>Provide personalized content and recommendations</li>
              </ul>
              <p className="text-slate-300 leading-relaxed mt-4">
                You can control cookies through your browser settings, though this may limit some platform functionality.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">8. Children's Privacy</h2>
              <p className="text-slate-300 leading-relaxed">
                Our platform is not intended for users under the age of 18. We do not knowingly collect 
                personal information from children. If we become aware that we have collected data from 
                a child, we will take steps to delete that information promptly.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">9. International Data Transfers</h2>
              <p className="text-slate-300 leading-relaxed">
                Your information may be transferred to and processed in countries other than your own. 
                We ensure appropriate safeguards are in place to protect your data in accordance with 
                applicable data protection laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">10. Changes to This Policy</h2>
              <p className="text-slate-300 leading-relaxed">
                We may update this privacy policy from time to time. We will notify you of significant 
                changes by email or through a prominent notice on the platform. Your continued use of 
                GALX after such modifications constitutes acceptance of the updated policy.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">11. Contact Us</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                If you have questions or concerns about this privacy policy or our data practices, please contact us:
              </p>
              <div className="bg-slate-800/50 rounded-lg p-4 ring-1 ring-white/10">
                <p className="text-slate-200 font-medium mb-2">GALX Privacy Team</p>
                <p className="text-slate-300">Email: privacy@galx.ai</p>
                <p className="text-slate-300 mt-2">
                  For data protection inquiries and requests, please include your account email and a description 
                  of your request in your message.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
      </div>
    </PageLayout>
  );
}

