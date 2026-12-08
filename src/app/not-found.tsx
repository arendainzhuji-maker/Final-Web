import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="font-serif text-xl font-semibold tracking-tight text-blue">
          Last Stop <span className="text-navy">Mail</span>
        </p>
        <h1 className="mt-3 font-serif text-4xl text-navy">That page is not here.</h1>
        <Link href="/" className="btn mt-6">
          Back home
        </Link>
      </main>
      <Footer />
    </>
  );
}
