import { Redirect } from 'expo-router';
import { SEOHead } from '../components/seo/SEOHead';

export default function SplitsRedirect() {
  return (
    <>
      <SEOHead title="Splits" noindex nofollow />
      <Redirect href="/(app)/(tabs)/expenses" />
    </>
  );
}
