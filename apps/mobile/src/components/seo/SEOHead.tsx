import React from 'react';

export interface SEOHeadProps {
  title?: string;
  description?: string;
  path?: string;
  keywords?: string[];
  schema?: any;
  noindex?: boolean;
  nofollow?: boolean;
  image?: string;
  url?: string;
  [key: string]: any;
}

export function SEOHead(_props: SEOHeadProps) {
  return null;
}

export default SEOHead;
