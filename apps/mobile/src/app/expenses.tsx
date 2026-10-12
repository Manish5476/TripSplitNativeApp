import { Redirect } from 'expo-router';
import { SEOHead } from '../components/seo/SEOHead';

export default function ExpensesRedirect() {
  return (
    <>
      <SEOHead title="Expenses" noindex nofollow />
      <Redirect href="/(app)/(tabs)/expenses" />
    </>
  );
}
