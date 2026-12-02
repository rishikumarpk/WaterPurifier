import { Redirect } from 'expo-router';

/**
 * Entry route: sends users straight to the Customer Catalog in Stage 1.
 * In Stage 3, this will route based on Firebase Auth state and user role.
 */
export default function Index() {
  return <Redirect href="/(customer)" />;
}
