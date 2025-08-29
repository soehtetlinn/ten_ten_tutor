import Link from 'next/link';
import { GraduationCap, Facebook, Twitter, Instagram } from 'lucide-react';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background/95 mt-20">
      <div className="container max-w-screen-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center space-x-2">
                <Image src="https://i.postimg.cc/FsP5f81b/logo-png.png" alt="Ten-Ten Tutor Logo" width={150} height={34} />
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">Accessible academic and test prep for Burmese teens and working adults worldwide.</p>
            <div className="flex space-x-4">
              <Link href="#" aria-label="Facebook" className="text-muted-foreground hover:text-primary"><Facebook size={20} /></Link>
              <Link href="#" aria-label="Twitter" className="text-muted-foreground hover:text-primary"><Twitter size={20} /></Link>
              <Link href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary"><Instagram size={20} /></Link>
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-4 font-headline">Platform</h3>
            <ul className="space-y-2">
              <li><Link href="/courses" className="text-sm text-muted-foreground hover:text-primary">Courses</Link></li>
              <li><Link href="/teachers" className="text-sm text-muted-foreground hover:text-primary">Teachers</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">About Us</Link></li>
              <li><Link href="/instructor/submit" className="text-sm text-muted-foreground hover:text-primary">Become an Instructor</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 font-headline">Support</h3>
            <ul className="space-y-2">
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">FAQ</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Contact Us</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Terms of Service</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Privacy Policy</Link></li>
            </ul>
          </div>
           <div>
            <h3 className="font-semibold mb-4 font-headline">Languages</h3>
            <ul className="space-y-2">
                <li><button className="text-sm text-primary font-semibold">English</button></li>
                <li><button className="text-sm text-muted-foreground hover:text-primary">Burmese (မြန်မာဘာသာ)</button></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border/40 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Ten-Ten Tutor. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
