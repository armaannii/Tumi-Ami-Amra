import Hero from "@/components/sections/hero";
import Stats from "@/components/sections/stats";
import HowItWorks from "@/components/sections/how-it-works";
import Features from "@/components/sections/features";
import RecentEvents from "@/components/sections/recent-events";
import Gallery from "@/components/sections/gallery";
import Testimonials from "@/components/sections/testimonials";
import CtaBanner from "@/components/sections/cta-banner";
import Newsletter from "@/components/sections/newsletter";
import Skeleton from "@/components/ui/skeleton";
import { Suspense } from "react";

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <HowItWorks />
      <Features />
      <Suspense fallback={<RecentEventsSkeleton />}>
        <RecentEvents />
      </Suspense>
      <Gallery />
      <Testimonials />
      <CtaBanner />
      <Newsletter />
    </>
  );
}

function RecentEventsSkeleton() {
  return (
    <section id="recent-events" className="py-20 lg:py-28" aria-busy="true">
      <span className="sr-only">Loading upcoming events…</span>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Skeleton className="mx-auto h-7 w-24" />
          <Skeleton className="mx-auto mt-4 h-10 w-80 max-w-full" />
          <Skeleton className="mx-auto mt-4 h-4 w-full" />
        </div>

        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="border-2 border-forest/15 bg-white dark:border-white/15 dark:bg-card"
            >
              <Skeleton className="aspect-[16/10] w-full" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-6 w-4/5" />
                <Skeleton className="h-4 w-3/5" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="mt-5 h-10 w-full" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-10">
          <Skeleton className="mt-12 h-12 w-44" />
          <Skeleton className="mt-12 h-12 w-44" />
        </div>
      </div>
    </section>
  );
}
