import {
  Baby,
  ScanLine,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import type { DentalService } from '../types/clinic';

interface ServiceIconProps {
  iconKey: DentalService['iconKey'];
  className?: string;
}

export function ServiceIcon({ iconKey, className = 'h-5 w-5' }: ServiceIconProps) {
  switch (iconKey) {
    case 'whitening':
      return <Sparkles className={className} strokeWidth={1.8} />;
    case 'aligners':
      return <Smile className={className} strokeWidth={1.8} />;
    case 'implant':
      return <ShieldCheck className={className} strokeWidth={1.8} />;
    case 'scanner':
      return <ScanLine className={className} strokeWidth={1.8} />;
    case 'cleaning':
      return <Stethoscope className={className} strokeWidth={1.8} />;
    case 'pediatric':
      return <Baby className={className} strokeWidth={1.8} />;
  }
}
