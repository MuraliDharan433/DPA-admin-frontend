'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export function FullPageSpinner() {
  // The API runs on a free host that sleeps when idle; the first request can take ~30s.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas">
      <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
      {slow && (
        <p className="text-sm text-ink/60" role="status">
          Waking up the server, this can take up to 30 seconds...
        </p>
      )}
    </div>
  );
}
