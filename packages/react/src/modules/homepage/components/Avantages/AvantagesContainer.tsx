import Avantages from './Avantages';
import { useAvantages } from './hooks/useAvantages';

/**
 * The benefits the super admins configured for the user's tenant, else for the
 * platform. Renders nothing without any benefit.
 */
export function AvantagesContainer() {
  const { config } = useAvantages();

  if (!config || config.items.length === 0) return null;

  const { seeMoreUrl } = config;
  const handleActionClick = seeMoreUrl
    ? () => window.open(seeMoreUrl, '_blank', 'noopener,noreferrer')
    : undefined;

  return (
    <Avantages handleActionClick={handleActionClick} items={config.items} />
  );
}

AvantagesContainer.displayName = 'AvantagesContainer';
