import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a free student account on Cloud Loop to bookmark opportunities and track deadlines.",
};

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-md flex justify-center">
        <SignUp
          appearance={{
            elements: {
              formButtonPrimary: "bg-[#111111] hover:bg-[#D9541E] hover:text-[#111111] text-[#F3EEE3] transition-colors",
              card: "shadow-[6px_6px_0_#D9541E] border-2 border-[#111111] bg-[#FAF6ED]",
            },
          }}
        />
      </div>
    </div>
  );
}
