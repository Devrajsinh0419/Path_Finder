import { Link } from 'react-router-dom';
import Wordmark from './Wordmark';

const linkClass = 'text-background/80 underline-offset-4 hover:text-background hover:underline';

const Footer = () => {
  return (
    <footer className="bg-primary text-background">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:px-12">
        <div className="mb-12 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <Wordmark inverted />
            <p className="max-w-sm text-[0.9375rem] text-background/75">
              AI-powered guidance platform for diploma students. Analyze your grades, identify key competencies, and get
              personalized career roadmaps.
            </p>
          </div>

          <div>
            <h4 className="mb-4 font-sans text-sm font-bold tracking-normal text-background/60">Company</h4>
            <ul className="flex flex-col gap-2.5">
              <li><a href="#about" className={linkClass}>About</a></li>
              <li><a href="#contact" className={linkClass}>Contact</a></li>
              <li><a href="#" className={linkClass}>Careers</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-sans text-sm font-bold tracking-normal text-background/60">Product</h4>
            <ul className="flex flex-col gap-2.5">
              <li><a href="#features" className={linkClass}>Features</a></li>
              <li><Link to="/dashboard" className={linkClass}>Dashboard</Link></li>
              <li><Link to="/signup" className={linkClass}>Roadmaps</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-sans text-sm font-bold tracking-normal text-background/60">Legal</h4>
            <ul className="flex flex-col gap-2.5">
              <li><a href="#" className={linkClass}>Privacy Policy</a></li>
              <li><a href="#" className={linkClass}>Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-background/20 pt-8 sm:flex-row sm:items-center">
          <p className="text-sm text-background/60">© 2026 PathFinder. All Rights Reserved.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className={linkClass}>LinkedIn</a></li>
            <li><a href="https://github.com" target="_blank" rel="noopener noreferrer" className={linkClass}>GitHub</a></li>
            <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className={linkClass}>Instagram</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
