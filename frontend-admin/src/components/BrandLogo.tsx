import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => (
  <span className="brand-logo" aria-label="Soham Lodh">
    <img src="/signature.svg" alt="Soham Lodh signature logo" />
    {!compact && <span className="brand-logo__name">Soham Lodh</span>}
  </span>
);

export default BrandLogo;
