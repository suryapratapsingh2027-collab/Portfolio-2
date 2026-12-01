import {
  FaGithub, FaLinkedinIn, FaInstagram, FaFacebookF, FaYoutube, FaEnvelope, FaGlobe, FaDev, FaMedium,
  FaStackOverflow, FaDiscord, FaTelegram, FaWhatsapp, FaDribbble, FaBehance, FaCodepen, FaLink,
} from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { SiLeetcode, SiGeeksforgeeks, SiCodechef, SiHackerrank, SiPeerlist, SiHashnode } from 'react-icons/si';

export const SOCIAL_ICONS = {
  github: FaGithub, linkedin: FaLinkedinIn, twitter: FaXTwitter, x: FaXTwitter, instagram: FaInstagram,
  facebook: FaFacebookF, youtube: FaYoutube, email: FaEnvelope, website: FaGlobe, dev: FaDev, medium: FaMedium,
  stackoverflow: FaStackOverflow, discord: FaDiscord, telegram: FaTelegram, whatsapp: FaWhatsapp, dribbble: FaDribbble,
  behance: FaBehance, codepen: FaCodepen, hashnode: SiHashnode, leetcode: SiLeetcode, geeksforgeeks: SiGeeksforgeeks,
  codechef: SiCodechef, hackerrank: SiHackerrank, peerlist: SiPeerlist,
};
export const SOCIAL_PLATFORMS = Object.keys(SOCIAL_ICONS).filter((k) => k !== 'x');

export const socialLabel = (p = '') =>
  ({ github: 'GitHub', linkedin: 'LinkedIn', twitter: 'X (Twitter)', youtube: 'YouTube', leetcode: 'LeetCode', geeksforgeeks: 'GeeksforGeeks', hackerrank: 'HackerRank', stackoverflow: 'Stack Overflow' })[
    p.toLowerCase()
  ] || p.charAt(0).toUpperCase() + p.slice(1);

export default function SocialIcon({ platform = '', ...props }) {
  const Icon = SOCIAL_ICONS[platform.toLowerCase()] || FaLink;
  return <Icon aria-hidden="true" {...props} />;
}
