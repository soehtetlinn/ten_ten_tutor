// src/app/privacy-policy/page.tsx

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-secondary/20">
      <div className="container max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="space-y-8 p-8 md:p-12 bg-card rounded-lg shadow-sm">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold font-headline">Privacy Policy</h1>
            <p className="text-muted-foreground">Effective Date: September 19, 2025</p>
          </div>

          <div className="space-y-6 text-foreground/80">
            <p>
              At Ten Ten (“we,” “our,” or “us”), your privacy is very important to us. This Privacy Policy explains how we collect, use, and protect your information when you use our website.
            </p>
            <p>
              By accessing or using our Site, you agree to the terms of this Privacy Policy.
            </p>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">1. Information We Collect</h2>
              <p>We may collect the following types of information when you interact with our Site:</p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>
                  <strong>Teacher Accounts:</strong> Teachers who log in may provide information such as their name, email address, and login credentials.
                </li>
                <li>
                  <strong>Analytics Data:</strong> We automatically collect certain information when you visit our Site, including your IP address, browser type, device information, pages visited, and time spent on the Site.
                </li>
                 <li>
                  <strong>Firebase & Google Analytics:</strong> We use these services to understand how users interact with our Site and to improve our services.
                </li>
              </ul>
              <p>We do not collect or store payment details, and students do not need to create accounts to use the Site.</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">2. How We Use Your Information</h2>
              <p>We may use collected information to:</p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Provide and operate the Site’s features.</li>
                <li>Monitor usage and improve performance.</li>
                <li>Ensure security and prevent fraud.</li>
                <li>Analyze traffic and usage patterns via Google Analytics and Firebase.</li>
                <li>Respond to teacher inquiries or technical issues.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">3. Sharing of Information</h2>
              <p>We do not sell or rent personal information. We may share data only with:</p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>
                  <strong>Service Providers:</strong> Such as Google Analytics and Firebase, which help us analyze and improve the Site.
                </li>
                <li>
                  <strong>Legal Compliance:</strong> If required by law, regulation, or legal process.
                </li>
                 <li>
                  <strong>Business Transfers:</strong> If Ten Ten undergoes a merger, acquisition, or other business restructuring.
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">4. Cookies & Tracking</h2>
              <p>
                We may use cookies and similar tracking technologies to enhance your experience and analyze site performance. You can manage or disable cookies through your browser settings, but some features of the Site may not function properly without them.
              </p>
            </div>
            
            <div className="space-y-4">
                <h2 className="text-2xl font-semibold font-headline border-b pb-2">5. Data Security</h2>
                <p>
                    We use reasonable technical and organizational safeguards to protect your information. However, no online system can be guaranteed 100% secure.
                </p>
            </div>

            <div className="space-y-4">
                <h2 className="text-2xl font-semibold font-headline border-b pb-2">6. Children’s Privacy</h2>
                <p>
                    This Site is intended for a general audience. We do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, please contact us at tenten.institute@gmail.com, and we will take appropriate action.
                </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">7. Your Rights</h2>
              <p>
                Depending on your location, you may have certain rights regarding your personal data, including the right to:
              </p>
               <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Request access to the data we hold about you.</li>
                <li>Request correction or deletion of your data.</li>
                <li>Opt out of certain data collection (such as cookies).</li>
              </ul>
              <p>To exercise these rights, please contact us at tenten.institute@gmail.com.</p>
            </div>

             <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">8. Changes to This Privacy Policy</h2>
              <p>
                We may update this Privacy Policy from time to time. Updates will be posted on this page with a revised “Effective Date.”
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">9. Contact Us</h2>
              <p>
                If you have any questions or concerns about this Privacy Policy, please contact us:
              </p>
               <p>
                📧 tenten.institute@gmail.com<br/>
                🌐 Ten Ten
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
