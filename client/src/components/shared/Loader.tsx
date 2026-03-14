// src/components/shared/Loader.tsx
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoaderProps {
  className?: string;
}

const Loader = ({ className }: LoaderProps) => {
  return (
    <div className={cn("flex justify-center items-center h-full w-full", className)}>
        <Loader2 className="h-12 w-12 animate-spin text-pink-500" />
    </div>
  )
}
export default Loader;