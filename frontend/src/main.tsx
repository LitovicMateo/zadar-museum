import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import App from './App.tsx';
import ErrorBoundary from './components/UI/ErrorBoundary.tsx';
import { startErrorReporting } from './lib/hub';
import { AuthProvider } from './providers/AuthProvider.tsx';

import './index.css';

startErrorReporting();

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 5 * 60 * 1000
		}
	}
});

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<ErrorBoundary>
			<BrowserRouter>
				<AuthProvider>
					<QueryClientProvider client={queryClient}>
						<App />
					</QueryClientProvider>
				</AuthProvider>
			</BrowserRouter>
		</ErrorBoundary>
	</StrictMode>
);
