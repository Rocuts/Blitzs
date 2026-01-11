import { AuthHero } from "@/components/layout";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      <AuthHero />
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-12 bg-background overflow-y-auto">
        <div className="w-full max-w-md lg:max-w-4xl">
          {children}
        </div>
      </div>
    </div>
  );
}
