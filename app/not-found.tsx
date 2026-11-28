import {ArrowRight} from 'lucide-react';
import {BrandScope} from '../components/brand-mark';
import './globals.css';

export default function NotFound(){
 return <html lang="en-CA">
  <body>
   <div className="app-shell">
    <div className="main">
     <header className="topbar">
      <a className="brand" href="/en-ca"><BrandScope className="brand-scope"/>ff<span>list</span></a>
      <nav className="blog-top-nav" aria-label="Offlist">
       <a href="/en-ca">Jobs</a>
       <a href="/en-ca/freelance">Freelance</a>
       <a href="/en-ca/for-hr">FOR HR</a>
       <a href="/en-ca/blog">Blog</a>
       <a href="/en-ca/guides">Guides</a>
      </nav>
     </header>
     <main className="blog-main">
      <section className="blog-hero not-found-card">
       <div className="eyebrow">404 · Page Not Found</div>
       <h1>This page could not be found</h1>
       <p>The link may be outdated or moved. Use one of the sections below to search live LinkedIn, Reddit, and Threads posts or browse our role playbooks.</p>
       <div className="guide-hero-actions" style={{marginTop:22,marginBottom:0}}>
        <a className="primary guide-launch-btn" href="/en-ca">Search Jobs<ArrowRight size={15}/></a>
        <a className="secondary" href="/en-ca/freelance">Freelance Briefs</a>
        <a className="secondary" href="/en-ca/for-hr">FOR HR</a>
        <a className="secondary" href="/en-ca/guides">Role Guides</a>
        <a className="secondary" href="/en-ca/blog">Blog</a>
       </div>
      </section>
     </main>
    </div>
   </div>
  </body>
 </html>;
}
