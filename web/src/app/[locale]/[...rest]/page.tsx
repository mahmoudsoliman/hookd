import { notFound } from 'next/navigation';

// Unknown paths under a locale get the styled not-found page.
export default function CatchAll() {
  notFound();
}
