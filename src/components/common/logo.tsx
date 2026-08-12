import { CheckSquare, Sparkles } from 'lucide-react';
import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <div className="flex items-center gap-2.5" aria-label="AttendEase Logo">
      <div className="relative">
        <CheckSquare className="h-9 w-9 text-primary/90" {...props} />
        <Sparkles className="h-5 w-5 text-primary animate-pulse" />
      </div>
      <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
        AttendEase
      </span>
    </div>
  );
}
