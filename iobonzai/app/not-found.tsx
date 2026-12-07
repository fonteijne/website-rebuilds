import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[80svh] flex-col justify-center pt-24">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-sky">404</p>
      <h1 className="mt-4 text-5xl font-extrabold">This page doesn&apos;t exist.</h1>
      <Link href="/" className="mt-8 inline-flex min-h-12 w-fit items-center rounded-full bg-cobalt px-8 font-bold text-white">
        Back to home
      </Link>
    </section>
  );
}
