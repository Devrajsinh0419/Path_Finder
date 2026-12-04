import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Wordmark from "@/components/Wordmark";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl px-5 py-4 sm:px-8">
          <Wordmark />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="flex max-w-md flex-col items-center gap-5 text-center">
          <p className="font-display text-8xl font-medium leading-none">
            404
          </p>
          <p className="font-display text-xl italic text-pen">Oops! Page not found</p>
          <Button asChild>
            <Link to="/">Return to home</Link>
          </Button>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
