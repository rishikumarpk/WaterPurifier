import { useEffect, useState } from 'react';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import DealersPage from './pages/DealersPage';
import LoginPage from './pages/LoginPage';
import OrdersPage from './pages/OrdersPage';
import ServiceRequestsPage from './pages/ServiceRequestsPage';
import {
  subscribeToDealers,
  subscribeToOrders,
  subscribeToServiceRequests,
} from './services/adminService';

function DashboardShell() {
  const { adminUser, loading, logout } = useAdminAuth();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);

  useEffect(() => {
    if (!adminUser) return undefined;

    const unsubOrders = subscribeToOrders(setOrders, console.error);
    const unsubDealers = subscribeToDealers(setDealers, console.error);
    const unsubServices = subscribeToServiceRequests(setServiceRequests, console.error);

    return () => {
      unsubOrders();
      unsubDealers();
      unsubServices();
    };
  }, [adminUser]);

  if (loading) {
    return (
      <div className="login-shell">
        <p>Checking admin session...</p>
      </div>
    );
  }

  if (!adminUser) {
    return <LoginPage />;
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div>
          <div className="brand">Califnco</div>
          <div className="brand-sub">Admin Dashboard</div>

          <nav className="nav-list">
            <button
              className={`nav-btn ${tab === 'orders' ? 'active' : ''}`}
              onClick={() => setTab('orders')}
            >
              <span>Orders</span>
              <span className="nav-count">{orders.length}</span>
            </button>
            <button
              className={`nav-btn ${tab === 'dealers' ? 'active' : ''}`}
              onClick={() => setTab('dealers')}
            >
              <span>Dealers</span>
              <span className="nav-count">
                {dealers.filter((d) => d.dealerStatus === 'pending').length}
              </span>
            </button>
            <button
              className={`nav-btn ${tab === 'services' ? 'active' : ''}`}
              onClick={() => setTab('services')}
            >
              <span>Services</span>
              <span className="nav-count">{serviceRequests.length}</span>
            </button>
          </nav>
        </div>

        <div>
          <div className="muted" style={{ marginBottom: 10 }}>
            {adminUser.email}
          </div>
          <button className="btn-logout" onClick={logout}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main">
        {tab === 'orders' && <OrdersPage orders={orders} />}
        {tab === 'dealers' && <DealersPage dealers={dealers} />}
        {tab === 'services' && (
          <ServiceRequestsPage serviceRequests={serviceRequests} />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <DashboardShell />
    </AdminAuthProvider>
  );
}
