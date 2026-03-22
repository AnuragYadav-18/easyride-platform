import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export default function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div className="fixed top-0 left-0 right-0 z-[200] bg-red-500 text-white text-xs font-medium px-4 py-2 flex items-center justify-center gap-2">
      <WifiOff size={13} /> You're offline — some features may not work
    </div>
  );
}
