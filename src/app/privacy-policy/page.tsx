// src/app/privacy-policy/page.tsx

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-secondary/20">
      <div className="container max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="space-y-8 p-8 md:p-12 bg-card rounded-lg shadow-sm">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold font-headline">Privacy Policy</h1>
            <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>

          <div className="space-y-6 text-foreground/80">
            <p>
              Ten-Ten Tutor ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our website and services. Please read this policy carefully. If you do not agree with the terms of this privacy policy, please do not access the site.
            </p>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">1. Information We Collect</h2>
              <p>We may collect information about you in a variety of ways. The information we may collect on the Site includes:</p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>
                  <strong>Personal Data:</strong> Personally identifiable information, such as your name, email address, and demographic information, that you voluntarily give to us when you register with the Site or when you choose to participate in various activities related to the Site, such as online chat and message boards.
                </li>
                <li>
                  <strong>Instructor Information:</strong> If you are an instructor, we collect information you provide for your profile, such as your bio, qualifications, subjects taught, and availability.
                </li>
                <li>
                  <strong>Derivative Data:</strong> Information our servers automatically collect when you access the Site, such as your IP address, your browser type, your operating system, your access times, and the pages you have viewed directly before and after accessing the Site.
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">2. How We Use Your Information</h2>
              <p>Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Site to:</p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Create and manage your account.</li>
                <li>Display instructor profiles and course offerings to users.</li>
                <li>Email you regarding your account or order.</li>
                <li>Enable user-to-user communications.</li>
                <li>Process payments and refunds.</li>
                <li>Monitor and analyze usage and trends to improve your experience with the Site.</li>
                <li>Notify you of updates to the Site.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">3. Disclosure of Your Information</h2>
              <p>We may share information we have collected about you in certain situations. Your information may be disclosed as follows:</p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>
                  <strong>By Law or to Protect Rights:</strong> If we believe the release of information about you is necessary to respond to legal process, to investigate or remedy potential violations of our policies, or to protect the rights, property, and safety of others, we may share your information as permitted or required by any applicable law, rule, or regulation.
                </li>
                <li>
                  <strong>Third-Party Service Providers:</strong> We may share your information with third parties that perform services for us or on our behalf, including payment processing, data analysis, email delivery, hosting services, and customer service.
                </li>
                <li>
                  <strong>Publicly Visible Information:</strong> Instructor profiles, courses, and any reviews or comments you post will be publicly visible to other users of the Site.
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">4. Security of Your Information</h2>
              <p>
                We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.
              </p>
            </div>
            
            <div className="space-y-4">
                <h2 className="text-2xl font-semibold font-headline border-b pb-2">5. Children's Privacy</h2>
                <p>
                    Our services are not intended for children under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware that a child under 13 has provided us with personal information, we will take steps to delete such information.
                </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">6. Changes to This Privacy Policy</h2>
              <p>
                We may update this Privacy Policy from time to time in order to reflect, for example, changes to our practices or for other operational, legal, or regulatory reasons. We will notify you of any changes by posting the new Privacy Policy on this page.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">7. Contact Us</h2>
              <p>
                If you have questions or comments about this Privacy Policy, please contact us through the "Contact Us" section of our website.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
