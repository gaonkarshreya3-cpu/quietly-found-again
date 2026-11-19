import { Link } from '@tanstack/react-router';
import { LocateFixed, ArrowUpRight } from 'lucide-react';
export function Brand(){return <Link to="/" className="brand"><span className="brand-mark"><LocateFixed/></span>LostLink<span className="brand-dot">✦</span></Link>}
export function Footer(){return <footer className="site-footer"><div className="container footer-inner"><Brand/><p>A little lost. A little found. A lot of campus kindness.</p><span>Made for your campus <ArrowUpRight size={14}/></span></div></footer>}
