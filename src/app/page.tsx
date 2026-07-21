import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Shield, Users, Key, Server, ArrowRight } from 'lucide-react';

const features = [
  {
    title: 'User Authentication',
    description: 'Email/password, Phone OTP, and Google OAuth2 login flows',
    icon: Users,
  },
  {
    title: 'Role-Based Access',
    description: 'Granular RBAC with role and permission management',
    icon: Shield,
  },
  {
    title: 'Security Features',
    description: 'JWT tokens, rate limiting, account lockout, and audit logging',
    icon: Key,
  },
  {
    title: 'Service-to-Service Auth',
    description: 'OAuth2 client credentials for microservice communication',
    icon: Server,
  },
];

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="flex flex-1 flex-col items-center justify-center px-6 py-24">
        <div className="max-w-3xl text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-6xl">
            Minisource Auth
          </h1>
          <p className="mb-8 text-lg text-muted-foreground">
            Comprehensive authentication and authorization admin panel.
            Manage users, roles, permissions, and service-to-service authentication
            for your microservices ecosystem.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/login">
                Sign In
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/register">Create Account</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t bg-muted/50 px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-12 text-center text-2xl font-bold">
            Authentication & Authorization Features
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-lg border bg-card p-6 text-center transition-colors hover:bg-accent"
              >
                <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="mb-2 font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>Minisource Auth Panel &copy; {new Date().getFullYear()}</p>
      </footer>
    </main>
  );
}
