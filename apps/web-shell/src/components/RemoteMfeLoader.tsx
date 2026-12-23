'use client';

import React, { useEffect, useState } from 'react';

interface RemoteMfeProps {
  remoteUrl: string;
  scope: string;
  module: string;
  componentProps?: Record<string, unknown>;
}

export function RemoteMfeLoader({
  remoteUrl,
  scope,
  module,
  componentProps = {},
}: RemoteMfeProps) {
  const [Component, setComponent] = useState<React.ComponentType<any> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadRemote() {
      try {
        // Динамический импорт бандла Vite Federation в браузере
        const container = await import(/* webpackIgnore: true */ remoteUrl);
        await container.init({
          react: {
            [React.version]: {
              get: () => Promise.resolve(() => React),
              loaded: true,
            },
          },
        });
        const factory = await container.get(module);
        const mod = factory();
        const RemoteComponent = mod?.default ?? mod;
        if (isMounted) {
          setComponent(() => RemoteComponent);
        }
      } catch (err) {
        if (isMounted) setError(`Не удалось загрузить модуль ${scope}`);
        console.error(err);
      }
    }

    loadRemote();
    return () => {
      isMounted = false;
    };
  }, [remoteUrl, scope, module]);

  if (error) return <div className="p-4 text-red-500">{error}</div>;
  if (!Component) return <div className="p-4 animate-pulse">Загрузка модуля...</div>;

  return <Component {...componentProps} />;
}
