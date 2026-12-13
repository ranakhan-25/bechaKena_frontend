import Link from "next/link";

import { Card } from "@/components/ui/card";
import { routes } from "@/lib/constants/routes";

const areas = [
  {
    href: routes.customer.home,
    title: "ক্রেতা",
    description: "কাছের দোকান থেকে কেনাকাটা, অর্ডার ও আমার হিসাব।",
  },
  {
    href: routes.shopkeeper.home,
    title: "দোকানদার",
    description: "পণ্য, স্টক, বিক্রি, বাকির খাতা ও পাওনাদারের হিসাব।",
  },
  {
    href: routes.admin.home,
    title: "অ্যাডমিন",
    description: "দোকান অনুমোদন, ব্যবহারকারী ও প্ল্যাটফর্ম ব্যবস্থাপনা।",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-4 py-16">
      <h1 className="text-4xl font-bold text-emerald-800">বেচাকেনা</h1>
      <p className="mt-3 max-w-2xl text-lg text-stone-600">
        পাড়ার দোকান থেকে বড় মার্কেট — অনলাইনে কেনাবেচা আর দোকানের পুরো হিসাব এক জায়গায়।
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {areas.map((area) => (
          <Link key={area.href} href={area.href} className="block">
            <Card className="h-full transition hover:border-emerald-600">
              <h2 className="text-xl font-semibold">{area.title}</h2>
              <p className="mt-2 text-stone-600">{area.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
