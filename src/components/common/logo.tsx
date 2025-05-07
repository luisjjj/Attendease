import { CheckSquare } from 'lucide-react';
import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <div className="flex items-center gap-2" aria-label="AttendEase Logo">
      <CheckSquare className="h-8 w-8 text-primary" {...props} />
      <span className="text-xl font-bold tracking-tight text-foreground">
        AttendEase
      </span>
    </div>
  );
}
