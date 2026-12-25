"use client";

import { useEffect } from "react";
import { LostFloor } from "@/components/organisms/LostFloor";

export const ErrorPage = ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <LostFloor
      code="!"
      stuck
      title="The elevator got stuck"
      text="Something went wrong between floors. IMD is fine and waiting inside. Give it another try."
      action={
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer rounded-full bg-pink-dark px-5 py-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
        >
          Try again
        </button>
      }
    />
  );
};

export default ErrorPage;
