// src/app/terms-of-service/page.tsx

export default function TermsOfServicePage() {
  return (
    <div className="bg-secondary/20">
      <div className="container max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="space-y-8 p-8 md:p-12 bg-card rounded-lg shadow-sm">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold font-headline">Terms of Service</h1>
            <p className="text-muted-foreground">Effective Date: September 19, 2025</p>
          </div>

          <div className="space-y-6 text-foreground/80">
            <p>
              Welcome to TenTen (“we,” “our,” or “us”), an online platform that connects students with independent tutors for one-on-one tutoring sessions and structured tutoring courses. By accessing or using our website (the "Site") and our services (collectively, the “Services”), you (“you,” “student,” or “user”) agree to be bound by these Terms of Service (“Terms”).
            </p>
            <p>
              If you do not agree to these Terms, you may not use our Services.
            </p>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">1. Services Provided</h2>
                <ul className="list-disc list-inside space-y-2 pl-4">
                    <li><strong>Sessions:</strong> Flexible, one-hour online meetings where students may request specific topics. Teachers will assist if they have the knowledge and expertise.</li>
                    <li><strong>Courses:</strong> Structured, multi-session programs created and delivered by teachers.</li>
                </ul>
              <p>All interactions are conducted via third-party video conferencing platforms (e.g., Zoom, Google Meet).</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">2. Independent Teachers</h2>
              <p>Teachers listed on TenTen are independent contractors, not employees or agents of TenTen.</p>
              <p>TenTen does not control teaching methods, materials, or outcomes. We act solely as a facilitator and marketplace.</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">3. Booking &amp; Payments</h2>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Students may purchase session packages or enroll in full courses.</li>
                <li>All payments must be made upfront before sessions or courses begin.</li>
                <li>Accepted payment methods: Venmo, Zelle, PayPal, KPay, Wave Money, AYA Pay, and other approved processors.</li>
                <li>Students are responsible for any third-party payment processing fees.</li>
                <li>Once payment is confirmed, TenTen will connect students with teachers and provide booking details.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">4. Scheduling &amp; Attendance</h2>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Sessions are 1 hour long.</li>
                <li>Teachers publish availability, and students select their preferred times.</li>
                <li>If a student is 15+ minutes late without notice, the tutor may end the session, and the session will be charged in full.</li>
                <li>Rescheduling is subject to each teacher's individual policy.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">5. Cancellations &amp; Refunds</h2>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Students may request cancellations or rescheduling based on the teacher's policy.</li>
                <li>If a teacher cancels an entire course or remaining package sessions, students will receive a full refund.</li>
                <li>Refunds are processed back to the original payment method within 5–10 business days.</li>
                <li>Third-party payment processing fees are non-refundable.</li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">6. Code of Conduct</h2>
              <p>Students agree to:</p>
               <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Treat teachers, staff, and other users respectfully.</li>
                <li>Refrain from harassment, discrimination, or disruptive behavior.</li>
                <li>Use TenTen only for lawful, educational purposes.</li>
              </ul>
               <p><strong>Violations:</strong> Students may receive up to two warnings for misconduct. Continued violations may result in permanent suspension without refund.</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">7. Learning Materials &amp; Intellectual Property</h2>
               <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Teachers may share materials (slides, notes, recordings) at their discretion.</li>
                <li>Teachers retain ownership of all materials they create.</li>
                <li>Students may not copy, distribute, or resell learning materials without written consent from the teacher.</li>
              </ul>
            </div>
            
             <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">8. Privacy</h2>
               <ul className="list-disc list-inside space-y-2 pl-4">
                <li>TenTen collects limited student information (e.g., name, email, phone number, city, country, and payment details).</li>
                <li>Information is used solely for booking, payments, and communication related to our services.</li>
                <li>TenTen does not sell or rent personal information to third parties.</li>
                <li>Limited details (such as name and contact info) may be shared with assigned tutors to coordinate sessions.</li>
                <li>For full details, please review our <a href="/privacy-policy" className="text-primary underline">Privacy Policy</a>.</li>
              </ul>
            </div>

             <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">9. Disclaimers &amp; Limitation of Liability</h2>
               <ul className="list-disc list-inside space-y-2 pl-4">
                <li>TenTen does not guarantee specific learning outcomes, academic achievements, or admission opportunities.</li>
                <li>Our courses and sessions are for educational purposes only.</li>
                <li>TenTen is not liable for:
                    <ul className="list-disc list-inside space-y-1 pl-6 mt-1">
                        <li>Technical issues or interruptions.</li>
                        <li>Failures of third-party platforms (Zoom, Google Meet, etc.).</li>
                        <li>Teacher's performance beyond marketplace facilitation.</li>
                    </ul>
                </li>
                <li>To the maximum extent permitted by law, TenTen disclaims all liability for indirect, incidental, or consequential damages.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">10. Changes to Terms</h2>
              <p>We may revise these Terms at any time. Updated Terms will be posted on this page with a new effective date. Your continued use of the Services after changes are posted means you accept the revised Terms.</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">11. Governing Law</h2>
              <p>These Terms are governed by and construed in accordance with the laws of [Insert Applicable Jurisdiction], without regard to conflict of law principles.</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold font-headline border-b pb-2">12. Contact Us</h2>
              <p>If you have any questions about these Terms, please contact us:</p>
              <p>
                📧 tenten.institute@gmail.com<br />
                🌐 TenTen
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
