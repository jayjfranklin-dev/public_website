import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-sm text-cyan">404</p>
      <h1 className="mt-4 text-4xl font-semibold text-white">Nothing here.</h1>
      <Link href="/" className="mt-8 text-violet hover:text-white">Back home →</Link>
    </div>
  );
}
