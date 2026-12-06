import Image from 'next/image';
import type { ReactNode } from 'react';

type AuthShellProps = {
  title: string;
  lead: string;
  logoAlt: string;
  children: ReactNode;
};

export function AuthShell({ title, lead, logoAlt, children }: AuthShellProps) {
  return (
    <section className="grid min-h-[70vh] place-items-center px-5 py-12 md:py-16">
      <div className="w-full max-w-md rounded-3xl bg-cream-50 p-8 shadow-lift ring-1 ring-cream-300 md:p-10">
        <Image
          src="/brand/logo.webp"
          alt={logoAlt}
          width={720}
          height={406}
          className="mx-auto h-auto w-32"
        />
        <h1 className="mt-6 text-center text-2xl font-bold text-burgundy-900">{title}</h1>
        <p className="mt-1 mb-8 text-center text-ink-700">{lead}</p>
        {children}
      </div>
    </section>
  );
}
