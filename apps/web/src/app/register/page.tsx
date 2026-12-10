"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!identifier.trim()) {
      setFormError("Please enter your email or phone number.");
      return;
    }
    if (password.length < 8) {
      setFormError("Password must be at least 8 characters long.");
      return;
    }

    const isEmail = identifier.includes("@");

    try {
      setIsSubmitting(true);
      await register(name.trim(), identifier.trim(), password, isEmail);
      router.push("/");
    } catch (err: any) {
      setFormError(err.message || "Registration failed. Please check your details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-forest text-white font-bold flex items-center justify-center mx-auto shadow-md mb-3 text-lg">
            NX
          </div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Join Nexora</h1>
          <p className="text-sm text-muted mt-1">Create your rural delivery account</p>
        </div>

        <Card className="shadow-lg border-border">
          <CardHeader className="pb-4">
            <CardTitle>Create an account</CardTitle>
            <CardDescription>Enter your details to get started</CardDescription>
          </CardHeader>
          <CardContent>
            {formError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Full Name"
                type="text"
                placeholder="Rameshwar Prasad"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <Input
                label="Email or Phone Number"
                type="text"
                placeholder="name@example.com or 9876543210"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-xs font-semibold text-muted hover:text-primary"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <Button type="submit" className="w-full mt-2" size="lg" isLoading={isSubmitting}>
                Create Account
              </Button>
            </form>

            <div className="mt-6 text-center text-xs text-muted">
              Already have an account?{" "}
              <Link href="/login" className="text-forest font-semibold hover:underline">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-6 text-xs text-muted">
          &copy; {new Date().getFullYear()} Nexora Logistics. Secure session registration.
        </div>
      </div>
    </div>
  );
}
